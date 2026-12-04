# TestLattice v0.3 visual refresh — approved direction

4 December 2026 · [#168 — TestLattice visual identity and bounded UI refresh](https://github.com/leonard01/ai-ui-testing-agent/issues/168) · coordinate #166.

## Goal and decision
Make v0.3 immediately recognisable as TestLattice, reflecting the Discovery-first deterministic platform, while retaining the accepted behaviour of the current release. The maintainer approved proceeding after reviewing three image concepts (dark Discovery, light Discovery, dark Reports). Those images are design references, not screenshots of the shipped app or approval of features depicted in them. This document translates them into implementable requirements; the generated image files are not embedded in this repository.

## Visual reference
- Dark Discovery: full-width navy/slate workspace, fixed-feeling left navigation (normal scrolling/responsive behaviour), lattice mark and TestLattice wordmark, restrained cyan/blue primary action, distinct Elements/Flows tabs, URL scan row, clear saved elements table with readable types/actions. Preserve found/saved separation, counts only if derived from actual data, and recovery/deletion controls.
- Light Discovery: same layout and semantics, near-white surface, soft blue-gray sidebar, strong cobalt active/primary state, high-contrast navy text and readable table dividers. Do not design two independent DOM trees.
- Dark Reports: wider content area, balanced cards/tables/chart regions, clear green/red outcome distinction with text/icons, prominent actual history and trend controls. Use existing heatmap, bar/line views, filters and drilldowns. Decorative wave/mesh graphics, trend sparklines, new comparative KPIs and failure-category donut in the concept are NOT required; do not fabricate data or add new analytics in this refresh.

Proposed shared token palette (adjust for accessibility; avoid hardcoding across views):
| Role | Dark | Light |
| --- | --- | --- |
| App background | #101722 | #F4F7FB |
| Sidebar | #141E2B | #EDF3FA |
| Surface | #182536 | #FFFFFF |
| Raised surface | #203149 | #E8EFF8 |
| Border | #33465D | #D1DCE9 |
| Primary text | #EEF3FA | #10213A |
| Secondary text | #A9B8C9 | #425670 |
| Accent/links | #91BAFF | #175ACC |
| Accent button | #91BAFF, dark text | #175ACC, white text |
| Success | #94D8B3 | #176B43 |
| Failure | #FF9B9B | #A42635 |
| Warning | #F2CD85 | #805600 |

Use existing system sans-serif stack, strong page headings (24–30px), clear form labels, comfortable compact data rows, consistent 8–12px rounding, restrained shadows, 4/8px spacing grid. Prefer usable density to oversized marketing cards; no animation requirement. Use a simple inline SVG lattice with six outer nodes, centre node and connecting edges, decorative when adjacent to wordmark. No external fonts, CDN scripts, icon dependency or network fetch needed. Keep native controls legible (including color-scheme, selects, focus rings). Actual text/background pairs must meet WCAG AA where applicable; visual status must not rely on colour alone.

## Implementation increments
1. Inspect baseline and capture screenshots. Existing app is demo/review.html with existing app-shell/app-nav/workflow-nav and responsive breakpoints; keep existing routes/data-view IDs, accessible names, controls, state and workflow. Introduce semantic CSS tokens and explicit dark/light/system preference using localStorage with a safe fallback if unavailable, dark first-run default proposal when no system mode selected; record chosen default. Theme switch must not re-render/reset active workflow, trigger a request or alter test data. Use no new backend config.
2. Brand header, browser title, help and app-owned display strings, refine existing sidebar and width. Preserve Existing Tests, Test Execution History and AI Usage Analytics navigation; no fake workspace selector, profile, notifications or settings shown in concept. Preserve release/package identity and historical names; version label must derive from actual build/release metadata or be omitted until bumped, never imply v0.3 is already published.
3. Apply consistent style across Discovery Elements/Flows, Instructions, Draft/editor, Existing Tests, Run Tests, Results, diagnostics and help. Preserve focus, keyboard navigation, pending/disabled/hidden state, confirmation gates, old signed records and exact text search scope. Avoid broad selectors that override hidden/disabled/aria-current status; preserve layout tests and existing IDs.
4. Apply to History, suite drilldown, run reports, existing charts and heatmap, AI Usage, dialogs and error states. Use actual data and preserve selected filters and chart controls. Keep portable offline HTML exports standalone, with existing share-preview redaction, no external CSS/script dependency. If restyling exports is risky, leave them intact and report.
5. Complete accessibility, desktop/narrow layout, before/after screenshots, targeted regression, manual acceptance and final full deterministic gate. Deliver increments in focused commits, continue autonomously through CI within agreed scope. Do not replace existing code architecture or introduce a frontend framework.

The foundation uses **Dark** on first run. **System** follows the browser or OS and updates while the app is open. A stored preference is local to the browser origin. If storage is unavailable, the selected appearance works for the current page session.

## Scope boundaries
No modifications to execution/generation semantics, credential vault, saved IDs, API contracts, data migration, storage paths, repository/package rename, signed snapshots, AI providers, test verdicts, or experimental learning flags. Keep #163 and DISC-R02 safety gates, auth pause and #159 deferral. Components, graph editor, branching/runtime variables #164, per-step recording/AI review #165, broad new suite management and full redesign #106 remain out of scope. Do not spend time matching mockup decoration at expense of release stability. Use existing deterministic fixtures. No live model calls, main merge, tag, public release or deployment without approval.

## Acceptance and reporting
Use targeted UI tests for theme persistence/reload, switch during an unsaved draft, keyboard/focus, selected navigation, responsive overflow, both themes, chart/status visibility and error/empty states. Preserve existing assertions (if a style assertion changes, establish the new design contract and retain its intent). Use computed styles for targeted checks and real before/after screenshots at 1440x900, 1280x720 and 390px width; inspect for clipping, legibility and unintended reflow. Screenshots are synthetic fixture evidence only, not real customer data. Keep test artifacts local or CI artifacts as appropriate. Run npm run typecheck, npm run build, npm run test:unit, targeted Playwright, sanity, then complete full deterministic regression [full-regression] on final candidate. Record scope and actual results. Reconcile existing release blockers independently; green style CI is not release approval. Provide the standalone [manual checklist](../manual-testing/testlattice-ui-refresh.md) and independent review before merge/release.
