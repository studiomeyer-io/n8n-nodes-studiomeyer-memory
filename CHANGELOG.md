# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.5] - 2026-12-29

### Changed

- Updated the package description, node description and README for the current product and plans. Every operation of this node works on all plans. Pricing details are linked on the website.
- The hosted default connection now uses `https://memory.studiomeyer.io/mcp-base`. Self-hosted servers continue to use `/mcp`. A Server URL that already ends in `/mcp` or `/mcp-base` is used as entered.
- Updated dependencies and product icons since v0.1.4.
- Documented that the node needs a self-hosted n8n and how many requests one operation uses.

## [0.1.4] - 2026-06-21

Robustness + test-coverage patch from a focused external review. No
change to the Resource/Operation surface or the credential fields. The
only user-visible difference is better error reporting.

### Changed

- **Errors now carry the failing `itemIndex`.** Every `NodeApiError`
  thrown from the MCP layer (`callMemoryTool`, `resolveBearerToken`)
  now attaches the input-row index, threaded down from the node's
  `execute()` loop. In a batched workflow n8n can point at the exact
  item that failed instead of just "the node failed". This is the
  behaviour the `n8n-nodes-base/node-execute-block-error-missing-item-index`
  convention exists to enforce.
- **Richer `continueOnFail` output.** When `Continue On Fail` is on, the
  error item now surfaces both the friendly wrapper *and* the underlying
  cause (a `NodeApiError` keeps the cause on `.description`, which the
  previous `(error as Error).message` dropped) plus the `itemIndex`.
  Downstream nodes on the error branch can now actually see *why* a call
  failed (e.g. `Memory call failed: nex_search: HTTP 401 Unauthorized`).

### Fixed

- **Stale API-key URL in the runtime error message.** The "API key
  missing" error in `resolveBearerToken` still pointed at
  `memory.studiomeyer.io/dashboard/keys` - the dead URL that v0.1.1
  corrected everywhere *else* (README + credential description now use
  `studiomeyer.io/portal/api`). The error message is now consistent with
  the rest of the package.

### Tests

- Coverage expanded from 58 to 97 unit tests. New suites:
  - `prepareCallSession.test.ts` - bearer selection per auth mode, the
    timeout-clamping branches (default / valid / over-max cap / zero /
    negative / non-numeric), missing-credential errors with `itemIndex`,
    and the SSRF guard passthrough.
  - `callMemoryTool.test.ts` - the full MCP round-trip with the
    `@modelcontextprotocol/sdk` mocked: success parse, `structuredContent`
    passthrough, `Authorization` header, `isError` tool-error promotion,
    transport/connect failure, non-2xx `callTool` failure, abort/timeout
    message, best-effort `close()` on every path, and `itemIndex`
    propagation.
  - `executeNode.test.ts` - the node `execute()` loop: per-item output +
    `pairedItem`, primitive/array result wrapping under `value`, batch
    iteration, the `continueOnFail` true/false paths, and the
    once-per-execute credential validation.

## [0.1.3] - 2026-05-02

Patch release on the back of an external audit on the public repo
(2026-05-02 morning). Two doc / version-drift items, no behavior
change for end users.

### Fixed

- **`PACKAGE_VERSION` drift in `McpClient.ts`.** The `Client` handshake
  with the StudioMeyer Memory MCP server identified itself as
  `version: '0.1.0'` even after `package.json` had moved to `0.1.2`.
  The constant is now imported directly from `package.json` via
  `import { name as PACKAGE_NAME, version as PACKAGE_VERSION }
  from '../../package.json'`, so future bumps stay in sync without
  a separate edit. `tsconfig.json` already had `resolveJsonModule:
  true` and the build copies `package.json` into `dist/` so the
  runtime resolution matches the published artifact.
- **README hosting / self-host claim consistency.** The intro line
  said "hosted or self-hosted Memory server" while a later section
  said the Memory server "is not self-hostable today". The intro
  and the "Authentication" / "Quick start" sections are now aligned:
  hosted SaaS at `memory.studiomeyer.io`, custom Server URL field
  for managed-on-your-infra commercial deployments, public self-host
  bundle planned for v0.2. Roadmap section unchanged.

## [Unreleased]


### Dependency maintenance

- Migrate development linting from ESLint8/plugin1 to ESLint10/plugin2 flat configuration. Compare community/credential/node rule dictionaries exactly; retain all four normal exceptions and the stricter prepublish naming rule.
- The checked normal/prepublish lint, build/typecheck and 99 tests pass. Actual isolated-vm executes a synthetic operation. Existing Node engine and n8n peer contracts remain unchanged; development tooling does not extend consumer support.
- Production audit reports zero findings. The all-dependency audit still reports three high package findings from one Zod advisory propagated through two pinned upstream Zod3 instances in n8n-workflow/expression-runtime. No advisory is ignored and no Zod4 override crosses their declared API contract. An upstream compatible fix remains required; this is not an all-dependencies-clean claim.

### Security

- Remove Gulp from the icon build along with its unpatched braces chain. A TypeScript helper copies the node and credential icons
  using Node.js filesystem operations.

### Fixed

- Await both icon-copy operations and preserve binary image bytes. Existing
  SVG assets are unchanged; PNG fixtures retain the original source bytes.


Drift sweep alongside the n8n-templates external audit on 2026-05-01.

### Fixed

- **README Pricing section drift.** The Pricing block still claimed "Free tier (1000 learnings + 100 entities)" even though v0.1.2 explicitly corrected the count to **200 free credits** (one credit per operation). The doc-fix was applied to the Quick-Start section in v0.1.2 but the Pricing section was missed. Now consistent with the actual portal Server-Action `startFreeMemory()` behavior.
- **README "source-available" claim.** The previous wording "the server is source-available with the SaaS-multi-tenant pieces under a separate license" was misleading. The Memory **server** lives in a private repo and is currently hosted SaaS only. Replaced with an honest "Hosting model" subsection: this node is MIT, the server is hosted-only today, contact for self-host commercial options. Removes the trust-erosion risk if a user clones the node and goes looking for the server source.
- **README Roadmap v0.1 entry.** Wording updated to reflect that the latest published version is 0.1.2 (was "0.1.1 ships doc fixes" - we are past that). Added explicit v0.2 commitment to **bundle `@modelcontextprotocol/sdk` into the published artifact** for n8n Verified Community Nodes "Zero Runtime Dependencies" requirement (deadline was 1 May 2026 - the v0.1.x line is shipped as Unverified). Honest about the verified-status timing instead of leaving it ambiguous.

## [0.1.2] - 2026-04-30

Documentation hot-fix #2. No code changes.

The signup funnel changed: instead of a standalone /signup page (which v0.1.1
pointed users at), the free API key is now activated inside the portal with
a single button click after signing in via Google / GitHub / Discord / magic
link. The signup page was removed.

### Fixed

- README quickstart and credential description point at
  `studiomeyer.io/portal/login` (the unified sign-in entry) and explain that
  one click inside the portal activates 200 free credits. The previous
  `/signup` URL no longer exists.
- Free-tier credit count corrected from 1.000 learnings to the actual 200
  credits granted by the portal Server-Action `startFreeMemory()`.

## [0.1.1] - 2026-04-30

Documentation hot-fix. No code changes. Targets the broken signup funnel that
v0.1.0 documentation pointed users at.

### Fixed

- API Key credential description pointed at `memory.studiomeyer.io/dashboard/keys`
  (does not exist). Corrected to `studiomeyer.io/portal/api`.
- README Quick-start step 1 told users to sign up at `memory.studiomeyer.io`.
  That host is the MCP server endpoint and has no signup form. Corrected to
  `studiomeyer.io/signup` plus the dashboard link for existing users.
- OAuth credential field claimed "browser flow" - but v0.1 ships only the
  pre-issued access-token paste path. Updated description + Authentication
  section to state the actual behavior (paste a token obtained via the OAuth
  discovery doc and a PKCE flow). The fully integrated n8n OAuth2 credential
  type with browser flow is moved to v0.2.

## [0.1.0] - 2026-04-30

Initial release. Released after a full agent-code-review (Analyst + Critic +
Research) hardening round - the version below already incorporates every
Round-2 finding before the first npm publish.

End-to-end verified against the live `memory.studiomeyer.io` server:
9/9 calls passed (4 read: search, recall-timeline, entity-search,
proactive; 5 write: learn, decide, entity-create, entity-observe,
synthesize). The corrected argument shapes were explicitly exercised
and accepted by the server schema. The package was also installed into
a running n8n v2.15.0 container (Node v24.13.1) without manifest errors.

### Added

- `StudioMeyerMemory` node with four resources:
  - **Memory**: Search, Recall, Learn, Decide
  - **Entity**: Create, Observe, Search, Relate, Open
  - **Session**: Start, End, Recall Timeline
  - **Insight**: Synthesize, Reflect, Proactive Briefing
- `StudioMeyerMemoryApi` credential with two auth modes:
  - API Key (paste from dashboard)
  - OAuth 2.1 with PKCE access token
- Configurable server URL for self-hosted deployments, plus opt-in
  `Allow Private Network` flag for in-cluster setups.
- Per-call request timeout (default 30 s, max 5 min) backed by
  `AbortController`.
- 5 MB hard cap on parsed text responses with truncation marker.
- Connects to MCP Streamable HTTP endpoint at `/mcp` via
  `@modelcontextprotocol/sdk`.
- TypeScript strict mode, 58 vitest unit tests covering tool-call mapping,
  result parsing, SSRF guard branches, confidence clamping, and Windows
  line-ending edge cases.
- GitHub Actions workflows: `ci.yml` (lint + typecheck + test + build on
  Node 20.15 + 22), `publish.yml` (npm publish with provenance on tag
  push, n8n Verified Community Nodes requirement effective May 1, 2026).

### Hardened (agent-code-review Round 2)

- Tool argument shapes verified against the upstream MCP server schemas
  (`mcp-nex` v3.16.10) - the following operations were corrected before
  shipping:
  - `entity.create` now sends the required `entities[]` envelope with
    `observations: [{ content, source }]` - the previous flat shape and
    the unsupported `aliases` field would have failed at runtime.
  - `entity.observe` now sends `observations: [{ entityName, content,
    source }]` - the previous top-level `entityRef` was rejected.
  - `entity.relate` now sends the `relations[]` envelope with
    `fromName` / `toName` - the previous `fromEntity` / `toEntity` keys
    did not exist on the server.
  - `entity.open` now uses `name` - the previous `entityRef` did not
    exist on the server.
  - `memory.decide` sends `reasoning` (not `rationale`), auto-derives a
    `title`, and removes the unsupported `status` field.
  - `memory.learn` removes the unsupported `importance` field; UI now
    exposes the supported `confidence` slider.
  - `insight.synthesize` sends the required `action` and uses `topic`.
- SSRF guard: `buildMcpEndpoint` rejects `file://`, `gopher://`, and
  other non-http(s) protocols; rejects loopback, RFC1918, link-local
  (169.254.x - incl. AWS / GCP / Azure metadata), `.local` and
  `.internal` hostnames unless `Allow Private Network` is enabled.
- Empty / whitespace-only Server URL is now rejected with a clear error.

### Deferred

- AI-Agent Memory Sub-Node (planned for v0.2 - needs live Langchain
  interface validation against the current n8n AI Agent node).
- Connection reuse across items via a shared MCP client (planned
  alongside v0.2 once the SDK exposes a stable hook).
- Bundle `@modelcontextprotocol/sdk` into the published artifact for the
  Verified Community Nodes "Zero Runtime Dependencies" requirement
  (planned before formal Verified-submission; not blocking initial
  install).
- Workflow templates for the n8n marketplace (planned alongside v0.2).
