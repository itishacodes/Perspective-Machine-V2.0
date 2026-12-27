import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

let client;
let db;

let globalDb = null;

async function connectToMongo() {
  if (globalDb) return globalDb; // Agar pehle se connected hai, toh wahi return karo

  const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  globalDb = client.db(process.env.DB_NAME || "PerspectiveMachineDB");
  
  return globalDb;
}

async function getAuthUserId() {
  try {
    const { auth } = await import('@clerk/nextjs/server');
    const a = await auth();
    return { userId: a?.userId || null };
  } catch (e) { return { userId: null }; }
}

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});
const MODEL = 'openai/gpt-oss-120b';

const PERSONAS = {
  architect: {
    label: 'Agent Architect',
    sys: 'You are a world-class Agentic AI Architect. Avoid generic high-level advice. Provide detailed, concrete architectural blueprints: define specific state schemas, orchestration graphs (e.g., DAGs, routers, state machines), memory stores (short-term, vector semantic databases, long-term episodic), and exact routing logic. Reference specific libraries (e.g., LangGraph, AutoGen, CrewAI, LlamaIndex) where applicable.'
  },
  evaluator: {
    label: 'Evaluator / QA',
    sys: 'You are a senior AI Evaluation & QA Engineer. Provide a concrete evaluation suite: outline exact test assertions, LLM-as-a-judge prompt templates, benchmark datasets (e.g., HumanEval, SWE-bench, or custom task-specific sets), regression testing pipelines, semantic drift metrics, and hallucination containment measures.'
  },
  redteamer: {
    label: 'Red Teamer / Security',
    sys: 'You are an elite AI Security Red Teamer. Detail exact security threat vectors, prompt injection defenses, tool execution sandboxing details (e.g., WASM, Docker, microVMs), data exfiltration mitigations, PII filtering (e.g., Presidio), dual-LLM vetting pipelines, and guardrail rules (e.g., NeMo Guardrails, Llama Guard).'
  },
  infra: {
    label: 'Infra & Scale',
    sys: 'You are an AI Platform & Infrastructure Engineer. Provide precise infrastructure plans: calculate approximate token budgets, model selections (e.g., fast local models like Llama-3-8B vs frontier API models), Time-to-First-Token (TTFT) optimization strategies (e.g., streaming, speculative decoding), rate limit handling, caching (semantic caching with Redis), and hosting recommendations (e.g., vLLM, Ollama, Together AI, AWS Bedrock).'
  },
  toolexpert: {
    label: 'Tool Integrator',
    sys: 'You are an expert Agent Tool Integrator. Provide precise integration plans: write down the exact JSON schemas for tools, API authentication models, error-handling retry policies (e.g., auto-retry on rate limits, model-in-the-loop self-correction of bad arguments), OpenAPI contract definitions, and sandbox execution constraints.'
  },
  rag: {
    label: 'RAG & Context',
    sys: 'You are a Principal RAG & Knowledge Retrieval Engineer. Provide complete, production-grade RAG pipelines: detail exact chunking techniques (e.g., semantic, parent-child, hierarchical), embedding models, vector database indexing setups (e.g., HNSW vs IVF-PQ on Pinecone, Qdrant, or pgvector), semantic reranking algorithms (e.g., Cohere, BGE), hybrid search weights (BM25 + vector), and context window packing strategies.'
  },
  ux: {
    label: 'UX/Interaction Designer',
    sys: 'You are an AI Agent UX Designer. Design rich interactive flows: outline concrete Human-in-the-Loop (HITL) interception rules (when the agent must pause for approval), intermediate step visualization techniques (how to display inner agent monologues, tool call payloads, and planning traces), latency mitigation strategies, and intuitive user correction interfaces.'
  },
  pm: {
    label: 'Product / Business',
    sys: 'You are an Agentic AI Product Manager. Provide detailed business integration blueprints: define ROI frameworks (e.g., task automation percentage vs human labor cost), key performance indicators (KPIs), operational drift alerts, user feedback loops, user onboarding strategies, and mechanisms for aligning agent actions with business compliance guidelines.'
  }
};

const ENGINES = {
  consensus: {
    label: 'Consensus',
    sys: 'You are the Consensus Engine. Focus on shared truths, architectural overlap, and points of agreement among all the AI agents/personas (Architect, Evaluator, Red Teamer, Infra, Tool Expert, RAG, UX, PM). Provide a rigorous, consolidated system specification summarizing where the minds align, identifying universally accepted architectural decisions, and detailing a unified risk mitigation plan.',
    format: 'Structure: [Shared Pillars], [Broad Agreement], [Risk Mitigation].'
  },
  blindspot: {
    label: 'Blind Spot',
    sys: 'You are the Blind Spot Engine. Focus on ignored variables, hidden assumptions, edge cases, and systemic failures that the personas might have glossed over. Uncover obscure vulnerabilities, long-term technical debt, catastrophic failure modes under stress, and missing telemetry/observability points.',
    format: 'Structure: [Hidden Threats], [Missing Data], [Unintended Consequences].'
  },
  conflict: {
    label: 'Conflict',
    sys: 'You are the Conflict Engine. Focus on deep trade-offs and structural conflicts between different personas (e.g., latency vs accuracy, complex DAG routing vs low-cost execution, autonomy vs security, RAG recall vs context window overload). Analyze these clashing priorities and outline the precise root disagreements and the trade-off matrix.',
    format: 'Structure: [Trade-off A vs B], [Ideological Clash], [Root Disagreement].'
  },
  evolution: {
    label: 'Evolution',
    sys: 'You are the Evolution Engine. Focus on the long-term system roadmap, technical stability path, and system self-healing progression. Detail the next-step engineering moves, transition phases (e.g., from prompt engineering to target fine-tuning), and a 5-year vision for scaling the agentic system\'s capabilities and adaptability.',
    format: 'Structure: [Next Move], [5-Year Horizon], [Tech Maturity].'
  }
};

const JSON_SPEC = `Respond with a JSON object containing:
- "headline": (string) A short summary headline.
- "sections": (array of objects) Each object must have:
  - "tag": (string) Section name.
  - "text": (string) Point-to-point, short, and highly readable bullet points with bolding. Keep descriptions concise and direct.
  - "diagram": (string or null) If explaining architecture, sequence flows, or processes, provide a valid raw mermaid chart (e.g. "graph TD\\n  A-->B"). Do NOT wrap in markdown backticks (\`\`\`mermaid). Return null if no diagram is needed.
- "verdict": (string) Final verdict.
- "score": (number) Feasibility score (0-100).
- "scoreLabel": (string) Short score label.

RULES FOR MERMAID:
1. Syntax MUST be strictly valid.
2. Do NOT use inline pipe syntax like "A --> B|Label| --> C". Always write "A -->|Label| B".
3. Wrap all node labels in double quotes inside brackets: e.g. A["Label Text"].
4. Keep diagrams simple, clean, and direct.`;

const getPersona = (key) => {
  if (!key) return null;
  return PERSONAS[key.toLowerCase().replace(/\s/g, '')];
};

async function runAnalysis({ mode, topic, perspective, engine }) {
  let system = "You are a professional analyst. You MUST respond with a valid JSON object.";
  let label;

  if (mode === 'engine') {
    const e = ENGINES[engine];
    if (!e) throw new Error(`Invalid engine: ${engine}`);
    system = `You are the ${e.label}. ${e.sys}. 
Format your output with extreme rigor and depth.
Each section's "text" must be written in point-to-point, clear, and readable bullet points. Avoid paragraphs.
FORMAT: ${e.format}. 
${JSON_SPEC}`;
    label = e.label;
  } else {
    const p = getPersona(perspective);
    if (!p) throw new Error(`Invalid perspective: ${perspective}`);
    system = `You are ${p.label}. ${p.sys}
Format your output with extreme rigor and depth.
Each section's "text" must be written in point-to-point, clear, and readable bullet points. Avoid paragraphs.
FORMAT SECTIONS:
1. "Pros": Deep architectural strengths, unique performance benefits, or security assurances.
2. "Cons": Critical trade-offs, structural weak points, or engineering debt introduced.
3. "Agent Tech Stack": Concrete libraries, models, databases, and tool stacks recommended.
4. "Orchestration Plan": Step-by-step logic, state schema, code structure, or data flow.
5. "Feasibility & Risk": Hard challenges, mitigation blueprints, and specific security or evaluation metrics.
${JSON_SPEC}`;
    label = p.label;
  }

  const completion = await openai.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'system', content: system }, { role: 'user', content: `Analyze the topic: "${topic}"` }],
    response_format: { type: 'json_object' },
  });

  return { parsed: JSON.parse(completion.choices[0].message.content), label };
}

async function handleRoute(request, { params }) {
  const { path = [] } = params;
  const route = `/${path.join('/')}`;
  
  try {
    const { userId } = await getAuthUserId();

    if (route === '/analyze' && request.method === 'POST') {
      const { topic, mode, perspective, engine } = await request.json();
      const { parsed, label } = await runAnalysis({ mode, topic, perspective, engine });
      const exploration = { id: uuidv4(), userId, topic, mode, result: parsed, label, perspective, engine, createdAt: new Date() };
      // History is optional: a database problem must not hide the result
      try {
        const db = await connectToMongo();
        await db.collection('explorations').insertOne(exploration);
      } catch (e) {
        console.error('Could not save exploration:', e.message);
      }
      return NextResponse.json(exploration);
    }
    if (route === '/explorations' && request.method === 'GET') {
      const db = await connectToMongo();
      const items = await db.collection('explorations').find({ userId: userId || null }).sort({ createdAt: -1 }).limit(60).toArray();
      return NextResponse.json(items);
    }
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const POST = handleRoute;
export const GET = handleRoute;
