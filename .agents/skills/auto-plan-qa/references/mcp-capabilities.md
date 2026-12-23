# MCP Capabilities & Integration Guide

## Currently Configured MCP Servers

| Server | Config Location | Command | Status | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `playwright` (`@playwright/mcp`) | `.mcp.json` & `.agents/mcp_config.json` | `npx -y @playwright/mcp --headless` | Configured | Live browser navigation, DOM & accessibility snapshot inspection, locator discovery, UI flow verification |

## Optional Integrations Evaluated (Not Auto-Enabled)

| Candidate Integration | Location / Package | Decision | Rationale |
| :--- | :--- | :--- | :--- |
| TestRail MCP (`pw-testrail`) | `.agents/skills/playwright-pro/integrations/testrail-mcp` | **Do NOT auto-enable** | Requires local `npm install` of `@modelcontextprotocol/sdk` plus `TESTRAIL_URL`, `TESTRAIL_USER`, `TESTRAIL_API_KEY`. Leaving unconfigured servers in `.mcp.json` causes connection errors for every developer. Enable manually when TestRail credentials exist. |
| BrowserStack MCP (`pw-browserstack`) | `.agents/skills/playwright-pro/integrations/browserstack-mcp` | **Do NOT auto-enable** | Requires local `npm install` plus `BROWSERSTACK_USERNAME` and `BROWSERSTACK_ACCESS_KEY`. Enable manually only when running cloud device matrices. |
| OpenAPI / Swagger MCP | External | **Deferred** | No OpenAPI spec files currently exist in the repo. For API specs pasted into `/auto-plan-qa` or added to the repo, native file reading + `api/schemaValidator.ts` cover analysis without extra runtime/security overhead. |
| Issue Tracker (Jira/Linear/GitHub) | External / Marketplace | **Optional per team** | Only add when a team explicitly pulls requirements from an issue tracker. Never silently assume tracker access. |

## Criteria Before Adding Any New MCP Server
1. Confirm the capability is not already covered by `@playwright/mcp` or native repo tools.
2. Verify compatibility with Antigravity (`.agents/mcp_config.json`) using Stdio or Streamable HTTP transport.
3. Assess credentials, permissions (prefer read-only where possible), maintenance burden, and operational cost.
4. Keep configuration explicit and documented in `.env.example` (never hardcode tokens).
5. Ensure `/auto-plan-qa` and the generated Playwright test suite continue working **without** the MCP server.

## Graceful Degradation Protocol
- MCP servers **complement** Playwright tests; they NEVER replace executable `.spec.ts` files.
- Before relying on `@playwright/mcp`, check whether its tools are mounted in the current session.
- If `@playwright/mcp` is absent or target URL is unreachable:
  1. Do **not** abort the workflow.
  2. Inspect existing `pages/`, `tests/`, and `manual-tests/` statically.
  3. Mark any inferred UI selectors or expected copy as `[ASSUMPTION]` in the test case doc.
  4. Record the fallback clearly under **Section B (Agent Orchestration)** of the final report.
