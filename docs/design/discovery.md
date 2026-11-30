# Feature design — Discovery

**Status:** In design · Objective and element-first direction agreed  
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

## 3. User workflow

*To be agreed.*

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

*To be agreed.*

## 9. Decisions and open questions

| ID | Decision | Rationale | Status |
| --- | --- | --- | --- |
| DISC-D01 | Discovery's objective is application understanding and reusable user flows for test generation. | Focus on the intended outcome before choosing implementation mechanisms. | Agreed |
| DISC-D02 | Establish element discovery before flow creation. | Reduce variables and validate the foundation independently. | Agreed |
| DISC-D03 | Users should identify the required element and interaction without needing HTML or locator expertise. | Application knowledge, not automation expertise, should be sufficient. | Agreed direction |
| DISC-Q01 | How should users select elements and interactions? | Compare visual selection, search and natural language; agree the minimal first slice. | Open |

Next discussion: agree the minimal element discovery and selection workflow before designing flows. No specific UI, schema, AI mechanism or implementation is approved by this entry.
