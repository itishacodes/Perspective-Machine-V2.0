# Perspective Machine V2.0 - Agentic

A physical-feeling reasoning machine that spins dial-nodes to explore different viewpoints on the same question, tailored specifically for **Agentic AI Systems Engineering**.

## Live Production Links
* **Version 2.0 (Active):** [https://perspective-machine-v2-0.vercel.app](https://perspective-machine-v2-0.vercel.app)
* **Version 1.0 (Restored):** [https://perspective-machine-v1-0.vercel.app](https://perspective-machine-v1-0.vercel.app)

---

## What's New in Version 2.0?

Version 2.0 introduces premium UI features, strict authentication gates, dynamic diagram rendering, and an updated engineering focus.

### 1. Tailored for Agentic AI Engineers
The 8 viewpoints on the wheel dial have been completely rebuilt to cover advanced agent orchestration, evaluation, and security domains:
1. **Agent Architect:** Multi-agent routing, memory architectures, and state management.
2. **Evaluator / QA:** Hallucination metrics, automated evaluation pipelines, and drift detection.
3. **Red Teamer / Security:** Prompt injection defenses, tool sandboxing, and output guardrails.
4. **Infra & Scale:** Time-to-First-Token (TTFT) optimization, semantic caching, and token budgeting.
5. **Tool Expert:** Function-calling schemas, authentication, and arguments auto-retry.
6. **RAG & Context:** Advanced chunking, vector indexing, and context window packing.
7. **UX / Human-in-Loop:** Interaction triggers, execution step visibility, and manual escalations.
8. **Product PM:** Real-world ROI, adoption friction, and AI adoption trust metrics.

### 2. Login-Restricted Operations (Clerk Gates)
* **Feature lockouts:** Running explorations (clicking **CONNECT**) and running synthesis engines require the operator to be signed in.
* If signed out, engine selections display warning indicators and locked icons, and clicking them prompts the Clerk Sign-In modal directly.
* The main trigger changes to a highlighted **SIGN IN TO CONNECT** button.

### 3. Retro welcome Console Badge
* When signed in, a greeting console tag (`operator: <USERNAME>`) appears in the status bar, maintaining the retro machine terminal aesthetic.

### 4. Dynamic Mermaid.js diagrams
* **Dedicated Data Schema:** Diagram source code is returned in a separate JSON property (`"diagram"`) on the backend to avoid unescaped characters or Markdown syntax errors in string parsing.
* **SVG Rendering:** The system dynamically loads `mermaid` on the client side at runtime to render inline system architecture flowcharts, state charts, sequence diagrams, and DAGs.

### 5. Advanced formatting & Readability
* **Inline Bold Parser:** Built an inline parser to convert markdown `**bold**` headers into HTML `<strong>` tags.
* **List Formatter:** Added support for array outputs and split newline text into list items (`<li>` tags), automatically cleaning up starting bullets or dashes precisely without affecting bolding symbols.
* **Bold Font Import:** Enabled proper Google Fonts imports loading the Lora serif bold weight (`700`).

### 6. Hydration Guards & Animation Tuning
* **Zero-Crash Hydration:** Wrapped auth-state evaluations in mounting lifecycle checks (`useEffect`) to ensure identical first paint HTML and avoid Next.js hydration crashes.
* **Premium Dial Spin:** Tuned the startup spring settings in `components/DialMachine.js` (`stiffness: 20`, `damping: 13`, `mass: 1.2`) to execute exactly one slow, smooth, physical-feeling rotation when the page starts.

