import fs from 'fs';
import path from 'path';

export interface ParsedTestCase {
  id: string;
  reqId: string;
  title: string;
  layer: string;
  priority: string;
  testType: string;
  automationStatus: string;
  sourceFile: string;
  linkedSpecs: string[];
}

export interface LegacyTmsCase {
  id: string;
  title: string;
  suite: string;
  priority: string;
  sourceFile: string;
  sourceSystem: string;
  linkedSpecs: string[];
}

const TEST_CASES_DIR = path.resolve(process.cwd(), 'test-cases');
const TESTS_DIR = path.resolve(process.cwd(), 'tests');
const MANUAL_MANIFEST = path.resolve(process.cwd(), 'manual-tests/parsed/test-manifest.json');
const MATRIX_OUT = path.join(TEST_CASES_DIR, 'traceability-matrix.md');

export function walkFiles(dir: string, extension: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extension));
    } else if (entry.name.endsWith(extension)) {
      results.push(full);
    }
  }
  return results.sort();
}

export function extractField(block: string, label: string): string {
  const regex = new RegExp(`^-\\s*\\*\\*${label}\\*\\*:\\s*(.+)$`, 'mi');
  const match = block.match(regex);
  return match ? match[1].trim().replace(/^`|`$/g, '') : '';
}

export function parseTestCaseMarkdownFiles(): { cases: ParsedTestCase[]; errors: string[] } {
  const files = ['api', 'ui', 'end-to-end'].flatMap((layer) =>
    walkFiles(path.join(TEST_CASES_DIR, layer), '.md')
  );

  const cases: ParsedTestCase[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const relPath = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const sections = content.split(/^###\s+/m).slice(1);

    for (const section of sections) {
      const headingLine = section.split('\n')[0]?.trim() || '';
      const idMatch = headingLine.match(/^(TC-(?:API|UI|E2E)-[A-Z0-9-]+)\b/);
      if (!idMatch) continue;

      const id = extractField(section, 'Test Case ID') || idMatch[1];
      const reqId = extractField(section, 'Requirement');
      const title = extractField(section, 'Title') || headingLine.replace(/^TC-[A-Z0-9-]+\s*[—-]\s*/, '').trim();
      const testType = extractField(section, 'Test Type');
      const priority = extractField(section, 'Priority');
      const automationStatus = extractField(section, 'Automation Status');
      const layer = relPath.split('/')[1] || 'unknown';

      cases.push({
        id,
        reqId,
        title,
        layer,
        priority,
        testType,
        automationStatus,
        sourceFile: relPath,
        linkedSpecs: [],
      });
    }
  }

  return { cases, errors };
}

export function scanSpecAnnotations(): Map<string, Set<string>> {
  const specFiles = walkFiles(TESTS_DIR, '.spec.ts');
  const idToSpecs = new Map<string, Set<string>>();

  const addLink = (id: string, relSpec: string) => {
    if (!idToSpecs.has(id)) idToSpecs.set(id, new Set());
    idToSpecs.get(id)!.add(relSpec);
  };

  for (const file of specFiles) {
    const relSpec = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');

    // Match TC-API-*, TC-UI-*, TC-E2E-* inside spec files
    const tcMatches = content.match(/\bTC-(?:API|UI|E2E)-[A-Z0-9]+-\d{3}\b/g) || [];
    for (const id of tcMatches) {
      addLink(id, relSpec);
    }

    // Match legacy TMS_ID annotations
    const tmsMatches = content.matchAll(/type:\s*['"]TMS_ID['"],\s*description:\s*['"]([^'"]+)['"]/g);
    for (const m of tmsMatches) {
      addLink(m[1], relSpec);
    }
  }

  return idToSpecs;
}

export function loadLegacyTmsCases(): LegacyTmsCase[] {
  if (!fs.existsSync(MANUAL_MANIFEST)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(MANUAL_MANIFEST, 'utf-8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id || ''),
      title: String(item.title || ''),
      suite: String(item.suite || 'General'),
      priority: String(item.priority || 'regression'),
      sourceFile: `manual-tests/incoming/${item.sourceFile || 'unknown'}`,
      sourceSystem: String(item.sourceSystem || 'TMS'),
      linkedSpecs: [],
    }));
  } catch {
    return [];
  }
}

export function generateUnifiedTraceabilityMatrix(): {
  totalCases: number;
  automatedLinked: number;
  outputPath: string;
} {
  const { cases } = parseTestCaseMarkdownFiles();
  const legacyCases = loadLegacyTmsCases();
  const idToSpecs = scanSpecAnnotations();

  for (const tc of cases) {
    tc.linkedSpecs = Array.from(idToSpecs.get(tc.id) || []).sort();
  }
  for (const ltc of legacyCases) {
    ltc.linkedSpecs = Array.from(idToSpecs.get(ltc.id) || []).sort();
  }

  const totalCases = cases.length + legacyCases.length;
  const automatedLinked =
    cases.filter((c) => c.linkedSpecs.length > 0).length +
    legacyCases.filter((c) => c.linkedSpecs.length > 0).length;
  const coveragePct = totalCases > 0 ? Math.round((automatedLinked / totalCases) * 100) : 0;

  const lines: string[] = [
    '# Unified QA Traceability Matrix',
    '',
    'Auto-generated by `npm run qa:trace`. Maps requirements and test cases (both `/auto-plan-qa` specs under `test-cases/` and imported TMS cases under `manual-tests/`) to executable Playwright specs.',
    '',
    '---',
    '',
    '## Summary',
    '',
    `- **Total Test Cases**: ${totalCases}`,
    `- **Structured Cases (` + '`test-cases/`' + `)**: ${cases.length}`,
    `- **Legacy TMS Cases (` + '`manual-tests/`' + `)**: ${legacyCases.length}`,
    `- **Linked to Executable Specs**: ${automatedLinked} (${coveragePct}%)`,
    `- **Last Updated**: ${new Date().toISOString()}`,
    '',
    '---',
    '',
    '## Structured Test Cases (`test-cases/`)',
    '',
    '| Test Case ID | Requirement | Layer | Type | Priority | Title | Status | Linked Spec(s) |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  if (cases.length === 0) {
    lines.push('| _None yet_ | — | — | — | — | — | — | — |');
  } else {
    for (const tc of cases) {
      const specsCol =
        tc.linkedSpecs.length > 0
          ? tc.linkedSpecs.map((s) => `[\`${path.basename(s)}\`](../${s})`).join(', ')
          : '_Unlinked_';
      lines.push(
        `| **${tc.id}** | \`${tc.reqId || '—'}\` | \`${tc.layer}\` | ${tc.testType || '—'} | \`${tc.priority || '—'}\` | ${tc.title} | ${tc.automationStatus || '—'} | ${specsCol} |`
      );
    }
  }

  lines.push('');
  lines.push('## Legacy TMS Imported Cases (`manual-tests/`)');
  lines.push('');
  lines.push('| TMS ID | Source System | Suite | Priority | Title | Linked Spec(s) |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');

  if (legacyCases.length === 0) {
    lines.push('| _None imported_ | — | — | — | — | — |');
  } else {
    for (const ltc of legacyCases) {
      const specsCol =
        ltc.linkedSpecs.length > 0
          ? ltc.linkedSpecs.map((s) => `[\`${path.basename(s)}\`](../${s})`).join(', ')
          : '_Unlinked_';
      lines.push(
        `| **${ltc.id}** | ${ltc.sourceSystem} | ${ltc.suite} | \`${ltc.priority}\` | ${ltc.title} | ${specsCol} |`
      );
    }
  }

  lines.push('');
  fs.mkdirSync(TEST_CASES_DIR, { recursive: true });
  fs.writeFileSync(MATRIX_OUT, lines.join('\n'));

  return { totalCases, automatedLinked, outputPath: path.relative(process.cwd(), MATRIX_OUT) };
}

if (require.main === module || process.argv[1]?.includes('qa-traceability')) {
  const result = generateUnifiedTraceabilityMatrix();
  console.log(
    `Traceability matrix updated: ${result.outputPath} (${result.automatedLinked}/${result.totalCases} linked)`
  );
}
