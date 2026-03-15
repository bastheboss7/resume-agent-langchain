# Enterprise Vibe Code Development Strategy

**Version:** 1.4.1  
**Status:** Baseline Standard  
**Target:** Lead QA & Engineering Teams  

---

## 📝 Abstract: High-Impact Strategy Highlights
This strategy defines a **Dual-AI Verification Model** designed to eliminate the risks of AI-assisted development. By using Gemini as a Lead Architect Auditor and GitHub Copilot as an Execution Engine, we achieve a **62.5% efficiency gain** while maintaining strict **TMMi Level 5** standards.

### Key Innovations:
* **Dual-AI Governance:** Every task is "primed" in Gemini with 13+ years of QA Governance before being executed in Copilot.
* **Prompt Customization Loop:** No AI-generated prompt is used blindly; a mandatory manual review is performed to align prompts with the Design Document.
* **Business-Language Verification:** Technical Unit Tests are automatically translated into business-value reports for non-technical stakeholders.
* **Deterministic Resilience:** A focus on Graceful Degradation, ensuring the system remains functional even during AI provider outages.

---

## 🏗️ 1. The "Governance-First" Workflow
We follow a strict **Document-Before-Code** sequence. The LLM must read the "Architect's Manual" before starting any task.

1.  **Step 1: [ADR (Architectural Decision Record)](adr/)** The Technical "Why." Justifies choices like using Groq for Phase 3 Re-ranking.
2.  **Step 2: [Design Document](UI_DESIGN_SPRINT3.md)** The UI & Feature Plan. Finalizes UI layout, buttons, and dropdowns.
3.  **Step 3: [Architecture.md](../Architecture.md)** The System "Map." Enforces the 4-Layer Structure (Routes, Services, Repositories, Middleware).
4.  **Step 4: [PROJECT_CHARTER.md](../PROJECT_CHARTER.md)** The Business Contract. Defines Sprint Goals and SLA Success Metrics.
5.  **Step 5: [context.md](../context.md)** The Daily Focus File. Provides the AI with the immediate "To-Do" list to prevent context-bloat.

---

## 🧠 2. The Tri-Agent "Ingestion" Strategy
We do not use AI blindly. We use Gemini to "prime" the environment.

* **Strategic Ingestion:** Upload your QA Governance and this [Development Strategy](VIBE_CODE_DEVELOPMENT_STRATEGY.md) into Gemini.
* **Prompt Creation:** Gemini generates a context-aware prompt for the specific task.
* **The Human Gate:** Review the Gemini prompt and verify it matches the [Design Doc](UI_DESIGN_SPRINT3.md) (buttons, dropdowns, etc.).
* **Copilot Execution:** The customized prompt is pasted into the Copilot Workspace for coding.

---

## 🛡️ 3. Sprint Completion Workflow (Testing Gates)
Every Sprint must pass through the Test Pyramid before sign-off:

| Testing Level | Type | Focus |
| :--- | :--- | :--- |
| **Unit Tests** | White Box | Internal logic. Reports use Business English (e.g., *Ensure search stability during LLM outages*). |
| **Integration Tests** | IT | Checks API contracts and Hybrid Search logic. |
| **Manual Smoke** | Risk-Based | Final human check of UI features based on the [Design Document](UI_DESIGN_SPRINT3.md). |

---

## 📝 4. Quick Reference: Sprint 3 Snippets

### A. [PROJECT_CHARTER.md](../PROJECT_CHARTER.md) (The Intelligence Goal)
* **Goal:** Hybrid retrieval (BM25 + Vector) for semantic recall.
* **Resilience:** Graceful degradation metadata for provider failures.
* **DoD (Definition of Done):**
    * [x] Unit tests for `RerankService` publish business evidence.
    * [x] Manual UI Smoke: Top-fit shortlist (2 of top 3 match).
    * [x] `degraded=true` flag visible in UI during Groq failure.

### B. [context.md](../context.md) (The Current Task)
* **Current Focus:** Sprint 3 — Finalizing Hybrid Search & Fallback logic.
* **Active Constraint:** Keep `SearchService` decoupled from specific LLM providers.
* **Next Task:** Verify UI Resilience panel displays failed status correctly.

---

## 📊 5. Summary of Team Execution
1.  **Input:** Ingest QA Strategy into Gemini.
2.  **Process:** Gemini generates the Task Prompt.
3.  **Quality Gate:** Customize the prompt for the [Design Doc](UI_DESIGN_SPRINT3.md).
4.  **Output:** Copilot writes Code + White Box tests in Business Language.
5.  **Final Sign-off:** Integration & Manual Smoke verify UI buttons/dropdowns.