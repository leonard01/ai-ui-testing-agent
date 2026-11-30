# Feature design — Discovery

**Status:** Increment 1 accepted by maintainer · Increment 2 implemented for independent review and manual acceptance

**Owner:** Maintainer  
**Updated:** 30 November 2026

## 1. Objective

To acquire, validate and retain knowledge of an application's elements, supported interactions and real user workflows, enabling fast, accurate and simple test generation through reuse.

```mermaid
flowchart LR
    E["Elements"] --> I["Interactions"]
    I --> F["User flows"]
    F --> T["Test generation"]
```

| Component | What we want to understand |
| --- | --- |
| Elements | What exists and how to locate it. |
| Interactions | What actions are possible and what happens as a result. |
| Flows | How ordered interactions achieve a meaningful user activity. |

## 2. Knowledge / inputs and outputs

**Agreed direction:** establish element discovery before creating flows. Users identify elements by their meaning and intended interaction, not HTML or locator terminology.

Proposed minimum element knowledge (to review):

| User-facing | Agent-managed |
| --- | --- |
| Recognisable name and page context | Stable element reference, locator candidates and uniqueness |
| Supported interactions | Observed role, state and actionability |
| Nearby context for similar elements | Structural evidence and scope |

The exact data contract remains open.

### Element inventory — first increment

Scan one rendered page without clicking controls. Present only candidate interactive elements, their sequential editable names, types and potential actions. Do not attempt to infer the effect of an interaction. The first checkpoint is scanning and presenting results; approval/persistence is the next small checkpoint before flow reuse.

| Element type | Candidate actions |
| --- | --- |
| Button / link | Click |
| Text field | Enter / clear text |
| Checkbox | Check / uncheck |
| Radio button | Select |
| Dropdown | Select option |
| File input | Upload file |
| Slider / date input | Set value / select date |

Exclude passive headings, paragraphs, status messages and other assertion-only targets from the initial inventory. Include a normally passive element only when interactive semantics support it. Distinguish disabled/hidden/read-only candidates from currently usable controls; do not claim actionability or a response from markup alone. Defer custom-widget coverage, dynamic states, frames, shadow DOM and assertions. Report incomplete scan coverage rather than claim completeness.

Existing `src/application-discovery.ts` and `src/inspect.ts` already inventory controls, roles/types, names and state; assess reuse before adding another scanner. Existing approved-name storage is a starting point, not proof of complete reusable element identity.

### Initial element naming

- Assign sequential names by type in scan order: `button1`, `button2`, `dropdown1`, `textbox1`.
- Allow the user to rename elements. Keep the display name independent of the internal identity and locator.
- Do not use the sequential name or DOM position alone as a persistent element identity. Do not silently reassign a previously approved name to a different element on rescan.
- Content-derived name suggestions are deferred.

Initial standard-control scanning, classification, supported-action mapping and naming are deterministic; no AI calls. Custom widgets and interpretation of interaction effects are deferred. Locator reliability still requires validation.

## 3. User workflow

First checkpoint:

```mermaid
flowchart LR
  A["Enter page URL"] --> B["Scan DOM"]
  B --> C["List interactive elements"]
```

Next checkpoint: approve and save selected elements. Keep renaming and approval simple. No action execution during scanning.

### Increment 2 — persistence and recall

```mermaid
flowchart LR
  A["Page URL"] --> B["Recall saved elements"]
  A --> C["Discover / rediscover"]
  C --> D["Select and rename"]
  D --> E["Save selected"]
  E --> B
```

- Recall all saved elements for the exact canonical page URL, without visiting the target page or making an AI call.
- Show 10 elements per page in both found and saved lists; previous/next, range and total. Preserve edits and selections across pages. Apply operations to the selected set, not just the visible page.
- Keep newly scanned candidates separate from saved elements. Explicit save is approval; rediscovery must be required to add new elements. A scan alone changes no saved records.
- On rediscovery, preserve existing IDs and names. Flag possible duplicates or ambiguous matches for review; a structural CSS match alone is not proof of identity. Do not silently overwrite, delete, remap or duplicate approved elements. Missing controls stay saved until a later explicit management decision. Keep reconciliation minimal and conservative.
- Use local versioned JSON, scoped to canonical page URL (different paths remain separate), with atomic writes and safe validation. Initial persistence supports ordinary HTTP(S) page URLs without userinfo, query or fragment; clearly report unsupported URLs instead of stripping them or conflating pages. Persist user-approved name, stable ID, type, locator candidate, potential actions and observed state/time; do not retain raw DOM, form values or secrets. Recall is historical knowledge, not proof of current actionability.

## 4. Responsibilities

*To be agreed.*

## 5. Validation and failure handling

*To be agreed.*

## 6. Data and interfaces

*To be agreed.*

## 7. UI and interaction design

### Element discovery — initial proposal, not approved

The current technical step editor exposes action identifiers, locator strategy, element role and accessible name. These are implementation details; the default user experience should speak the language of the application.

Proposed interaction:

```mermaid
flowchart LR
  A["Find or point to element"] --> B["Confirm intended element"]
  B --> C["Choose an interaction"]
  C --> D["Review and validate"]
```

Candidate selection methods: visual picking on the page without triggering its action; searchable discovered element list; natural-language description with clarification for ambiguity.

Example: choose the **Task name** field, choose **Enter text**, and supply a value only when required. Show the available interactions for the selected element; distinguish observed capability from a validated interaction. Keep technical locator details optional. Never silently choose between indistinguishable matches.

The selection UI, interaction choices, validation mechanism and exact implementation sequence are proposals for discussion.

## 8. Incremental delivery and acceptance

| Increment | Deliverable | Acceptance |
| --- | --- | --- |
| 1 | Single-page interactive-element scan and list | On a controlled page, identify supported interactive controls, exclude passive content, display sequential editable names, types and potential actions; no AI calls or intentional interactions. Report unsupported or incomplete coverage. |
| 2 | Pagination, local element persistence and recall | 10 per page; save explicitly selected elements; recall by URL after restart without a scan; rediscover to add; preserve prior IDs/names; no silent overwrite or duplicates. |
| 3 | Basic single-page flows | Deferred until the element foundation works. |

Authentication, semantic matching, flow composition and advanced discovery are outside increment 1.

## 9. Decisions and open questions

| ID | Decision | Rationale | Status |
| --- | --- | --- | --- |
| DISC-D01 | Discovery's objective is application understanding and reusable user flows for test generation. | Focus on the intended outcome before choosing implementation mechanisms. | Agreed |
| DISC-D02 | Establish element discovery before flow creation. | Reduce variables and validate the foundation independently. | Agreed |
| DISC-D03 | Users should identify the required element and interaction without needing HTML or locator expertise. | Application knowledge, not automation expertise, should be sufficient. | Agreed direction |
| DISC-Q01 | How should users select elements and interactions? | Compare visual selection, search and natural language; agree the minimal first slice. | Open |
| DISC-D04 | Start with a single-page DOM scan of interactive controls only. | Isolate basic element discovery before flows; passive assertion targets and interaction effects can wait. | Agreed scope |
| DISC-D05 | Use deterministic scanning and type-based sequential element names, with manual renaming. Defer suggested semantic names. | Isolate basic identification from AI interpretation and naming complexity. | Agreed direction |
| DISC-D06 | Paginate found elements by 10; persist and recall saved elements per URL; rediscover to add elements. | Separate stored knowledge from live discovery and make long inventories manageable. | Agreed direction |
| DISC-D07 | Local JSON, 10 per page in saved view too, explicit selected save, conservative duplicate review and simple URL scope. | Minimal implementation choices for increment 2; no automatic reconciliation or database. | Agreed 30 November 2026 |

## 10. Increment 1 implementation and manual acceptance

The scan reuses the existing read-only browser inventory and bounded DOM walk. It checks type and visible, disabled and read-only state. Each row has a scan-local ID and a CSS locator that matched one element in that rendering. The locator and ID remain attached when you rename a row. A fresh scan creates a new result set. Names and locator candidates are transient. Structural locators can change when the page layout changes.

The scan covers one rendered document, up to 2,000 DOM nodes and 200 controls. Reported omissions include frames, open shadow roots, blocked requests and inventory limits. The list shows possible actions for each type. Actual effects and actionability require later verification.

1. Use Node 22, run `npm ci` and `npx playwright install chromium`, then run `npm run start:demo`. Open the review URL printed in the terminal.
2. Open **Discovery**, enter `http://127.0.0.1:3000/` in **Page URL**, and select **Scan page**. Find `textbox1` and `button1`. Check for **Enter text**, **Clear text**, and **Click**. Passive text should stay out of the list, and the demo's task list should stay empty.
3. Rename `textbox1` to `Task entry` and press Tab. Its type, observed state and potential interactions should stay the same. Scan again to get fresh sequential names. Refreshing the review UI also clears the scan.
4. Scan `http://127.0.0.1:3000/missing` to check the error state and confirm the previous results clear. Open **Test Instructions** and check that ordinary test creation is still available. The authentication, flow and guided-discovery controls are paused in the default workspace.

Maintainer reports increment 1 works. These instructions describe the original transient scan checkpoint. Increment 2 supersedes transient-only behaviour when explicitly saving elements.

## 11. Increment 2 acceptance

| Test | Expected |
| --- | --- |
| Scan a page with 23 controls | Pages contain 10, 10 and 3; range and total correct. |
| Rename/select on page 1, visit page 2 and return | Edits and selections preserved. |
| Save selected controls from several pages | Exactly the approved set is saved; no scan-only persistence. |
| Reload UI and restart review server; recall URL | Names, IDs, types, locators and actions preserved; no target page request or AI call. |
| Recall another URL on the same origin | Only that page's elements (or a clear empty state). |
| Rediscover unchanged page | Existing elements not silently duplicated; saved names and IDs preserved. |
| Rediscover changed page with a new control | New candidate can be approved and added; existing records unaffected; uncertain matches require review. |
| Invalid/failed scan, failed save or invalid stored file | Existing knowledge is not lost or overwritten; useful error. |

Stop for review after increment 2. No flows, authentication, AI, automated interaction or advanced discovery.

## 12. Increment 2 implementation and manual acceptance

Found and saved elements have independent 10-item pagers. Names and selections belong to the current scan and follow the element across page changes. Saving consumes the scan token, so another addition requires a fresh scan. Recall reads the local collection directly and displays the original observed state and time.

The review server stores versioned JSON in `generated/discovery-elements`, one file per canonical URL. Only a recent, server-observed scan of the exact URL can supply candidates for saving. Writes are atomic and check the saved revision within the review process. A corrupt or mismatched record fails closed. The scan can still display transient controls at URLs with a query or fragment. Save and recall require an HTTP(S) URL without userinfo, query, or fragment.

On rediscovery, a position that overlaps a saved locator is flagged and cannot be added again. An unmatched position may be a new control or a moved one. Adding it requires the tester to confirm the selected controls are new. Previously saved names, IDs and observations stay in the list, including records missing from the latest scan. Locator observations describe the earlier rendering and can become stale.

1. With Node 22, run `npm ci`, `npx playwright install chromium`, and `npm start`. In another terminal, run `node dist/demo/discovery-elements-fixture.js` once the build completes. Use an unused local acceptance workspace for a clean saved list.
2. Open the printed review URL, choose **Discovery**, and enter `http://127.0.0.1:3201/`. Choose **Recall saved elements** to check the empty state. Choose **Scan page** and check the found ranges **1–10 of 23**, **11–20 of 23**, and **21–23 of 23**.
3. Rename and select `button1`, select the ten controls on page two, and select `button23` on page three. Return to page one and check the rename and selection. Save the 12 selected controls. The saved list should show only those controls across two pages, with an observation time for each.
4. Stop the fixture, reload the review UI, and recall the same URL. Restart the review server and recall again while the fixture is still stopped. Check the same saved names and list size. Recall `http://127.0.0.1:3201/other` for an empty list. A URL ending in `#fragment` should show the supported scope error.
5. Restart the fixture in its original mode. Restore the original URL and scan again. Check that previously saved positions are flagged and their saved names remain intact. Restart the fixture with `node dist/demo/discovery-elements-fixture.js --append`, scan the same URL, and select `button24` on the last page. Confirm the selected control is new, then save. Check that the saved count grew by one.
6. Restart the fixture with `--remove`, then scan the same URL. The saved list should still contain `button23` and `button24`. Stop the fixture and scan again to verify that the scan error leaves the saved list available. The automated tests cover invalid files and failed writes with synthetic data.
