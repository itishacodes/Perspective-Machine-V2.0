import {
  Network, ClipboardCheck, ShieldAlert, Zap, Wrench, Database, Eye, Briefcase,
  Handshake, EyeOff, Swords, GitBranch
} from 'lucide-react'

// 8 personas — uniform yellow nodes in the retro machine aesthetic.
// `node` is the short label shown inside the dial ellipse.
export const PERSPECTIVES = [
  { id: 'architect', label: 'Agent Architect',       node: 'Architect',       short: 'Architect', tag: 'Orchestration & State', color: '#4F7CFF', icon: Network, blurb: 'Multi-agent routing, memory & state management' },
  { id: 'evaluator', label: 'Evaluator / QA',        node: 'Evaluator',        short: 'Evaluator',  tag: 'Evals & Drift', color: '#2DD4A7', icon: ClipboardCheck,    blurb: 'Hallucination metrics, evals & output quality' },
  { id: 'redteamer', label: 'Red Teamer / Security', node: 'Red Teamer',       short: 'Red Teamer',  tag: 'Guardrails & Safety', color: '#FF6B6B', icon: ShieldAlert,      blurb: 'Prompt injection, tool abuse & security risk' },
  { id: 'infra',     label: 'Infra & Scale',        node: 'Infra & Scale',    short: 'Infra', tag: 'Latency & Cost', color: '#36D6E7', icon: Zap,    blurb: 'Latency (TTFT), token budget & scale cost' },
  { id: 'toolexpert',label: 'Tool Integrator',       node: 'Tool Expert',      short: 'Tool Expert',   tag: 'APIs & Schema', color: '#FF8A3D', icon: Wrench,       blurb: 'Function-calling reliability & error recovery' },
  { id: 'rag',       label: 'RAG & Context',        node: 'RAG / Knowledge',  short: 'RAG', tag: 'Retrieval & Chunking', color: '#FFD23F', icon: Database,          blurb: 'Vector DB search, chunking & context window' },
  { id: 'ux',        label: 'UX/Interaction Designer',node: 'UX / Human-in-Loop',short: 'UX', tag: 'Human-in-the-Loop', color: '#FF9EC4', icon: Eye,        blurb: 'Human-in-the-loop triggers & step visibility' },
  { id: 'pm',        label: 'Product / Business',    node: 'Product PM',       short: 'PM',      tag: 'ROI & Adoption', color: '#B57EDC', icon: Briefcase,        blurb: 'Real-world ROI, adoption friction & trust' },
]

export const ENGINES = [
  { id: 'consensus', label: 'Consensus',  action: 'RUN CONSENSUS ENGINE',       icon: Handshake, color: '#2DD4A7', desc: 'Where all minds agree' },
  { id: 'blindspot', label: 'Blind Spot', action: 'DETECT BLIND SPOTS',         icon: EyeOff,    color: '#FF8A3D', desc: 'What everyone is missing' },
  { id: 'conflict',  label: 'Conflict',   action: 'DETECT PERSPECTIVE CONFLICTS', icon: Swords,  color: '#FF6B6B', desc: 'Where the minds clash' },
  { id: 'evolution', label: 'Evolution',  action: 'TRACE EVOLUTION PATH',       icon: GitBranch, color: '#4F7CFF', desc: 'How the idea should evolve' },
]

export const getPerspective = (id) => PERSPECTIVES.find(p => p.id === id)
export const getEngine = (id) => ENGINES.find(e => e.id === id)
