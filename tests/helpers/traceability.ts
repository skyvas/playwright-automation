import { TestInfo } from '@playwright/test';

export type TestLayer = 'api' | 'ui' | 'e2e';
export type TestPriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface TraceabilityMetadata {
  reqId: string;
  tcIds: string[];
  layer: TestLayer;
  priority: TestPriority;
  source: string;
}

/**
 * Attaches standardized requirement-to-test traceability metadata
 * visible in Playwright HTML and JSON reports.
 */
export function annotateTest(testInfo: TestInfo, meta: TraceabilityMetadata): void {
  testInfo.annotations.push(
    { type: 'REQ_ID', description: meta.reqId },
    { type: 'TC_ID', description: meta.tcIds.join(', ') },
    { type: 'Layer', description: meta.layer },
    { type: 'Priority', description: meta.priority },
    { type: 'Source', description: meta.source }
  );
}
