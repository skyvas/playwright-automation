import fs from 'fs';
import path from 'path';
import { extractField, scanSpecAnnotations, walkFiles } from './qa-traceability';

interface ValidationIssue {
  severity: 'ERROR' | 'WARNING';
  file: string;
  rule: string;
  message: string;
}

const REQUIRED_TC_FIELDS = [
  'Test Case ID',
  'Requirement',
  'Title',
  'Objective',
  'Preconditions',
  'Test Data',
  'Execution Steps',
  'Expected Results',
  'Test Type',
  'Priority',
  'Automation Status',
  'Related AC / Contract',
];

const GENERIC_FILENAME_PATTERN = /^(test\d+|generated-test|scenario-final|spec-temp)\.spec\.ts$/i;
const SECRET_PATTERN =
  /(bearer\s+[A-Za-z0-9._-]{24,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9._-]{16,}['"]|sk-[A-Za-z0-9]{20,})/i;

function validateTestCaseDocs(issues: ValidationIssue[], idToSpecs: Map<string, Set<string>>): number {
  const testCasesDir = path.resolve(process.cwd(), 'test-cases');
  const mdFiles = ['api', 'ui', 'end-to-end'].flatMap((layer) =>
    walkFiles(path.join(testCasesDir, layer), '.md')
  );

  const seenIds = new Map<string, string>();
  let totalCases = 0;

  for (const file of mdFiles) {
    const relPath = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const sections = content.split(/^###\s+/m).slice(1);

    for (const section of sections) {
      const heading = section.split('\n')[0]?.trim() || '';
      const idMatch = heading.match(/^(TC-(?:API|UI|E2E)-[A-Z0-9]+-\d{3})\b/);
      if (!idMatch) continue;

      totalCases++;
      const tcId = extractField(section, 'Test Case ID') || idMatch[1];

      // Duplicate ID check
      if (seenIds.has(tcId)) {
        issues.push({
          severity: 'ERROR',
          file: relPath,
          rule: 'duplicate-tc-id',
          message: `Duplicate Test Case ID "${tcId}" (already declared in ${seenIds.get(tcId)})`,
        });
      } else {
        seenIds.set(tcId, relPath);
      }

      // Required 12-field schema check
      for (const field of REQUIRED_TC_FIELDS) {
        const hasInline = new RegExp(`^-\\s*\\*\\*${field}\\*\\*:`, 'mi').test(section);
        if (!hasInline) {
          issues.push({
            severity: 'ERROR',
            file: relPath,
            rule: 'missing-tc-field',
            message: `${tcId} is missing required field "**${field}**:"`,
          });
        }
      }

      // Traceability link check for Automated cases
      const status = extractField(section, 'Automation Status').toLowerCase();
      if (status.startsWith('automated') && !idToSpecs.has(tcId)) {
        issues.push({
          severity: 'ERROR',
          file: relPath,
          rule: 'unlinked-automated-tc',
          message: `${tcId} is marked Automated but no spec file references it`,
        });
      }

      // Secret check in markdown
      if (SECRET_PATTERN.test(section)) {
        issues.push({
          severity: 'ERROR',
          file: relPath,
          rule: 'hardcoded-secret',
          message: `${tcId} appears to contain a hardcoded secret or token`,
        });
      }
    }
  }

  return totalCases;
}

function validateSpecFiles(issues: ValidationIssue[]): number {
  const testsDir = path.resolve(process.cwd(), 'tests');
  const specFiles = walkFiles(testsDir, '.spec.ts');

  for (const file of specFiles) {
    const relPath = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const baseName = path.basename(file);
    const isManagedSuite = relPath.startsWith('tests/api/') || relPath.startsWith('tests/ui/');
    const severity: 'ERROR' | 'WARNING' = isManagedSuite ? 'ERROR' : 'WARNING';
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    if (GENERIC_FILENAME_PATTERN.test(baseName)) {
      issues.push({
        severity: 'ERROR',
        file: relPath,
        rule: 'generic-filename',
        message: `Generic spec filename "${baseName}" is forbidden; use a descriptive domain/feature name`,
      });
    }

    if (SECRET_PATTERN.test(content)) {
      issues.push({
        severity: 'ERROR',
        file: relPath,
        rule: 'hardcoded-secret',
        message: 'Potential hardcoded secret or bearer token detected; move to .env via utils/env.ts',
      });
    }

    // Check duplicate test titles in the same file
    const titleCounts = new Map<string, number>();
    for (const match of content.matchAll(/\btest\(\s*['"`]([^'"`]+)['"`]/g)) {
      const title = match[1];
      titleCounts.set(title, (titleCounts.get(title) || 0) + 1);
    }
    for (const [title, count] of titleCounts.entries()) {
      if (count > 1) {
        issues.push({
          severity: 'ERROR',
          file: relPath,
          rule: 'duplicate-test-title',
          message: `Duplicate test title "${title}" appears ${count} times`,
        });
      }
    }

    // Line-level anti-pattern checks
    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

      if (/\bwaitForTimeout\s*\(/.test(line)) {
        issues.push({
          severity,
          file: `${relPath}:${lineNum}`,
          rule: 'no-wait-for-timeout',
          message: 'Avoid page.waitForTimeout(); use web-first assertions or explicit locator states',
        });
      }

      if (/\bexpect\s*\(\s*await\s+/.test(line)) {
        issues.push({
          severity,
          file: `${relPath}:${lineNum}`,
          rule: 'no-non-web-first-assertion',
          message: 'Avoid expect(await ...); use auto-retrying web-first assertions like await expect(locator)...',
        });
      }

      if (/\bpage\.\$\(/.test(line)) {
        issues.push({
          severity,
          file: `${relPath}:${lineNum}`,
          rule: 'no-element-handle',
          message: 'Avoid deprecated page.$(); use page.getByRole() or page.locator()',
        });
      }

      if (/expect\s*\(\s*response\.ok\(\)\s*\)\.toBeTruthy\(\)/.test(line)) {
        issues.push({
          severity,
          file: `${relPath}:${lineNum}`,
          rule: 'weak-api-assertion',
          message: 'Assert exact HTTP status, Content-Type, schema, and body semantics instead of only response.ok()',
        });
      }
    });

    // Require traceability annotations in managed tests/api and tests/ui suites
    if (isManagedSuite && !/\bannotateTest\s*\(/.test(content)) {
      issues.push({
        severity: 'ERROR',
        file: relPath,
        rule: 'missing-traceability',
        message: 'Managed specs in tests/api/ and tests/ui/ must call annotateTest() from tests/helpers/traceability.ts',
      });
    }
  }

  return specFiles.length;
}

function validateAgentConfigs(issues: ValidationIssue[]): void {
  const requiredPaths = [
    'AGENTS.md',
    '.agents/skills.json',
    '.agents/skills/auto-plan-qa/SKILL.md',
    '.agents/commands/auto-plan-qa.md',
    '.agents/agents/qa-orchestrator.md',
    '.agents/rules/playwright-standards.md',
  ];

  for (const rel of requiredPaths) {
    if (!fs.existsSync(path.resolve(process.cwd(), rel))) {
      issues.push({
        severity: 'ERROR',
        file: rel,
        rule: 'missing-platform-file',
        message: `Required platform file "${rel}" is missing`,
      });
    }
  }
}

export function runValidation(): number {
  const issues: ValidationIssue[] = [];
  const idToSpecs = scanSpecAnnotations();

  validateAgentConfigs(issues);
  const tcCount = validateTestCaseDocs(issues, idToSpecs);
  const specCount = validateSpecFiles(issues);

  const errors = issues.filter((i) => i.severity === 'ERROR');
  const warnings = issues.filter((i) => i.severity === 'WARNING');

  console.log('QA Validation Summary');
  console.log(`- Structured Test Cases Checked: ${tcCount}`);
  console.log(`- Spec Files Checked: ${specCount}`);
  console.log(`- Errors: ${errors.length}`);
  console.log(`- Warnings (legacy/informational): ${warnings.length}`);

  if (errors.length > 0) {
    console.log('\nErrors:');
    for (const err of errors) {
      console.log(`  [ERROR] ${err.file} (${err.rule}): ${err.message}`);
    }
  }

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const warn of warnings) {
      console.log(`  [WARN]  ${warn.file} (${warn.rule}): ${warn.message}`);
    }
  }

  if (errors.length === 0) {
    console.log('\nAll blocking QA validation gates passed.');
    return 0;
  }

  return 1;
}

if (require.main === module || process.argv[1]?.includes('validate-qa')) {
  process.exit(runValidation());
}
