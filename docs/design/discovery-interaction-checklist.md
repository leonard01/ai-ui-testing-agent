# Discovery element and interaction checklist

Track each control and interaction separately. The rows below distinguish existing ordinary-flow support, the approved native form batch, and candidates for later approval. Add site-specific widgets as they are encountered. Mark coverage complete only for the listed variant and execution paths, and link the evidence.

Batch 6a passed local Chromium coverage and full deterministic CI. Manual acceptance and independent review are pending. [Manual steps](discovery.md#native-form-controls-manual-acceptance) · [GitHub CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46626853915).

The maintainer subsequently tested the three native controls. Batch 7a passed automated text observation, correction and saved-test coverage. Maintainer feedback led to the standalone Find text correction. [Current manual steps](discovery.md#find-text-manual-acceptance) · [7a GitHub CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46641994514).

The standalone correction passed full deterministic CI. [Find text CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46646958848).

The maintainer accepted the standalone workflow. Results-area scoping passed full deterministic CI, including matching results and a toast-only failure through both flow execution paths. [Results area manual steps](discovery.md#results-area-manual-acceptance) · [Results area CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46655539985).

Native heading checks passed full deterministic CI. The Chromium case covers headings rendered during the flow, blank observation, exact matching, non-heading text and approval and execution of a saved test. The maintainer accepted this increment on 2 December 2026. Independent review remains pending. [Heading manual steps](discovery.md#visible-heading-manual-acceptance) · [Heading CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46662685258).

**Comprehensive E2E coverage:** [#171](https://github.com/leonard01/testlattice/issues/171) requires a measured lifecycle matrix for these pairs and assertion variants across bundled fixtures, including short and longer flows. See [regression design](deterministic-lifecycle-regression.md). Existing isolated fixture tests alone do not count as full user-journey evidence.

## Completion checks for every approved pair

- [ ] Discover the supported variant, save it with a stable ID and recall it without scanning again.
- [ ] Author and save the interaction with its exact reviewed input. Make unsupported variants and required values clear.
- [ ] Verify the saved flow and independently observe the expected application effect.
- [ ] Generate a draft through **New Test → Use saved flow**, review the actual parameter, approve, save and run it. Confirm the same application effect and check History.
- [ ] Check missing, changed, ambiguous, disabled and incompatible controls where applicable. Verify a failed step reports why and skips the rest.
- [ ] Check variant-specific boundaries, older saved records, deterministic execution and the existing navigation and sensitive-control guards.
- [ ] Run automated regressions, record the CI result and provide manual acceptance steps.

## Current Discovery categories

| Category | Existing or approved | Later candidates to evaluate |
| --- | --- | --- |
| Button | Existing: Click in the saved page | Distinguish submit and reset; toggle buttons; keyboard activation; navigation or dialogs as separately scoped capabilities |
| Link | Existing: Click within exact saved-page boundary only. Navigation to a different path/subpage fails even on the same origin. | Reviewed same-origin path transitions ([#170 D](https://github.com/leonard01/testlattice/issues/170)); new tabs/downloads and keyboard activation separately scoped |
| Textbox | Existing: Enter text, Clear text on eligible ordinary inputs | Cover text, search, email, telephone, URL, textarea and contenteditable variants; type incrementally, press keys, commit, clear, autocomplete and validation cases |
| Checkbox | Existing: Check, Uncheck | Tri-state and custom variants; keyboard activation |
| Radio | Approved 6a: select one native radio | Group keyboard navigation; custom radio groups; required group behaviour |
| Dropdown | Approved 6a: choose one exact option label on a native single-select dropdown | Select by value, single-select list sizes, multi-select, add/remove selections, custom listbox, editable combobox and suggestions |
| Number | Approved 6a: enter a number in a native input | Clear, step up/down, optional blank, localized display, custom spinbutton |
| Slider | Prototype: set an exact native range value | Keyboard adjustment; multi-thumb controls |
| Date | Prototype: set a native calendar date | Month, week, local date-time, clear and custom pickers |
| Time | Prototype: set hours and minutes on a native time input | Clear, seconds and custom pickers |
| Colour | Prototype: set a six-digit hex value on a native colour input | Native variants and custom pickers |
| Disclosure | Prototype: set a native `<details>` control open or closed | Custom disclosures and explicit state assertions |
| Switch | Prototype: set a native checkbox with a switch role on or off | Other switch controls, keyboard operations and explicit state assertions |
| File | Prototype: attach one bundled sample on the local demo fixture | User-selected files, replace, clear, multiple files and directories |
| Native heading | Approved: Find exact visible text in a native `h1` to `h6` at a flow step. Blank values open temporary observation. [Manual steps](discovery.md#visible-heading-manual-acceptance). | Specific heading level, identity or area, custom headings |

Native controls and compound form elements are catalogued in the HTML standard. [Input states](https://html.spec.whatwg.org/multipage/input.html) · [Form elements](https://html.spec.whatwg.org/multipage/form-elements.html)

## Later coverage candidates

**Prioritised for v0.3.2 (same-page) and v0.3.3 (terminal navigation):** [#170 — dynamic elements and discovery within flows](https://github.com/leonard01/ai-ui-testing-agent/issues/170). Start with state labels and same-page selected-step scan; broader contexts remain separate.

- [ ] Selection and navigation widgets. Combobox and listbox, tabs, menus and menu buttons, accordion, tree and treegrid, interactive grid, breadcrumbs, pagination, carousel, and toolbar.
- [ ] Overlays and dialogs. Open, close, accept, dismiss, move focus into the dialog, and return focus. Treat browser prompts, popovers and tooltips as distinct cases.
- [ ] Rich interactions. Focus and blur, keyboard shortcuts, pointer hover, context menu, double-click, scroll, drag and drop, resize, and touch or gesture variants where required.
- [ ] Editing and media. Rich-text editor and formatting commands, canvas controls, audio/video play, pause, seek and volume, and custom component controls.
- [ ] Dynamic states and contexts. Controls revealed later, repeated rows and virtualized lists, overlays, frames, shadow DOM, browser tabs and popups, downloads, and navigation beyond the saved page.
- [ ] Additional assertion targets. Consider status assertions, tables, progress, meters and control state. Existing Find text targets are the visible page, a selected region and native headings. [Results area manual acceptance](discovery.md#results-area-manual-acceptance).
- [ ] [Check whether a saved element is visible](discovery.md#backlog--check-whether-a-saved-element-is-visible). Offer **Is visible** and **Is not visible** for live flow checks.
- [ ] [Choose a Find text area before running the flow](discovery.md#backlog--choose-a-find-text-area-before-running-the-flow). Let the tester narrow **Search scope** during authoring.
- [ ] Credential and sign-in workflows last. Define separate requirements for sensitive inputs, approved account binding, login and logout, independent outcome checks, MFA and SSO.

Use the accessibility patterns as a catalogue for custom widget roles, states and keyboard behaviour. [W3C ARIA Authoring Practices patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)
