# Manual acceptance · TestLattice v0.3 visual refresh

Visual acceptance checklist for #168. Start with [section A of the v0.3 manual regression guide](testlattice-v0.3-regression.md#a-branding-appearance-and-layout) for the foundation checkpoint. Repeat the complete visual checklist after the screen and report passes reach the release candidate.

## Setup
From the repository root in Git Bash, use Node 22, run `npm ci`, `npx playwright install chromium` if needed, then `npm run start:demo`. Keep terminal open. Open http://127.0.0.1:3100/ (review app) and http://127.0.0.1:3201/flow (Flow authoring fixture). Use a fresh browser profile or disposable workspace for destructive checks. No live provider calls.

## A. Brand and themes
1. Check title/header/help identify TestLattice, lattice mark is clear, and actual version is accurate (no false published release claim).
2. At desktop widths 1440 and 1280, open Discovery, New Test, Existing Tests, Run Tests, Test Execution History and AI Usage Analytics. Expect consistent layout, accessible active navigation and no clipped buttons or text.
3. Select **Light**, **Dark**, then **System** under **Appearance**. Verify contrasting input text, placeholders, disabled states, buttons, dialog, selected tabs and charts. Reload and verify preference persists. Tab through controls and check that focus moves visibly in logical order. Test system preference in browser emulation, at a 390 px viewport and at 200% zoom. Tables may scroll locally, and primary actions must remain reachable.
4. In New Test type a unique name and unsaved instructions. Switch theme without saving. Expect fields, active screen and state unchanged; no model call. Cancel/discard safely before continuing.

## B. Discovery
1. Open Discovery → Elements. Enter http://127.0.0.1:3201/flow; scan page. Expect actual found elements, statuses and save controls. Save a clearly labelled control, rescan and check saved status, selection and guidance. Keep existing data intact; do not delete records in a real workspace.
2. Open Discovery → Flows, load saved flows for the same URL, choose New Flow, name it Manual UI refresh heading check (unique suffix if needed). Add Visible heading → Find text with expected text Flow authoring fixture; save; Verify with test run. Expect Passed, visible Search scope and Expected text. Create a flow-derived approved test through the existing action and run it with no AI.
3. Repeat the scoped assertion with a deliberately wrong expected text in a separate test/flow; verify clear failure evidence and distinct status, not just colour. Review [target identity](discovery-target-identity.md), [new flow](discovery-new-flow.md), and [results area](discovery-results-area.md) checklists for release gates. Verify theme does not reset data or enable hidden memory/auth functions.

## C. Test lifecycle and reports
1. Use the existing prewritten demonstration/no-AI generation path with a synthetic task fixture, review draft, approve/save, reopen from Existing Tests, execute in Run Tests. Confirm exact behaviour and identifiers unchanged. Create a deliberately failing assertion separately.
2. Open Reports → Test Execution History. Filter by website, open the passing and failing runs, inspect expected/observed, timings, status and failure triage, return and ensure filter state remains. Open Run trends and switch Passed/Failed heatmap, bar/line views and selected day; confirm legends, numbers, drilldown and visibility in both themes. Run a small authorised fixture suite; inspect individual member details.
3. Use Download report, review preview and selected share options, download then open offline. Verify static content and redaction remain intact, including legibility independently of the app theme. Check empty history in disposable profile only.
4. Use existing [memory isolation checklist](release-memory-isolation.md) and report any unexpected AI/memory controls. No direct provider usage.

Record the screen, theme, width, exact control/step, expected/observed behaviour, screenshot (synthetic data only), commit and whether behaviour changed relative to baseline. Stop and report if any action mis-targets, data is lost, assertion is weakened or hidden feature is re-enabled. Final manual acceptance and independent review required.
