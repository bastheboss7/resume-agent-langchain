# Sprint 3 UI Design Document (Review Draft)

**Version:** 1.0
**Status:** Review
**Scope:** Internal QA/Review UI only (Sprint 3 close)

---

## 1. Objective
Deliver a simple internal UI to execute and review high-value business validation scenarios for Sprint 3 without over-engineering.

---

## 2. Scope Boundary (Strict)
- Single page only: **Live Test Console**.
- No additional pages, filters, analytics dashboards, exports, or workflow orchestration.
- UI is for manual smoke validation and review evidence capture.

---

## 3. Primary Users
- QA reviewer
- Product owner/release approver
- Demo reviewer

---

## 4. UI Information Architecture
Single screen sections:
1. **Scenario Selector**
   - Top-fit shortlist
   - Skill synonym recall
   - Fallback resilience
2. **Input Panel**
   - Query input(s) based on selected scenario
   - Optional topK selector
3. **Result Panel**
   - Ranked candidate cards
   - Scenario verdict (Pass/Fail/Needs Review)
4. **Resilience Panel**
   - Degradation badge (`degraded`)
   - Fallback details (`fallbacks`, `componentStatus`)
5. **Evidence Panel**
   - Screenshot checklist
   - Reviewer notes
   - Test run timestamp

### Figure UI-1: Single Page Layout
![Figure UI-1 Live Test Console Layout](images/ui-live-test-console-layout.svg)

### Figure UI-2: Top-Fit Shortlist Review View
![Figure UI-2 Top-fit shortlist reference](images/ui-scenario-top-fit-shortlist.svg)

### Figure UI-3: Skill Synonym Recall Comparison View
![Figure UI-3 Skill synonym recall reference](images/ui-scenario-skill-synonym-recall.svg)

### Figure UI-4: Fallback Resilience Degraded-State View
![Figure UI-4 Fallback resilience reference](images/ui-scenario-fallback-resilience.svg)

---

## 5. UX Behavior Rules
- Scenario-driven workflow only; users start by selecting a business scenario.
- UI must display clear pass/fail criteria per scenario.
- If fallback metadata exists, it must be visibly shown and not hidden.
- All scenario runs must support reviewer notes and evidence capture.

---

## 6. Non-Functional UX Requirements
- Minimal latency perception (visible loading state for every run).
- Readability first: clear labels, no dense debug text by default.
- Deterministic visual structure for repeatable QA review.

---

## 7. Acceptance Criteria (UI)
- Reviewer can run all 3 Sprint 3 business scenarios from one page.
- Reviewer can inspect ranking outcome and fallback indicators.
- Reviewer can record evidence artifacts for release sign-off.
- UI supports a clear, repeatable manual smoke flow.
- Manual smoke steps and figure-linked validation are defined in `PROJECT_CHARTER.md` (Sprint 3, Section 9-E).

---

## 8. Out of Scope
- End-user production candidate search portal.
- Admin/auth/RBAC workflows.
- Historical analytics and trend views.
- Multi-step wizard or multi-page navigation.
