# Feature design — Discovery

**Status:** Increment 1 scoped · ready for bounded implementation  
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
| 2 | Approve and save discovered elements | Proposed next checkpoint; agree identity and persistence before implementation. |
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
| DISC-Q02 | Exact element approval and persistence contract. | Keep the next checkpoint small and avoid premature schema design. | Open |

Next: implement only increment 1 using a minimal page URL, Scan page button and result list with editable sequential names, types and potential actions. Keep locator candidates attached to scan-local identities; no durable approval or persistence in this increment. Use a controlled fixture, automated tests and manual acceptance instructions. Stop for review before increment 2.
