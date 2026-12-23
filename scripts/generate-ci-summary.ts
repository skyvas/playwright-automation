import fs from 'fs';
import path from 'path';

const REPORT_JSON_PATH = path.resolve(process.cwd(), 'test-results/report.json');
const LOCAL_SUMMARY_PATH = path.resolve(process.cwd(), 'test-results/ci-summary.md');
const GITHUB_SUMMARY_PATH = process.env.GITHUB_STEP_SUMMARY || '';

interface PlaywrightAnnotation {
  type: string;
  description?: string;
}

interface PlaywrightTestResult {
  status: string;
  duration: number;
  error?: {
    message?: string;
    stack?: string;
  };
}

interface PlaywrightSpec {
  title: string;
  ok: boolean;
  tests: {
    projectName: string;
    results: PlaywrightTestResult[];
    status: string;
    annotations?: PlaywrightAnnotation[];
  }[];
  file: string;
  line: number;
}

interface PlaywrightSuite {
  title: string;
  specs: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightReport {
  suites: PlaywrightSuite[];
  stats: {
    startTime: string;
    duration: number;
    expected: number;
    unexpected: number;
    flaky: number;
    skipped: number;
  };
}

interface ProjectStats {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
}

function collectSpecs(suite: PlaywrightSuite): PlaywrightSpec[] {
  const specs: PlaywrightSpec[] = [...(suite.specs || [])];
  if (suite.suites) {
    for (const sub of suite.suites) {
      specs.push(...collectSpecs(sub));
    }
  }
  return specs;
}

function stripAnsi(text: string): string {
  return text.replace(/\u001b\[\d+m/g, '');
}

export function generateCISummary(): void {
  if (!fs.existsSync(REPORT_JSON_PATH)) {
    console.warn(`Report JSON not found at: ${REPORT_JSON_PATH}. Skipping summary generation.`);
    return;
  }

  let report: PlaywrightReport;
  try {
    report = JSON.parse(fs.readFileSync(REPORT_JSON_PATH, 'utf-8'));
  } catch (err) {
    console.error('Failed to parse report.json:', err);
    return;
  }

  const allSpecs: PlaywrightSpec[] = [];
  for (const suite of report.suites || []) {
    allSpecs.push(...collectSpecs(suite));
  }

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;
  let skippedTests = 0;
  const flakyTests = report.stats?.flaky || 0;
  const projectMap = new Map<string, ProjectStats>();
  const tracedReqIds = new Set<string>();
  const tracedTcIds = new Set<string>();

  interface FailureDetail {
    title: string;
    file: string;
    project: string;
    error: string;
  }
  const failures: FailureDetail[] = [];

  for (const spec of allSpecs) {
    for (const t of spec.tests) {
      totalTests++;
      const proj = t.projectName || 'default';
      if (!projectMap.has(proj)) {
        projectMap.set(proj, { total: 0, passed: 0, failed: 0, skipped: 0 });
      }
      const pStats = projectMap.get(proj)!;
      pStats.total++;

      for (const ann of t.annotations || []) {
        if (ann.type === 'REQ_ID' && ann.description) tracedReqIds.add(ann.description);
        if ((ann.type === 'TC_ID' || ann.type === 'TMS_ID') && ann.description) {
          ann.description.split(',').map((s) => s.trim()).filter(Boolean).forEach((id) => tracedTcIds.add(id));
        }
      }

      const lastResult = t.results[t.results.length - 1];
      const status = lastResult?.status || t.status;

      if (status === 'passed') {
        passedTests++;
        pStats.passed++;
      } else if (status === 'skipped') {
        skippedTests++;
        pStats.skipped++;
      } else {
        failedTests++;
        pStats.failed++;
        const errorMsg = lastResult?.error?.message || 'Unknown error';
        failures.push({
          title: spec.title,
          file: `${spec.file}:${spec.line}`,
          project: proj,
          error: stripAnsi(errorMsg.split('\n')[0]),
        });
      }
    }
  }

  const executedTests = passedTests + failedTests;
  const executedPassRate = executedTests > 0 ? Math.round((passedTests / executedTests) * 100) : 0;
  const durationSec = ((report.stats?.duration || 0) / 1000).toFixed(1);

  const lines: string[] = [
    '# Playwright Test Execution Summary',
    '',
    executedTests > 0
      ? `Executed **${executedTests}** test(s) with a **${executedPassRate}% pass rate** (${skippedTests} skipped, ${totalTests} total discovered).`
      : `No tests executed (${skippedTests} skipped, ${totalTests} total discovered).`,
    '',
    '## Executive Metrics',
    '',
    '| Metric | Result |',
    '| :--- | :--- |',
    `| Total Discovered | ${totalTests} |`,
    `| Executed | ${executedTests} |`,
    `| Passed | ${passedTests} |`,
    `| Failed | ${failedTests} |`,
    `| Flaky | ${flakyTests} |`,
    `| Skipped | ${skippedTests} |`,
    `| Traced Requirements | ${tracedReqIds.size} |`,
    `| Traced Test Cases | ${tracedTcIds.size} |`,
    `| Total Duration | ${durationSec}s |`,
    '',
  ];

  if (projectMap.size > 0) {
    lines.push('## Breakdown by Project');
    lines.push('');
    lines.push('| Project | Total | Passed | Failed | Skipped |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const [proj, s] of Array.from(projectMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
      lines.push(`| \`${proj}\` | ${s.total} | ${s.passed} | ${s.failed} | ${s.skipped} |`);
    }
    lines.push('');
  }

  if (failures.length > 0) {
    lines.push('## Failed Tests');
    lines.push('');
    lines.push('| Test Case | Project | File | Error |');
    lines.push('| :--- | :--- | :--- | :--- |');
    for (const fail of failures) {
      lines.push(`| **${fail.title}** | \`${fail.project}\` | \`${fail.file}\` | \`${fail.error}\` |`);
    }
    lines.push('');
    lines.push('> Diagnostics, screenshots, videos, and trace files are uploaded under the workflow Artifacts section.');
    lines.push('');
  } else {
    lines.push('## Status');
    lines.push(
      skippedTests > 0
        ? `All ${passedTests} executed test(s) passed with zero failures (${skippedTests} skipped — typically env-gated API suites when \`API_BASE_URL\` is unset).`
        : 'All automated test suites executed successfully with zero test failures.'
    );
    lines.push('');
  }

  const summaryContent = lines.join('\n');

  // Always write a clean artifact copy to test-results/ci-summary.md
  fs.mkdirSync(path.dirname(LOCAL_SUMMARY_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_SUMMARY_PATH, summaryContent + '\n');

  // Also append to GitHub Actions Step Summary when running in CI
  if (GITHUB_SUMMARY_PATH) {
    fs.mkdirSync(path.dirname(GITHUB_SUMMARY_PATH), { recursive: true });
    fs.appendFileSync(GITHUB_SUMMARY_PATH, summaryContent + '\n');
    console.log(`CI Summary appended to GitHub Step Summary: ${GITHUB_SUMMARY_PATH}`);
  }

  console.log(`CI Summary written to: ${LOCAL_SUMMARY_PATH}`);
  console.log(summaryContent);
}

if (require.main === module || process.argv[1]?.includes('generate-ci-summary')) {
  generateCISummary();
}
