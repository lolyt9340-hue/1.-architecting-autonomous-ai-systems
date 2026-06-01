import { useState } from 'react';
import {
  GitBranch, Database, Monitor, Cpu, Radio,
  ArrowRight, ExternalLink, Zap, Shield, Eye
} from 'lucide-react';
import type { Theme } from '../App';

interface Props {
  theme: Theme;
}

interface Node {
  id: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  connections: string[];
}

const nodes: Node[] = [
  {
    id: 'github', label: 'GitHub', sublabel: 'Actions + Webhooks',
    icon: <GitBranch size={20} />, color: 'from-gray-600 to-gray-800',
    description: 'Hosts all repos, runs CI/CD via GitHub Actions (2000 min/mo free). Cron triggers every 6h for video pipeline. Webhooks trigger Omni-Dev on failures.',
    connections: ['n8n', 'vercel', 'hf'],
  },
  {
    id: 'n8n', label: 'n8n Cloud', sublabel: 'Workflow Orchestrator',
    icon: <Radio size={20} />, color: 'from-orange-500 to-red-500',
    description: 'Central workflow engine. Receives GitHub webhooks, orchestrates LLM calls, manages API key rotation, commits fixes back to repos.',
    connections: ['llm', 'supabase', 'github'],
  },
  {
    id: 'llm', label: 'LLM Layer', sublabel: 'Gemini + DeepSeek',
    icon: <Cpu size={20} />, color: 'from-purple-500 to-pink-500',
    description: '4-key rotation across Gemini 2.5 Pro and DeepSeek-V3. Handles bug fixing, script generation, SEO optimization, and analytics interpretation.',
    connections: ['n8n', 'hf'],
  },
  {
    id: 'hf', label: 'Hugging Face', sublabel: 'Inference API',
    icon: <Eye size={20} />, color: 'from-yellow-500 to-orange-500',
    description: 'Stable Diffusion XL / FLUX.1-schnell for avatar and scene generation. 4-key rotation for rate limit bypass. Runs on free inference tier.',
    connections: ['github'],
  },
  {
    id: 'supabase', label: 'Supabase', sublabel: 'PostgreSQL + Auth',
    icon: <Database size={20} />, color: 'from-emerald-500 to-teal-500',
    description: 'Central database for trends, scripts, video metadata, analytics, fix history. RLS policies enforce security. pg_cron for scheduled tasks.',
    connections: ['vercel', 'n8n'],
  },
  {
    id: 'vercel', label: 'Vercel', sublabel: 'Edge + Dashboard',
    icon: <Monitor size={20} />, color: 'from-cyan-500 to-blue-500',
    description: 'Hosts this dashboard + API routes. Edge Functions for kill-switch endpoint. Hobby tier with 100GB bandwidth.',
    connections: ['supabase', 'social'],
  },
  {
    id: 'social', label: 'Social APIs', sublabel: 'YT + IG + X + FB + TT',
    icon: <ExternalLink size={20} />, color: 'from-red-500 to-pink-500',
    description: 'YouTube Data API v3, Instagram Graph API, X API v2, Facebook Graph API, TikTok Content Posting API. OAuth refresh tokens stored in Supabase Vault.',
    connections: ['vercel'],
  },
  {
    id: 'monitoring', label: 'Monitoring', sublabel: 'UptimeRobot + Telegram',
    icon: <Shield size={20} />, color: 'from-blue-500 to-indigo-500',
    description: 'UptimeRobot pings health endpoint every 5 min. On failure, Telegram bot alerts Founder. Auto-creates GitHub Issue after 3 consecutive failures.',
    connections: ['vercel', 'github'],
  },
];

export default function ArchitectureMap({ theme }: Props) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  const selected = nodes.find(n => n.id === selectedNode);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold">System Architecture</h2>
        <p className={`text-sm ${mutedText} mt-1`}>Click any node to explore data flow and dependencies</p>
      </div>

      {/* ASCII Architecture Map */}
      <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl overflow-x-auto`}>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Zap size={16} className="text-cyan-400" />
          Data Flow Diagram
        </h3>
        <pre className={`text-[10px] sm:text-xs font-mono leading-relaxed ${theme === 'dark' ? 'text-cyan-300' : 'text-cyan-700'} whitespace-pre`}>
{`┌─────────────────────────────────────────────────────────────────────────────┐
│                        VAYU.ai AUTONOMOUS ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────┐    webhook     ┌──────────┐    4-key      ┌──────────┐      │
│   │ GitHub   │──────────────▶│   n8n    │──────────────▶│   LLM    │      │
│   │ Actions  │◀──────────────│  Cloud   │◀──────────────│ Gemini + │      │
│   │ (cron)   │    commit     │          │    response    │ DeepSeek │      │
│   └────┬─────┘               └────┬─────┘               └────┬─────┘      │
│        │                          │                          │             │
│        │                          │                          │             │
│   ┌────▼─────┐               ┌────▼─────┐               ┌────▼─────┐      │
│   │ Hugging  │               │ Supabase │◀──────────────│  Edge-   │      │
│   │  Face    │               │ Postgres │               │   TTS    │      │
│   │ SDXL/    │               │ + Auth   │               │  Voice   │      │
│   │ FLUX     │               └────┬─────┘               └──────────┘      │
│   └──────────┘                    │                                        │
│                              ┌────▼─────┐                                  │
│                              │  Vercel  │──────┐                           │
│                              │  Edge +  │      │                           │
│                              │Dashboard │      │                           │
│                              └────┬─────┘      │                           │
│                                   │            │                           │
│                    ┌──────────────┼────────────┼──────────────┐            │
│                    │              │            │              │            │
│               ┌────▼───┐   ┌─────▼───┐  ┌────▼────┐   ┌─────▼────┐      │
│               │YouTube │   │Instagram│  │   X     │   │ Facebook │      │
│               │Shorts  │   │ Reels   │  │ (Tweet) │   │  Reels   │      │
│               └────────┘   └─────────┘  └─────────┘   └──────────┘      │
│                                                                             │
│   ┌──────────────────────────────────────────────────────────────────┐     │
│   │  MONITORING: UptimeRobot → Telegram Bot → GitHub Issues          │     │
│   │  KILL SWITCH: Vercel API /api/kill → Supabase flag → All crons   │     │
│   └──────────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────────┘`}
        </pre>
      </div>

      {/* Interactive Node Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {nodes.map((node) => (
          <button
            key={node.id}
            onClick={() => setSelectedNode(selectedNode === node.id ? null : node.id)}
            className={`p-4 rounded-2xl border text-left transition-all duration-300 ${cardBg} ${
              selectedNode === node.id
                ? 'ring-2 ring-cyan-500 scale-[1.02]'
                : 'hover:scale-[1.01]'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${node.color} flex items-center justify-center mb-3 shadow-lg`}>
              {node.icon}
            </div>
            <h4 className="text-sm font-semibold">{node.label}</h4>
            <p className={`text-xs ${mutedText}`}>{node.sublabel}</p>
            <div className="flex items-center gap-1 mt-2">
              {node.connections.map((conn) => (
                <span key={conn} className={`text-[10px] px-1.5 py-0.5 rounded ${
                  theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
                }`}>
                  →{conn}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      {/* Selected Node Detail */}
      {selected && (
        <div className={`p-6 rounded-2xl border ${cardBg} backdrop-blur-xl animate-in fade-in duration-300`}>
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selected.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
              {selected.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{selected.label}</h3>
              <p className={`text-sm ${mutedText}`}>{selected.sublabel}</p>
              <p className="text-sm mt-3 leading-relaxed">{selected.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="text-xs px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Free Tier
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  24/7 Active
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  Auto-Scaling
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Flow Legend */}
      <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
        <h3 className="text-sm font-semibold mb-4">Pipeline Execution Order</h3>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { step: '1', label: 'GitHub Cron (6h)', color: 'bg-gray-600' },
            { step: '2', label: 'n8n Orchestrates', color: 'bg-orange-500' },
            { step: '3', label: 'LLM Generates', color: 'bg-purple-500' },
            { step: '4', label: 'HF Renders', color: 'bg-yellow-500' },
            { step: '5', label: 'Edge-TTS Voice', color: 'bg-blue-500' },
            { step: '6', label: 'GitHub Renders Video', color: 'bg-gray-600' },
            { step: '7', label: 'Supabase Stores', color: 'bg-emerald-500' },
            { step: '8', label: 'Social APIs Distribute', color: 'bg-red-500' },
          ].map((item, i) => (
            <div key={item.step} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full ${item.color} flex items-center justify-center text-white text-[10px] font-bold`}>
                {item.step}
              </div>
              <span>{item.label}</span>
              {i < 7 && <ArrowRight size={12} className={mutedText} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
