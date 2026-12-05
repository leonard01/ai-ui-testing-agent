# Feature design — Discovery

**Status:** Increment 5 implemented · Independent review and manual acceptance pending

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
| 2a | Element management refinements | Select all eligible candidates on current page; recall previously scanned URLs; edit and delete saved elements. |
| 3 | Basic single-page flow authoring | Create, edit, reorder, save and recall ordered element/action steps. Execution is a later increment. |
| 4 | Verify saved flow with test run | Execute ordered saved interactions with existing runner; show lightweight results below editor. No AI or new assertions. |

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

Found and saved elements have independent 10-item pagers. Names and selections belong to the current scan and follow the element across page changes. **Save selected elements** consumes the scan token. **Review as new target** keeps an unexpired scan available for reviewing other changed positions individually. Recall reads the local collection directly and displays the original observed state and time.

The review server stores versioned JSON in `generated/discovery-elements`, one file per canonical URL. Only a recent, server-observed scan of the exact URL can supply candidates for saving. Writes are atomic and check the saved revision within the review process. A corrupt or mismatched record fails closed. The scan can still display transient controls at URLs with a query or fragment. Save and recall require an HTTP(S) URL without userinfo, query, or fragment.

On rediscovery, a position that overlaps a saved locator is flagged and cannot be added again. An unmatched position may be a new control or a moved one. Adding it requires the tester to confirm the selected controls are new. Previously saved names, IDs and observations stay in the list, including records missing from the latest scan. Locator observations describe the earlier rendering and can become stale.

1. With Node 22, run `npm ci`, `npx playwright install chromium`, and `npm start`. In another terminal, run `node dist/demo/discovery-elements-fixture.js` once the build completes. Use an unused local acceptance workspace for a clean saved list.
2. Open the printed review URL, choose **Discovery**, and enter `http://127.0.0.1:3201/`. Choose **Recall saved elements** to check the empty state. Choose **Scan page** and check the found ranges **1–10 of 23**, **11–20 of 23**, and **21–23 of 23**.
3. Rename and select `button1`, select the ten controls on page two, and select `button23` on page three. Return to page one and check the rename and selection. Save the 12 selected controls. The saved list should show only those controls across two pages, with an observation time for each.
4. Stop the fixture, reload the review UI, and recall the same URL. Restart the review server and recall again while the fixture is still stopped. Check the same saved names and list size. Recall `http://127.0.0.1:3201/other` for an empty list. A URL ending in `#fragment` should show the supported scope error.
5. Restart the fixture in its original mode. Restore the original URL and scan again. Check that previously saved positions are flagged and their saved names remain intact. Restart the fixture with `node dist/demo/discovery-elements-fixture.js --append`, scan the same URL, and select `button24` on the last page. Confirm the selected control is new, then save. Check that the saved count grew by one.
6. Restart the fixture with `--remove`, then scan the same URL. The saved list should still contain `button23` and `button24`. Stop the fixture and scan again to verify that the scan error leaves the saved list available. The automated tests cover invalid files and failed writes with synthetic data.

### Backlog · Make previously saved elements easier to find and reuse

- [x] The maintainer approved the rediscovery mockup on 4 December 2026. On the `/text-areas` fixture, a rescan of three saved controls showed three disabled checkboxes and **Review: overlaps saved position**. The maintainer interpreted this as being unable to add the controls. The design makes the saved names and how to find and reuse those controls in **Flows** clear at the point of rediscovery.
- Acceptance should cover a scan where every position is already saved, a mix of saved and new positions, and a renamed saved control. The UI should explain why a row cannot be selected and preserve the saved name and identity. Where only a structural position matches, describe the overlap without claiming the current control is the same. Retain the existing duplicate protection and review for new additions.

**Approved mockup · Discovery → Elements.** An example with two saved positions and one control available to add.

```text
Found elements
3 found · 2 at saved positions · 1 available to add

[View saved elements]
Use saved names when choosing an element in Flows.
A saved position can overlap a different control after the page changes.

Select / status    Name                    Type
Saved position     Saved as Task           Text field
Saved position     Saved as Add task       Button
[ ]                [button2            ]   Button

☐ I confirm each selected control is new
[Save selected elements]
```

The mockup shows the changed columns. Keep **Observed state** and **Potential interactions**. Show the saved name as plain text on overlap rows. Keep the editable name and selection checkbox on eligible rows. **View saved elements** moves focus to the existing list for the scanned URL and preserves selections. Count the entire scan across pages. When all positions are already saved, show **0 available to add** and keep the add controls out of that state. If the saved list could not be read, show the existing error and keep saving unavailable.

Extend the existing rediscovery browser coverage to check the all-saved and mixed states, a renamed saved element, focus moving to the saved list when **View saved elements** is activated, and the existing explicit confirmation for adding a control. Include a same-position replacement in the presentation check so **Saved position** remains accurate even when the control changes. Compare saved records across the rescan to confirm that names, IDs and locators are preserved. The execution correction remains tracked in DISC-R02.

Follow the [saved positions manual acceptance checklist](../manual-testing/discovery-saved-positions.md).

### Backlog · Identify scanned controls before saving

**Early v0.4 priority — [#169](https://github.com/leonard01/ai-ui-testing-agent/issues/169) (5 December 2026):** show safe, observed page labels and context beside editable generated names in Found elements before component extraction. Distinguish repeated controls with grounded container labels, and report unidentified controls honestly. Preserve aliases, IDs, locators, identity checks and explicit save; no AI or sensitive values. Review optional scan-time highlighted visual identification separately with #43; not required for the initial text/context increment.

The maintainer reported that generated names such as `button2` and `textbox1` make it hard to tell which control they are saving or renaming. In **Discovery → Elements → Found elements**, propose a separate **On the page** column. Leave the editable name and its sequential default in place.

| Editable name | On the page | Type |
| --- | --- | --- |
| `button2` | Add task | Button |
| `textbox1` | Task | Text field |
| `button3` | Save · Shipping details | Button |

Show the control's visible button or link text or the associated field label when safe. Use a nearby named section to distinguish repeated labels. Show **No label found** when there is no safe label to display. Use temporary, bounded scan observations and exclude entered values, secret-bearing fields and raw DOM. The page label is a presentation aid. Preserve saved names, IDs, locators and explicit save confirmation.

Review the layout and safe label extraction before implementation. Acceptance should cover labelled and unlabelled controls, duplicated labels in distinct sections, sensitive fields and renaming after a scan.

### Next-release priority · Dynamic elements and discovery within flows

**v0.4 navigation follow-up — [#170, increment D](https://github.com/leonard01/testlattice/issues/170) (5 December 2026):** maintainer reports flow verification fails at the button/link that navigates to a subpage on the same website. Current exact-page runner intentionally disallows this transition. Reproduce on a controlled link and button fixture, then separately design reviewed same-origin path transitions, explicit destination verification, destination-scoped saved elements and subsequent interactions in the same browser context. No automatic exploration or memory reactivation; preserve cross-origin/credential and target-identity safeguards. Coordinate #164. v0.3 remains single-page only for Discovery-based testing.

**Early v0.4 priority — [#170](https://github.com/leonard01/ai-ui-testing-agent/issues/170) (5 December 2026):** after #169, clarify initially hidden/disabled/read-only controls, add explicit Discover elements after this step using bounded prefix verification and inspection of the same live page, then compare observed states with conservative identity matching. Save reviewed targets explicitly; no automatic exploration, reload, secret capture, memory learning or runtime scan step. Complete initial state presentation and selected-step discovery before component extraction; stage richer comparison/provenance separately. Same-page scope first. Preserve current safety gates and warn before replaying actions.

Use existing partial-flow text observation as an architectural starting point, but inspect supported controls, not just text. State flags are orthogonal; a hidden and disabled element may satisfy both. Newly created controls must be captured after explicitly replayed prefix in the same restricted context, with actual timestamps, partial coverage and reviewed saving. Compare prior/after snapshots only with grounded identities; absent from incomplete scan is not removed. See issue #170 for staged acceptance. No v0.3 implementation.

### Backlog · Check whether a saved element is visible

Add **Is visible** and **Is not visible** to the interactions offered for saved controls in **Discovery → Elements** and available when authoring a flow. Each check should evaluate the live page at that step, including after earlier steps reveal or hide the control.

Decide whether **Is not visible** should pass when the control is absent as well as when it is present but hidden. An ambiguous or invalid locator needs its own diagnostic. Acceptance should cover visible, hidden, missing and ambiguous controls in both **Verify with test run** and an approved test created from the flow.

### Backlog · Investigate saved elements after DOM changes

- [x] Save an element on a controlled fixture, reference it in a flow, and approve a test from that flow. Change one thing at a time on the same URL. Move the control so its locator changes, change its accessible name or type in place, remove it, and replace it with a different control of the same type at the original position. Include an unchanged case for comparison.
- For each case, record what **Found elements** and **Saved elements** show after rediscovery, whether the stored identity or locator changes, and what the existing flow and approved test actually interact with. Give fixture controls distinct observable effects so a passing verdict can be checked against the intended target. Record missing or ambiguous targets, duplicate candidates and any wrong-target execution. Findings inform a later design decision before reconciliation or locator changes are implemented.

The investigation is complete. A different button at the saved position passed in both execution paths, including when the intended button remained present elsewhere on the page. Removal and replacement with a checkbox stopped both runs. See [DISC-R02](../engineering-reviews.md#disc-r02--a-saved-position-can-run-the-wrong-control) for the evidence and approved correction.

The maintainer approved stopping before an action when target identity is unverified. The scan now captures bounded identifying evidence as a page-scoped fingerprint. **Verify with test run** and approved saved tests compare it against a unique live control at the saved position. Position-only records require review before they can run. **Review as new target** saves a new ID at an overlapping position after explicit confirmation. Reselect that target in the flow and approve a fresh test. Follow the [target identity manual checklist](../manual-testing/discovery-target-identity.md).

### Next-release backlog · Overhaul changed-element recovery

**v0.4 backlog. Non-blocking for v0.3.** The maintainer could save some replacements, but other rows stopped offering a review action after a save. Returning to Elements made the changes appear unsaved, although subsequent testing confirmed that some replacements had been saved. The screenshot showed current **Saved as** aliases beside **Identity needs review** messages for older records, and one row where the current control lacked a distinct label or identifier. The full sequence and the reason each action was unavailable still need reproduction.

- Reproduce a mixed scan with several changed controls, a previously reviewed replacement, legacy position-only records and a control with ambiguous identity. Save replacements in sequence, navigate away and back, then recall and rescan. Compare displayed statuses, saved records and flow references at each stage.
- Design distinct row states for a replacement ready to review, a replacement already saved, and a control that cannot be reviewed. Show the reason and next available action on each row. Make it clear which notices refer to an older record, which replacement is saved, and which target a flow still references.
- Agree the redesign before implementation. Accept it against the mixed-scan regression, including sequential saves and consistent status on return. Preserve fail-closed identity verification, explicit review and flow reselection, and existing approved test snapshots. The DISC-R02 execution safety gate remains part of v0.3 acceptance.


## 13. Element management refinements — next handover

Maintainer feedback after increment 2 implementation (30 November 2026):

| Requirement | Acceptance |
| --- | --- |
| Add all on current page | Select all eligible found rows on the current 10-item page; preserve selections on other pages. Existing duplicate/ambiguity restrictions and explicit Save selected approval still apply. |
| Previously scanned URLs | Select a previously scanned URL or type a new one. Proposed: keep a bounded local history of successful scans, including scans without saved elements; selecting a URL does not automatically visit the site. |
| Edit saved elements | Edit the display name, preserving element ID and locator. Proposed initial edit scope: name only; changing target/locator requires rediscovery and explicit review later. |
| Delete saved elements | Explicitly remove a saved element from that URL's collection with confirmation. Preserve other records. Rediscover to add it again. |

Keep the current 10-item pagers, page scoping, atomic persistence, rediscovery safeguards and no-AI path. Once flows reference elements, prevent deletion of referenced elements and identify the dependent flows; do not cascade-delete or silently break flows. This dependency rule is a proposed flow-design safeguard.

**Implementation.** Scan history retains the 30 most recent distinct saveable URLs whose requested page was observed, including pages with no saved elements. History is stored independently from saved elements. Selecting a history entry fills the address field. Saved element edits change only the name. Confirmed deletion keeps the page revision and invalidates its outstanding scan results so re-adding a control begins with a fresh scan.

### Increment 2a manual acceptance

1. Start the review server and the 23-control fixture using [the increment 2 setup](#12-increment-2-implementation-and-manual-acceptance). In a fresh acceptance workspace, scan `http://127.0.0.1:3201/`, select `button11` on page two, return to page one, and choose **Add all on current page**. Check that 11 rows are selected across all pages. Choose **Save selected elements** to retain them.
2. Scan `http://127.0.0.1:3201/other` and leave its controls unsaved. Stop the fixture and restart the review server. Both addresses should be available under **Previously scanned pages**. Choosing one fills **Page URL**. Use **Recall saved elements** to check the empty `/other` scope and the 11 saved records at `/`.
3. Edit the saved name of `button1`, recall the page again, and check the new name. Choose **Delete** on `button2`, cancel the confirmation, and check the list. Then confirm the deletion and check that only `button2` disappears. Start the fixture again and scan before re-adding it.
4. Scan `/` again and use **Add all on current page** on a page with both saved overlaps and eligible new rows. Confirm that overlapping rows stay unselected and the batch still needs explicit approval.

## 14. Increment 3 — manual single-page flow authoring

**Objective:** construct reusable ordered interactions from saved elements, without AI or browser execution.

### Agreed user direction

- Discovery has separate sub-items **Elements** and **Flows**.
- Select a page URL; select an existing saved flow for that URL or create a new named flow.
- Select a saved element for each step; show only its available interactions in an interaction dropdown.
- Add, edit and delete steps.
- Save and recall flows locally per URL. Flow name required.

### Proposed minimal editor

```text
Discovery
  Elements
  Flows

Page URL       [ http://127.0.0.1:3000/     v ]
Saved flow     [ Create new / Add task     v ]
Flow name      [ Add task                   ]

#  Element       Interaction      Value            Edit   Remove
1  Task entry    Enter text       Review report     ...    x
2  Add button    Click            —                 ...    x

[ Add step ]     [ Move up / down ]
[ Save flow ]    [ Delete flow ]
```

| Additional proposal | Why |
| --- | --- |
| Required value only when the selected interaction needs it (e.g. text, option or number) | A step must be complete without exposing technical locator fields. Use synthetic non-secret values; parameterisation later. |
| Move steps up/down, insert at an explicit position | Execution order is part of the flow, not incidental UI order. |
| Unique nonblank flow name per URL; stable flow and step IDs | Reliable recall and editing without duplicate names or identity changes. |
| Save changes, create new, delete existing; warn on unsaved changes when switching | Avoid accidentally overwriting another flow or losing edits. |
| Reference saved element IDs, not display names or duplicated locator strings | Element rename remains safe; resolve references within exact URL scope. |
| Prevent deleting an element used by a saved flow; show dependent flows | Avoid broken references. Do not silently substitute another element or cascade-delete. |
| At least one complete step; validate element/action compatibility and required data | Reject missing or invalid references and incompatible actions. Changing element clears incompatible action/value. |
| Label saved flows as not yet executed/validated | Authoring does not demonstrate the interaction worked. |

Use existing action contracts where compatible; only expose actions actually supported by the first future execution slice, or mark unsupported ones clearly. The exact action/value contract and eligible types remain to be agreed. Keep single-page scope; do not add navigation, assertions, authentication, AI, parameters, semantic retrieval, flow composition or test generation in this authoring increment.

### Acceptance

Create a named two-step flow from saved controls; edit/reorder/delete steps; reject incomplete/invalid steps; save, reload and recall unchanged order/values/IDs; create another flow on the same URL; isolate a second URL; rename a referenced element without breaking the flow; block deletion of referenced elements; delete a flow explicitly. No target-page visit or model request during authoring or recall.

Maintainer requested the handover after reviewing the editor proposal. Proceed with the agreed direction and the minimal implementation defaults below. Execute/validate flows and select one saved flow during ordinary test creation in separate subsequent increments.

### Deferred backlog — optional step verification

- Add a **Require verification** checkbox per flow step. When selected, the user can define the expected result of that interaction (e.g. after clicking Add task, verify that the new task appears).
- Unchecked: execute the interaction and apply normal action-success checks. Checked: also evaluate the explicit expected outcome; distinguish action failure from verification failure. Do not infer or silently change the expected outcome.
- Exact assertion targets, supported checks, UI and default checkbox state to be designed later. No implementation or new stored fields in the current authoring increment.

### Next-release backlog · Show saved element type in Flows

Show each saved element's name and type when choosing a target in **Discovery → Flows → Element**. For example, distinguish **Address · Text field** from **Address · Dropdown**.

Review a compact layout before implementation. Check long names and narrow editor widths so the name and type remain readable both while browsing the options and after selection. Reuse the saved type and preserve the existing element identity.

### Implementation defaults for this handover

Use the existing element store as the authoritative source of saved elements. Keep flow records locally in validated, versioned, atomically written JSON per canonical URL; server-side validate all element references and action/value combinations. Preserve existing data and identity on edits. Coordinate flow saves and referenced-element deletion within the single review-server process so neither can leave a dangling reference. No automatic cascading deletion. Name-only element edits preserve ID, locator and flow references. Prevent accidental replacement of another flow; reject stale writes.

For this first slice, support Click, Enter text, Clear text, Check and Uncheck for matching saved element types, where these map to existing deterministic action contracts. Require a literal nonempty synthetic text value for Enter text; use Clear text for emptying fields. No stored credential values. Other actions may remain visible in element discovery but must be clearly unavailable in the initial flow editor until their value contracts are agreed. This deliberately narrow action subset is an engineering default, not a claim the maintainer chose every supported action. Do not add a second runner. Do not execute or validate outcomes in this increment.

Stage 2a acceptance: current-page selection preserves other pages' selections and excludes ineligible rows; prior successful scanned URLs survive restart and selection performs no website scan; saved-name edits preserve IDs/locators; delete removes only the selected saved element after confirmation; invalid/stale writes preserve data. Stage 3 acceptance: see section above; also test missing/incompatible references, unsupported actions, stale writes, no empty flow, no credential entry, and deletion protection in both server operation orders. No AI calls or target navigation during authoring/recall.

### Increment 3 implementation

- **Elements** and **Flows** share a workspace. The flow page chooser can use local scan history or an entered URL. **Load saved flows** reads local records. A draft survives switching between Elements and Flows. The editor confirms replacement of unsaved edits when changing the loaded page or flow and warns before browser reload.
- **New Flow**, beside the **Saved flow** picker, starts an empty draft for the loaded page. Confirm before discarding unsaved edits. **Save flow** creates a separate record for the new draft and updates the same record when editing a selected saved flow. [Manual acceptance](../manual-testing/discovery-new-flow.md).
- Flow JSON under `generated/discovery-manual-flows` is versioned, written atomically and scoped to the exact canonical URL. A flow stores a stable ID, its name and ordered steps with stable step IDs, saved element IDs, actions and a literal value only for Enter text. Element names come from the current saved collection. A shared per-page lock coordinates saving flows with deleting elements in one review process. Stale revisions reject writes. Dependent flow names appear in the element deletion error.
- Click is available for saved buttons and links. Check and Uncheck are available for checkboxes. Enter text and Clear text require an editable textbox with positive scan evidence. Native password inputs and controls with credential or payment autocomplete tokens are ineligible. Older saved textboxes lack the required type evidence, so their names, IDs and locators are kept and their text actions are unavailable. To use one for text, confirm its target on the page, delete the unreferenced saved record, then scan and explicitly save it again. Use synthetic values because ordinary text controls accept arbitrary literals. The editor saves drafts awaiting execution and validation.

### Increment 3 manual acceptance

1. With Node 22 and Chromium already installed, run `npm run start:demo`. Open the review UI at `http://127.0.0.1:3100/`. Open `http://127.0.0.1:3201/flow` and check for the **Flow authoring fixture** heading.
2. In **Discovery → Elements**, scan `http://127.0.0.1:3201/flow`. Select and save `textbox1`, `button1` and `checkbox1`. Save the other controls as well to see unavailable options in the flow editor. Scan `http://127.0.0.1:3201/other` and save its button to check separate page scope.
3. In **Flows**, choose the `/flow` address under **Scanned pages for flows**, then choose **Load saved flows**. Name a flow **Add sample task**. Add a step for `textbox1` with **Enter text** and **Review report**, then a step for `button1` with **Click**. Check that only Enter text shows a value field. Try saving with the value blank and check the validation message. Verify that saved password, one-time-code, username and dropdown controls are unavailable for steps.
4. Switch to **Elements** and return to **Flows**. Check that the draft is still present. Save it, then insert a checkbox step above an existing step, move steps up or down, edit the synthetic value and remove the extra step. Try changing the **Saved flow** selection with edits pending and cancel the confirmation. Save the edited draft and create a second flow on the same URL. Load `/other`, check that its saved flow list is empty and create a draft using its own button.
5. Stop the fixture and restart the review server. Load `/flow`, select the first flow and verify its order and value. In **Elements**, rename the referenced textbox, then try to delete it. The saved flow's name should appear in the deletion error. In **Flows**, check the updated element name, then delete the flow with confirmation. Return to **Elements** and confirm that the referenced textbox can now be deleted.

## 15. Increment 4 — verify a saved flow with a test run

**Objective:** execute a manually authored single-page flow and show whether its interactions completed, without AI or ordinary test creation integration.

**Maintainer decision (30 November 2026):** add **Verify with test run** beside the existing **Save flow** button and show light results below the editor. Keep failure recovery manual.

```text
[ Save flow ]  [ Verify with test run ]

Latest test run: Failed
1 passed | 1 failed | 1 not executed | Duration
1. Enter text — Task entry          Passed
2. Click — Add task                Failed: target not found
3. Check — Completed               Not executed
```

### Minimal behaviour

- Run the saved flow for the currently loaded URL, in its saved order, using the existing deterministic Playwright runner. For the initial slice require a saved, unchanged draft; explain why verification is unavailable when there are unsaved edits or no selected flow. No implicit save or execution during authoring/recall. Disable repeat execution while running.
- Resolve the stored flow and its element references on the server, with current collection revisions or equivalent exact snapshot validation. Do not trust client-supplied selectors/actions. Validate all steps before browser launch. Map Click, Enter text, Clear text, Check and Uncheck to existing action contracts (Clear text is fill with an empty value). Preserve step IDs/order and display names in results. Initial page loading is setup, not an authored step.
- Reuse the existing runner rather than a second independent executor; make only the minimum reusable runner changes necessary. Use a fresh context and existing browser request/origin protections. Enforce the approved single-page URL scope (including redirects and page changes); stop on unexpected navigation instead of continuing on another page. No credential execution or sensitive controls. Recheck live target uniqueness, expected control type and action eligibility before interaction; fail safely on missing, ambiguous, changed, disabled or otherwise incompatible targets. The existing structural CSS locator is an observation and cannot prove semantic identity after DOM changes; do not claim it can or silently repair a target.
- Show overall status (running/passed/failed), total duration, passed/failed/not-executed counts, and ordered per-step action/element name, status and a short sanitized error for a failure. On setup failure report it separately and mark all authored steps not executed; do not invent a failed step. Stop at first failed step; mark remaining steps not executed. Return user to editor for manual corrections and rerun from the beginning. No retry/skip, automatic repair or alternative selection yet.
- Keep results transient and tied to the exact run snapshot. Clear or mark old results when editing or switching flow/page; do not misrepresent them as current. No new persistent verification flags, history system, ordinary saved test, execution-derived memory or AI call. Reuse temporary runner output as needed, keep it separate from ordinary test history, clean it up, and do not expose raw artifacts, values or sensitive diagnostics in this lightweight panel.

### Acceptance

| Scenario | Expected |
| --- | --- |
| Save and verify a two-step flow on controlled fixture | Ordered actions execute, actual fixture records expected input/click effect; two passed, none failed/skipped. |
| Fill, clear, check, uncheck and click | Actual fixture state independently confirms each supported action; no AI calls. |
| Second of three steps cannot locate or operate target | First passes, second fails with useful short reason, third never executes; no false success. |
| Missing/ambiguous/incompatible target, unexpected navigation or setup error | No unsafe fallback or action on wrong page; clear failure and truthful counts. |
| Unsaved flow, stale revision, invalid/missing saved reference | Run blocked without browser interaction; useful message. |
| Correct failure manually, save and rerun | Fresh full run uses updated saved definition; no silent mutation of original flow/element data. |
| Switch flows or edit after execution | Old results not presented as current. |
| Ordinary test creation and execution | Existing regression remains green; no ordinary saved tests or learning created by flow run. |

Use synthetic non-secret fixture data. Test fixture side effects independently; a successful action sequence is not proof of a business outcome. Per-step **Require verification**, assertions, persisted validation status, Run Tests integration, flow reuse in ordinary test creation, semantic matching, multi-page flows and authentication remain deferred. Stop after this increment for independent review and manual acceptance.

### Increment 4 implementation

The loopback verification API accepts only a saved flow ID, its page URL and the revisions of the flow and element collections. It resolves every stored step under the page lock before starting the browser. One verification runs at a time per review server. The deterministic runner handles the actual interactions with a fresh context. It returns an in-memory report to Discovery with static failure messages. Trace, screenshot and ordinary report output are disabled for this entry point.

The initial document request must load the exact saved URL successfully. Initial redirects, subsequent document requests and new windows are blocked. Same-document URL changes fail the run. Before each interaction, the runner requires a unique visible, enabled control of the saved type and pins that element for the action. It blocks text entry into password fields and refuses controls in forms with known credential or payment fields. Structural selectors describe a position and can still match a different control of the same type after a page changes. Use a controlled fixture and synthetic inputs.

### Increment 4 manual acceptance

1. Run `npm run start:demo` and open the review UI at `http://127.0.0.1:3100/`. In **Discovery → Elements**, scan `http://127.0.0.1:3201/flow` and save `textbox1`, `button1` and `checkbox1`. You can reuse those controls if you saved them during increment 3.
2. In **Flows**, load that page and create a draft with **Enter text** on `textbox1` using **Review report**, **Click** on `button1`, and **Check** on `checkbox1`. Before saving, check the explanation beside the disabled **Verify with test run** button. Save and verify. The inline results should show all three steps passed in order, with a duration. Edit the text and confirm the old results disappear and verification is disabled until you save.
3. Stop the demo command with **Ctrl+C** and restart it with `npm run start:demo -- --flow-missing`. Verify the same saved flow. Check for one passed step, one failed step with a target-not-found message, and one not executed step.
4. Edit step 2 to **Check** on `checkbox1` and step 3 to **Uncheck**. Add **Clear text** on `textbox1` if you want to try the fifth interaction. Save and verify again. The new run starts from step 1. Switch to a different flow or page and check that the old results disappear.
5. With the saved flow selected, stop the fixture and verify again. The setup error should be displayed separately, with every step marked not executed. Start the fixture again, reload the review UI, and confirm that previous results are absent from Discovery and Run Tests history.

## 16. Next expansion — design discussion

Maintainer confirms **Verify with test run** is working (30 November 2026) and wants to expand Discovery. This is confirmation of the observed functionality, not a report that every manual acceptance case passed.

Proposed sequence (agree each increment before implementation):

| Increment | Scope | Purpose |
| --- | --- | --- |
| 5 | Select one saved flow during ordinary test creation | Current bounded implementation. Complete deterministic Discovery-to-test POC; no AI. |
| 6 | Broader standard element/action coverage | Extend supported interactions in small independently tested batches, e.g. select option, select radio button, press key. |
| 7 | Assertion targets and optional outcome verification | Discover useful non-interactive targets separately; revisit deferred Require verification checkbox and explicit expected outcomes. |
| 8 | Interaction-revealed elements | Discover controls appearing after an approved interaction, initially within one page. Agree state identity and safe reuse first. |
| Later | Flow composition, parameters and semantic selection | Build on verified deterministic reuse; AI only where interpretation is genuinely needed. |

Preserve the existing element/flow IDs, exact URL scope, explicit approval, deterministic runner and separation between action completion and outcome verification. Structural locators can silently match a different same-type element on changed pages; continue to treat them as historical observations, not proof of identity. Strengthen identity and live validation as coverage expands. No authentication reactivation, autonomous exploration or broad implementation batch is approved by this discussion.

Proposed engineering principle: never require AI to repeat functionality already reliably established by the application. Measure the benefit later against matched memory-off/empty/populated scenarios.

### Increment 6a — native dropdowns, radios and number inputs

The maintainer approved this batch on 1 December 2026. Reuse the existing scan, element records, ordinary flow editor and saved-flow test lifecycle. Credential and sign-in work is paused. [Element and interaction checklist](discovery-interaction-checklist.md).

| Native control | Approved interaction | Authored value |
| --- | --- | --- |
| Single-select dropdown | Select option | Exact visible option label |
| Radio button | Select radio button | The saved radio itself |
| Number input | Enter number | A finite numeric literal |

Verify each action on the saved single page, then review, approve, save and run the same flow from **New Test → Use saved flow**. Test the actual state change. Missing, ambiguous, disabled or incompatible targets stop the run with a reason. Reject missing, duplicate or disabled dropdown labels and numbers failing the live control's limits. Later steps are skipped after a failure. Existing ordinary and credential-backed flows retain their current behaviour. Custom widgets, multi-selects, additional interactions and credential changes remain separate batches.

New scans distinguish qualifying native controls from custom variants and multi-select lists. Older saved elements keep their IDs and are checked against the live control. The existing runner’s ordinary select-by-value contract remains intact. Discovery uses an exact label and checks that it resolves uniquely to an enabled option. Number entry checks the input's native constraints before changing it. The normal UI exposes only ordinary flows and preserves existing credential-backed records and element dependencies.

#### Native form controls manual acceptance

1. Run `npm run start:demo`. In the review app, open **Discovery → Elements**. Scan `http://127.0.0.1:3201/controls` and save `dropdown1`, `radio2` (Bag), `number1`, and `button1` (Show order). Confirm the Discovery tabs are **Elements** and **Flows**.
2. Open **Flows** at the same URL. Add steps for `dropdown1` → **Select option** with `Express`, `radio2` → **Select radio button**, `number1` → **Enter number** with `3`, and `button1` → **Click**. Save and choose **Verify with test run**. Expect four passes.
3. In **New Test**, enter the same URL and a test name, choose **Use saved flow**, select the flow and generate a draft. Confirm it shows `Express` and `3`. Approve all steps and save. In **Run Tests**, run the approved test and check for a passing History entry.
4. Edit the source flow to use `Unavailable` for the first step. Save and verify. Expect one failed step with a disabled-option reason and three steps skipped. Re-run the previously approved copy and confirm it still passes. Check the number bounds by restoring `Express`, using `11`, saving, and verifying. Expect the number step to fail and the button step to be skipped.

### Prototype release proposal · Remaining scanned control types

The maintainer approved basic flow coverage for the remaining seven scanner categories before finishing the other Discovery release tasks, including the interaction limits and bundled sample attachment below.

| Control | Prototype interaction | Reviewed input |
| --- | --- | --- |
| Native slider | **Set slider value** | Exact number within the live range and step |
| Native date | **Set date** | Calendar date in `YYYY-MM-DD` format, within the live limits |
| Native time | **Set time** | Time in `HH:mm` format, within the live limits and step |
| Native colour | **Set colour** | Six-digit hexadecimal colour, such as `#336699` |
| Native disclosure | **Expand** or **Collapse** | Requested state of the saved `<details>` control |
| Checkbox marked as a switch | **Turn on** or **Turn off** | Requested state of the saved switch |
| File input on the bundled local fixture | **Attach demo file** | One fixed, synthetic file supplied by the app |

The first batch adds the four native value controls. The second adds disclosure and switch actions that leave a control alone when it already has the requested state. The third covers demo file attachment in a single-file input on the bundled loopback fixture. Additional date variants, custom controls and general file selection remain future scope.

Reuse **Discovery → Elements → Flows → Verify with test run** and the existing **New Test → Use saved flow** approval path. Use the current Element, Interaction and Value columns. Store the chosen action and reviewed value with the existing element identity. The demo attachment stores the action reference only. The runner supplies the fixed sample from memory and checks the fixture scope before attachment. The deterministic runner checks the live control and applicable native constraints before acting and reports unsupported or invalid cases at the failed step.

For each batch, observe the actual fixture effect through both verification and the approved saved test. Cover changed or missing targets, invalid input, and state already set where relevant. For the file demo, verify the exact attached name and contents in the fixture, and reject an attempt to use the action on another site or a multiple-file input. Keep existing IDs, approved test snapshots, page scope, credential safeguards and review requirements intact.

After control coverage, finish the tracked [Find text scope UX](#current-release-task--clarify-find-text-scope), [saved-element presentation](#backlog--make-previously-saved-elements-easier-to-find-and-reuse), and [DOM-change investigation](#backlog--investigate-saved-elements-after-dom-changes). Agree mockups for UI changes and use the investigation evidence to scope any locator correction. Credentials and sign-in remain paused.

### Find text as an independent flow step

The maintainer requested this correction after testing 7a. Use **Add step**, choose **Visible page text** in the Element column and **Find text** in Interaction. The check runs at that position against exact visible text on the current page. A match that was already present counts. The user can put it after any combination of actions that produces the result. The editor no longer adds checks from another row's buttons.

#### Find text in a results area

The maintainer tested the standalone check and approved region scope on 1 December 2026. With a blank **Find text** step after the actions, verify and search the captured text. Results list the nearest identifiable area for each occurrence of the same text. Choose **Use this area** to scope the step and edit its name in the Element column. Leave the expected text blank to inspect the scoped capture, or explicitly enter an expectation. A unique supported ID or an explicit accessible name within a supported region kind identifies the area at run time. Anonymous markup without such an ancestor stays visible as an observation. Existing page-wide checks keep their scope.

```text
Buy milk
  Tasks · List                  [Use this area]
  Notifications · Status      [Use this area]

Step 3  Task list  [Area name]   Find text  [Buy milk]
```

A missing or ambiguous saved area gets its own failure. The runner checks only inside the resolved area, including on a saved-flow test. The temporary captured state supplies suggestions. The saved step contains only the selected locator evidence, the editable area name and the explicitly reviewed expected text.

##### Current-release task · Clarify Find text scope

The maintainer confirmed the scoped workflow on 4 December and approved a clearer editor after seeing **Tasks** twice in the same row. The Find text row now labels **Search scope** and **Expected text**. Scope shows **Whole page**, **Visible headings** or **Saved area · <display name>**. Open **Area settings** to edit the **Area display name** and inspect its read-only locator. The blank-value instructions appear beside the expected text field.

Verification and captured text name the effective scope. **Use as expected text** fills the expected value in that scope. On a whole-page result, **Use this area** explicitly selects a source area. The existing deterministic runner limits a scoped capture to that area. The bundled fixture returns zero captured matches when only **Notifications** shows the text and the check targets **Tasks**. The original outside-area suggestion report still needs reproduction on the page where it occurred.

- [x] Increase the size and emphasis of **Search scope** and its selected value. The Find text row, verification status by step and captured-text panel use bold, 16 px scope text at default browser settings.
- [ ] Check **Whole page**, **Visible headings** and a renamed **Saved area** at normal zoom without opening **Area settings**. Follow [the visual acceptance steps](../manual-testing/discovery-results-area.md#e-check-scope-visibility-after-the-typography-update).

##### Backlog · Choose a Find text area before running the flow

Let the tester narrow the search location while editing a **Find text** step, before the first **Verify with test run**. For example, the tester could choose **Tasks** as the search area before running a flow that checks for `Buy milk`.

Review how to offer known page areas in **Search scope** and how to handle an area that appears only after an earlier flow step. The editor should show the chosen area before execution. Acceptance should prove matching text outside that area fails the check and an unavailable or ambiguous area gets a clear diagnostic.

##### Results area manual acceptance

Use the [step-by-step results-area checklist](../manual-testing/discovery-results-area.md) to select and rename **Tasks**, inspect its captured text, reopen a saved flow and check outcomes through flow verification and an approved test.

```text
Step   Element             Interaction   Value
1      Task field          Enter text    Review report
2      Add button          Click
3      Visible page text   Find text     Review report
```

Leave the value blank if it is unknown. Verification pauses at the first blank Find text step and opens the searchable capture. It reports an observation and skips later steps. The default list shows new text since page load. Search includes all captured visible text. Choosing a result fills this step's expected value for explicit save and verification. A flow with a blank Find text step requires an expectation before approval as a test. Captures remain temporary.

Existing new-occurrence assertions and signed tests retain their semantics. In an older flow, explicitly switch an existing **Verify new visible text (legacy)** interaction to **Find text** to use the new behavior. The correction adds no new triggering actions.

#### Find text manual acceptance

1. Restart `npm run start:demo`. In **Discovery → Flows**, open `http://127.0.0.1:3201/flow`. Use a saved Task textbox and Add task button to make steps for **Enter text** (`Review report`) and **Click**.
2. Add a third step. Select **Visible page text** and confirm the interaction shows **Find text**. Leave the value blank, save and verify. Expect **Observation ready**. Search for `Review report` and choose **Use as expected text**.
3. Save and verify again. All three steps should pass. Try an expectation such as `Missing report` to see the inline mismatch and searchable captured state. Search for `Mark complete` to see existing text, and use it as the expectation to confirm that present text can pass.
4. For an older flow, move the linked check to the desired position and choose **Find text** from its Interaction menu before saving. Generate and approve a test from the completed flow and check that it runs the same expectation. A blank Find text step should show the requirement to enter an expectation before generating a test.

#### Find text in a visible heading

The maintainer approved a **Visible heading** target for **Find text** on 1 December 2026. At the step's position, the runner checks for exact text in any visible native HTML heading (`h1` through `h6`) on the current page. Text across inline children belongs to the same heading. The check collapses whitespace and matches case. Headings already visible when the page opened are eligible. Standalone paragraphs, status messages and elements with only `role="heading"` are outside this target.

```text
Step   Element           Interaction   Value
1      Show details      Click
2      Visible heading   Find text     Task details
```

Leave the value blank to see the visible headings captured at that step. Search the temporary results and choose **Use as expected text** to fill the value for review and save. A mismatch also opens the capture below the editor. Use the existing **New Test → Use saved flow** approval process to retain the reviewed heading scope and expectation in a test.

##### Visible heading manual acceptance

1. Restart `npm run start:demo`. Open **Discovery → Elements** and scan [the heading fixture](http://127.0.0.1:3201/headings). Save the **Show details** and **Notify only** buttons.
2. In **Flows**, load the same URL and create a flow. Add **Show details → Click**, then add a step and choose **Visible heading** in the Element column. The interaction becomes **Find text**. Leave its value blank, save, then choose **Verify with test run**.
3. Expect **Observation ready** with **Task list** and **Task details**. Search for `Task details` and choose **Use as expected text**. Save and verify again. Both steps should pass.
4. Switch the click to **Notify only**, save and verify. The click should pass and the heading check should fail. The failure should show zero exact heading matches. Restore **Show details** and save.
5. In **New Test**, enter the same URL and a name, select **Use saved flow**, choose this flow and generate a draft. Confirm the review shows **Find text — Visible heading** with `Task details`. Approve all steps, save and run from **Run Tests**. Expect a passing heading check in History.

### Increment 7a — discover and verify new visible text

**Historical workflow.** The standalone Find text correction above replaces these editor controls. Existing compiled checks keep the original semantics below.

Approved on 1 December 2026. Keep the interaction and feedback in **Discovery → Flows**. Save an ordinary flow, then choose **Find new text** on a specific interaction when the expectation is unknown. Run from the beginning through that interaction and compare rendered text immediately before it with the captured state after it. Additional occurrences of existing exact text count as new occurrences. The default result list shows only changes. Typing in **Search captured text** searches the bounded captured state, including unchanged visible text, without reopening the page. Results distinguish new occurrences from existing ones. Hidden content and editable values are excluded. No credentials or authentication work is part of this increment.

```text
Flow steps                                           Manage
1  Task field       Enter text       Buy milk
2  Add button       Click                           Find new text · Add text check
3  Visible page text  Verify new visible text  Buy milk

Text after step 2
Search captured text [                       ]
Buy milk       1 new occurrence                     Use as expected text
```

The capture is temporary and replaced on the next run or draft change. Only a user-selected and explicitly saved expectation travels with the flow and its approved test. A text check belongs immediately after the saved action it checks. An exact case-sensitive match uses normalized whitespace and must increase the count after that action. A failed check reports the expected text, pre/post counts and the searchable post-action state in Flows. Earlier setup or action failures stop the run before observation. Saved test history contains a verdict and the reviewed expectation, with no captured text. This is a page-wide check. Toasts and other incidental changes are possible matches; region scope is a later increment. A truncated capture cannot establish a passing assertion.

Acceptance includes discovering without an expectation, searching the captured state, deliberately failing and correcting a check in Flows, and running an explicitly approved copy via **Use saved flow**. Reuse the restricted runner and signed flow snapshot. Preserve existing ordinary assertion and credential boundaries.

#### Historical new visible text manual acceptance

1. Restart `npm run start:demo`. In **Discovery → Elements**, scan `http://127.0.0.1:3201/flow` and save `textbox1` (Task) and `button1` (Add task). In **Flows**, load that URL and save a flow with **Enter text** `Review report` and **Click** on `button1`.
2. Choose **Find new text** on the click step. Expect `Review report` as new text. Search `Mark complete` and confirm it is marked already visible. Clear the search and choose **Use as expected text** on `Review report`. The new check is editable in the draft. Save it before running verification.
3. Set the expectation to `Mark complete`, save and verify. Expect the two interactions to pass and the check to fail. Look for the expected text and the unchanged count. Search for `Review report` in the captured result and choose it as the expected text. Save and reverify. Expect the check to pass without leaving Flows.
4. In **New Test → Use saved flow**, choose the flow and generate a draft. Review the exact expectation and approve all steps. Save and run the approved test. Review the pass in History. The saved results contain the reviewed expectation and verdict. The temporary page capture remains in Flows until it is replaced or cleared.

## 17. Increment 5 — use one saved flow in test creation

**Objective:** select one existing flow, review it as a new test, save it and execute it through the ordinary test lifecycle without calling AI or rediscovering its steps.

```text
New Test
Application URL   [ http://127.0.0.1:3201/flow ]
Test name         [ Add sample task test         ]
Generate with     [ Use saved flow              v ]
Saved flow        [ Add sample task              v ]
[ Generate draft ]
        ↓
Test Draft: ordered saved interactions / source flow / review and approval
        ↓
Save test → Run Tests → Results / History
```

### Scope

- Add **Use saved flow** as a separate deterministic generation method; preserve the existing Groq and prewritten modes. Load saved flow choices for the exact canonical Application URL using local storage. No target visit or provider call during selection/draft construction. A test name and a selected flow are required; do not require an AI description in this mode. Do not silently change the URL or ignore authored requirements. Explicitly explain that instructions and AI interpretation are not used by this mode; prevent accidental reuse of unrelated prior instructions. Empty/stale/invalid selection yields a useful error, not fallback to AI.
- Reuse the existing server-side saved flow resolver and flow-to-runner mapping (including current element/flow revision checks) rather than accepting arbitrary client-supplied targets. Preserve order, values, source flow identity, saved element references and exact URL. Show the resolved actions and source flow clearly in Test Draft; require explicit review/approval before save/run. Do not regenerate known steps. No new flow editor, semantic matching, multiple flows, parameters or AI-assisted edits in this increment.
- Initial implementation default: a test captures a fixed server-resolved snapshot of the selected flow and relevant saved targets, rather than following later flow edits automatically. Source flow name/ID and revisions provide provenance; subsequent edits or removal of the source do not silently rewrite an approved test. Validate the snapshot before saving/running, preserve the source URL, and display clearly that it is a copy of that revision. Keep the first flow-derived draft read-only apart from ordinary test naming/organisation; to change its actions, edit the flow and create a fresh draft. Do not broaden general test editing/export/repair/suite support merely to accommodate this POC; unsupported paths must reject safely and explain limitations.
- Important existing constraint: ordinary testDefinitionSchema requires at least one assertion; discoveryRunDefinitionSchema permits the narrow action-only flow contract. Do not weaken ordinary validation or fabricate assertions. Introduce a tightly validated, explicitly labelled interaction-only flow-derived test path through the ordinary review, approved storage, run/results and history UI. Preserve the normal assertion requirement for all ordinary generated tests. Treat a pass as successful interaction execution only, not a verified business outcome. Use the smallest compatible data/dispatch design; server must establish provenance, enforce it on persistence and reload, and reject tampered or inconsistent snapshots. Do not create an unvalidated client flag that bypasses normal gates.
- Reuse the restricted Discovery runner path and its exact-page, live control eligibility, unique target, sensitive-control and navigation safeguards. Preserve sanitized results and no sensitive artifacts; ordinary history may retain safe summary/step results for the explicitly saved test, unlike transient Discovery verification. No automatic memory learning from this run. Do not execute on generation, approval or recall alone. Keep other normal workflows unchanged. No silent repair, retries, automatic selector substitution or claims that structural CSS proves semantic identity.

### Acceptance

| Scenario | Expected |
| --- | --- |
| Select Use saved flow on a URL with two flows | Only that URL's saved flows listed; choose one; no browser visit/model call. |
| Generate and review a named test from selected flow | Exact ordered actions and values from the selected saved revision; explicit interaction-only label; no unrelated fixture steps or fabricated assertion. |
| Approve, save, reload and execute from Run Tests | Existing test organisation and history expose the saved test; the controlled fixture independently confirms the expected ordered interactions; truthful result counts; no AI. |
| Target missing or changed, navigation attempted, setup fails | Same safeguards as Discovery verification; stop at first failure and accurately show remaining steps not executed. |
| Stale source selection or invalid input | Reject before saving or browser launch; no fallback or altered flow. |
| Edit/delete source flow after saving test | Approved test snapshot unchanged; no silent source updates. |
| Recall/run after server restart | Approved snapshot remains usable, with exact scope and validation. |
| Attempt tampered provenance or assertion-free ordinary test | Reject; ordinary assertion rules remain intact. |
| Ordinary Groq/prewritten draft and runner regression | Existing behaviour unchanged, deterministic mock tests only. |

**Stop point:** complete one deterministic Discovery → selected flow → reviewed saved test → ordinary run/results/history lifecycle and provide manual acceptance instructions. A narrow interaction-only test path and snapshot semantics are engineering defaults for this increment; document material tradeoffs and any necessary deviation. No broader Discovery expansion until this is accepted.

### Increment 5 implementation

- **Use saved flow** loads choices locally for the exact Application URL. It preserves instructions entered for the other methods and builds the draft using the selected flow alone. The draft displays the source name and collection revisions, page setup, ordered interactions and literal values. The step content is read-only. The test name and per-step approvals are editable before saving.
- Draft preparation and approval use the verification resolver and check both collection revisions. A temporary server-issued draft ID binds the displayed steps to approval. Approval requires every displayed step ID, including setup, and revalidates the snapshot. Pending drafts stay in memory for up to 30 minutes and expire on server restart.
- An approved test is stored in the ordinary website catalog as a versioned, signed envelope containing the resolved snapshot and the saved test ID. Its workspace integrity key is generated locally on first approval. Preserve `generated/.saved-flow-test.key` with the website catalog when moving or backing up the workspace so approved copies can be validated. Changing or deleting the source flow leaves previously approved copies intact.
- Use **Run selected test** to execute a saved copy at its exact page URL. The restricted deterministic runner checks the live control and navigation boundaries. Results and ordinary History store setup or sanitized step outcomes without screenshots, traces, typed values or learning candidates. The optional setup failure is reported separately from authored step counts. Editing steps, saving an unfinished working draft, export, CLI execution, repair and batch execution are outside the saved-flow path. Ordinary test validation still requires an assertion.

### Increment 5 manual acceptance

1. Run `npm run start:demo` and open the review UI at `http://127.0.0.1:3100/`. In **Discovery → Elements**, scan `http://127.0.0.1:3201/flow`, then save or reuse `textbox1`, `button1` and `checkbox1`.
2. In **Discovery → Flows**, save **Add sample task** with **Enter text** on `textbox1` using **Review report**, **Click** on `button1` and **Check** on `checkbox1`. Save another flow for the same page. A flow saved under `/other` should appear only at that address.
3. In **New Test**, enter the `/flow` Application URL and a unique test name. Select **Use saved flow**, choose **Add sample task**, and select **Generate draft**. Check the source name and revisions, exact value, setup and three interactions. Confirm the Save Test button becomes available only after explicit approval. Save and check that no run has started.
4. In **Run Tests**, select the saved test and choose **Run selected test**. Expect three passed interactions and a matching record in **Test Execution History**. Edit or remove the source flow, restart the review server, and view the approved test again. Its source revision and steps should be unchanged. Run the saved copy again.
5. Restart the demo command with `npm run start:demo -- --flow-missing`, then run the same saved copy. Expect one passed, one failed and one not executed. Stop the demo command and run `npm start` to bring up just the review UI. Run the test again and check that setup fails separately and all three interactions are marked not executed.

### Correction — historical state versus supported interactions

A saved scan records one observation, not permanent action eligibility. Allow supported controls to be selected in authored flows even if they were disabled or read-only when scanned; label that state and require the control to be usable at the moment its step runs. Positive non-sensitive text-entry evidence remains mandatory. Unsupported types still cannot be selected. Do not bypass the restricted runner's live guards. This supports simple same-page enabling interactions without implementing automatic dynamic discovery. See DISC-R01 in the engineering review record. The actual maintainer page has not been reproduced; regression and CI validation are pending.

## 18. Credential-backed manual flows — approved 1 December 2026

**Historical.** The maintainer paused this work when approving increment 6a. Normal startup hides the credential tab, account binding, sign-in controls and credential-backed flows. Saved records and the isolated regression suite remain available for later work.

**Objective:** allow legitimate username/password interactions in the current Discovery → Elements → Flows → Verify workflow without exposing credential values or requiring users to type variable names. The maintainer approved the account dropdown design and requested a handover. Deliver a usable, bounded first increment before further UX refinements.

### Scope and user workflow

1. Add **Credentials** alongside Elements and Flows in the default Discovery workspace. Paste any HTTP(S) page URL and choose an environment. Account storage uses the URL's exact canonical origin and ignores the path, query and fragment. Account operations work before any page visit or discovery scan. Create, name, replace or remove a named test account containing a username/password pair. Use aliases and configured status for recall. Manual explicit entry only, with no readback of stored values or harvesting from pages, browser autofill or existing sessions.
2. Discovery must distinguish element capability from sensitivity. Preserve observed type/locator and stable saved ID. Suggest Standard text, Username or Password using native type and autocomplete evidence; let the user explicitly classify ordinary username text inputs or correct suggestions. Never downgrade a native password or positively detected sensitive field to ordinary literal entry. Other sensitive controls (OTP/payment/unsupported custom controls) remain blocked in this increment. For existing records missing evidence, require an explicit reviewed refresh or rediscovery; do not assume they are safe or silently rebind positional selectors.
3. In Flows, infer application origin from the existing exact-page URL. Use an explicit environment selection when ambiguous and filter the **Default account** dropdown to configured accounts for that application/environment. Display friendly account aliases, not usernames/passwords. Allow no account for ordinary flows, and an Add account route that returns to the draft without losing it. For credential fields, choose Enter username / Enter password (or equivalent clearly labelled source binding); the two steps inherit the flow's selected account. Do not require typing a variable reference. Show source alias and field only. Require a valid account and matching field for credential entry; no plaintext fallback, no implicit account substitution. Preserve standard literal text and existing actions for ordinary fields.
4. Verify saved flows using the existing deterministic runner or a narrowly integrated existing authentication executor where necessary; avoid duplicated credential systems. Resolve credentials server-side at execution only, using stable account ID, exact origin/environment and pinned version. Recheck scope, live target compatibility/identity, field purpose and destination before filling or submitting; fail closed on uncertain targets, missing keys/records, changes or unexpected destinations. Support explicit credential submission and a bounded same-origin post-login navigation only with a reviewed destination and explicit outcome criterion; do not mark a login authenticated based on clicking or reaching a URL alone. No general multi-page discovery or automatic retention in this increment. If safe submission cannot fit the existing contracts, deliver secure field entry as an explicit checkpoint and keep login submission blocked pending review.
5. Provide compact sanitized step results; distinguish action completion from authenticated outcome. Preserve existing ordinary flows and approved saved-test snapshots. Credential-bearing flow reuse through New Test / Run Tests remains blocked with an actionable explanation until that path is separately designed and secured; no export or ordinary literal conversion.

### Data and security

- Reuse `src/discovery-credential-vault.ts`, `src/discovery-credentials.ts`, existing account/workspace contracts and authentication policy/runner code where appropriate. Inspect the paused implementation before integration; do not globally enable paused routes or create a second vault. Existing encrypted records and metadata must survive unchanged. Human-readable reference convention: application.environment.account.field (e.g. saucedemo.qa.standard.password); internal lookup uses structured immutable IDs and canonical origin/environment, not string parsing or names. Flow data contains account reference and field enum only; validate all combinations server-side. Version/migrate existing schemas explicitly and preserve old ordinary flows.
- For local development, manual Discovery runs without a key. Account aliases and flow bindings remain on disk. Username and password values stay in the review server process until restart. Re-enter them on the same account to use a saved flow after restart. The session store can hold temporary credentials for an existing encrypted account while leaving its encrypted record intact. Removing an account with an encrypted record still requires its original key. No plaintext files, generated fallback keys or HTTP secret readback.
- Existing encrypted accounts remain usable when the externally supplied `DISCOVERY_VAULT_KEY` (32-byte base64) is provided. The AES-256-GCM vault and the paused authentication workspace retain their key requirements. Keep the key separate from encrypted data and out of tracked files and logs. Review persistent credential storage requirements before release.
- Credential version pinned at run start; replace/delete must invalidate affected verification and never silently swap an account during execution. Define dependency handling: block account deletion while flows reference it, show dependent flow names, or require explicit reference removal first; never cascade-delete. Coordinate metadata, vault and page writes to prevent dangling references or races. Renames preserve IDs.
- No secret values in AI requests, persisted flows/tests/memory, DOM capture, stdout/stderr, errors, URLs, exports, telemetry, screenshots, video, traces or history. Suppress evidence for credential runs unless demonstrably safe. Check form action/method, actual submission/navigation and network policy including cross-origin requests and redirects; prevent known secret-bearing requests outside approved origin and URL leakage, and document residual limits with untrusted page JavaScript. Only authorised synthetic test accounts/environments in development. Do not promise protection from arbitrary hostile page code. Security gates are required before credential execution, not deferred UX polish.

### Delivery and acceptance

| Checkpoint | Deliverable and required evidence |
| --- | --- |
| A | Credential management in default workspace: two named accounts, environment/origin isolation, create/rename/replace/delete, aliases recalled after restart, session credentials requested again after restart, no secret readback, and encrypted records still protected when the key is omitted or wrong. |
| B | Classification and dropdown binding: native password and explicit username support, other sensitive cases blocked; two account profiles shown only in matching scope; add-account path retains draft; save/recall references only; old records and ordinary flows survive. |
| C | Deterministic credential execution: synthetic fixture independently observes correct username/password for each selected account; correct origin and pinned version; wrong field/target, stale or missing credentials, concurrent changes, cross-origin navigation/submission, and unsafe requests fail closed. No provider calls. |
| D | Explicit login outcome: controlled same-origin login fixture with approved destination and separate assertion; valid account succeeds, invalid/locked account fails outcome, no automatic memory retention. Stop before broad navigation or ordinary test integration. |
| E | Security and regression review: search responses, persisted files (excluding encrypted payloads), logs, reports, traces and artifacts for synthetic canaries; verify no plaintext or secret readback. Run typecheck/build/unit, targeted browser tests, sanity and full deterministic regression before acceptance; record actual evidence, manual checklist and residual risks. |

Use synthetic credentials in automated tests and fixtures. Include failure cases for native password mislabeled standard, wrong origin/environment, tampered references, deleted/rotated accounts, blank/missing key and existing unsupported OTP/payment fields. Preserve original negative fixture controls, deletion protection and expanded fixture mode. Verify real website only with explicit maintainer approval and synthetic account data. Keep #159 separate. #160 is authorised only for this narrow credential-backed manual-flow increment; broader paused authentication work, trusted retention and discovery remain paused. No live Groq calls, main merge or release.

**Deferred:** runtime account selection, step-level overrides, multi-account batch execution, generic variables, plaintext/synthetic literal exceptions for credential fields, OTP/MFA/SSO, automated credential capture, multi-page discovery, trusted auth-memory retention, API testing and credential-bearing ordinary test reuse. The maintainer wants to tighten UX after functionality exists; essential security checks remain mandatory. Record any material deviation for review.

### Implementation checkpoints

- **Credentials** reuses the existing account workspace. The scope is the exact origin and environment UUID. Without a vault key, the review server holds credentials in a scoped, versioned session store. Aliases and configured status are shown in the editor. The username/password inputs clear after submission and when leaving the editor. An existing account without session credentials can be configured with **Set credentials**. Account deletion is blocked while any flow references it. With a configured vault key, the same workspace can use the existing encrypted vault.
- The scanner records sensitivity separately from ordinary action capability and hashes the native form field identity and form destination in the browser. Older saved identities can gain evidence only through **Review input evidence** on a fresh matching scan. A user can classify an eligible native text input as Username. Native password, OTP and payment evidence cannot be turned into a literal. Credential-field binding requires a named native form input with unique ownership and fingerprint evidence. Ordinary flows retain their previous contracts.
- Credential-backed flows store an account/environment ID pair and field enums in the version 2 manual-flow collection. One flow can verify field entry only, or enter username and password followed by a native submit and reviewed outcome. Credential-backed runs use only those credential interactions. Mixed ordinary actions, custom submit widgets, scripted request forms, and multi-step login remain outside this initial runner.
- Execution holds the account and page locks while the exact credential version is resolved and used. The browser uses a fresh context and an origin-bound transport. Credential runs require HTTPS, with HTTP accepted on loopback for synthetic fixtures. Field entry permits no outbound requests. Sign-in permits one verified URL-encoded native POST, an exact same-origin 303 destination, and a fresh revisit that must show the reviewed heading or status. A separate guest visit must lack that outcome. Unexpected requests, URL changes, redirects and unsafe field changes fail closed.
- Credential runs produce transient sanitized results. They create no retained learning, ordinary test history, screenshots, traces or video. Rotation changes future runs, and the UI clears transient results when leaving the flow for Credentials. The browser and page can see values while filling. Use trusted test applications and restrict network access independently for untrusted sites. On Windows, the vault directory inherits the user's filesystem ACLs. Keep it private and back up the externally supplied key separately. This is not Windows Credential Manager integration.

### Credential-backed manual acceptance

1. In Git Bash, run `npm run start:demo` to start the review app and the login fixture. To check account creation with the fixture offline, start with `npm start` and switch to `npm run start:demo` when ready to scan. For this checklist, leave `DISCOVERY_VAULT_KEY` unset. If it was previously exported in your shell, run `unset DISCOVERY_VAULT_KEY` before starting the app.

2. Open the review UI at `http://127.0.0.1:3100/`. Under **Discovery → Credentials**, paste `http://127.0.0.1:3200/login` into **Website URL**, leave **Default QA** filled in, and choose **Load accounts**. The status shows `http://127.0.0.1:3200` as the account scope. Add **Standard profile** using the fixture's `standard@example.test` and `fixture-standard-password`. Add **Admin profile** using `admin@example.test` and `fixture-admin-password`. Check that selecting a saved profile leaves both entry fields empty. You can create both accounts before starting the fixture.
3. Under **Elements**, scan `http://127.0.0.1:3200/login` and save the email field, password field and Sign in button. Select **Classify as Username** on the email field. If you saved it before this increment, scan again and review the matching input evidence first. If you switched from `npm start`, re-enter the fixture credentials on the saved accounts before verifying.
4. In **Flows**, load the same login URL, name the flow, and select **Standard profile** as the default account. Add **Enter username** and **Enter password** steps. Save and choose **Verify with test run**. The result should describe field entry without sign-in verification.
5. Enable **Verify sign-in outcome**, enter `/login` as the approved POST path and `/dashboard` as the outcome path, and use **Heading** with exact name **Member**. Add **Submit sign-in form** after the two entry steps, save and verify. The status should say the sign-in outcome was verified independently. Select **Admin profile** and use **Administrator** for the heading to exercise the second account.
6. Replace the selected account's password with an intentionally invalid synthetic value and rerun. The outcome must fail. Try deleting an account still bound to the flow and check that the dependent flow is named. Restart the review server and check that the account and flow are still there. In **Credentials**, select the same account, enter its fixture username and password and choose **Set credentials**. Verify the saved flow again. In **New Test**, choose **Use saved flow** at the same URL and check the message directing credential-backed flows to Discovery.

