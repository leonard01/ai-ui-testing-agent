# Feature design — Discovery

**Status:** In design · Objective agreed  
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

*To be agreed.*

## 3. User workflow

*To be agreed.*

## 4. Responsibilities

*To be agreed.*

## 5. Validation and failure handling

*To be agreed.*

## 6. Data and interfaces

*To be agreed.*

## 7. UI and interaction design

*To be agreed.*

## 8. Incremental delivery and acceptance

*To be agreed.*

## 9. Decisions and open questions

| ID | Decision | Rationale | Status |
| --- | --- | --- | --- |
| DISC-D01 | Discovery's objective is application understanding and reusable user flows for test generation. | Focus on the intended outcome before choosing implementation mechanisms. | Agreed |

Next discussion: what information Discovery needs to acquire. No further architecture, UI, schema or implementation decision is approved by this document yet.
