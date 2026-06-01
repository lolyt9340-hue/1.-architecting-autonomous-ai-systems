import { useState } from 'react';
import { Shield, RefreshCw, AlertTriangle, CheckCircle2, Zap, TrendingDown } from 'lucide-react';
import type { Theme } from '../App';

interface Props {
  theme: Theme;
}

interface ApiKey {
  id: string;
  provider: string;
  label: string;
  keyHash: string;
  status: 'healthy' | 'rate_limited' | 'exhausted' | 'revoked';
  requestsToday: number;
  dailyLimit: number;
  lastUsed: string;
  color: string;
}

const apiKeys: ApiKey[] = [
  // Gemini Keys
  { id: 'g1', provider: 'Gemini', label: 'Gemini Key #1', keyHash: 'AIza...a7f2', status: 'healthy', requestsToday: 147, dailyLimit: 1500, lastUsed: '2m ago', color: 'from-blue-500 to-cyan-500' },
  { id: 'g2', provider: 'Gemini', label: 'Gemini Key #2', keyHash: 'AIza...b3c1', status: 'healthy', requestsToday: 89, dailyLimit: 1500, lastUsed: '5m ago', color: 'from-blue-500 to-cyan-500' },
  { id: 'g3', provider: 'Gemini', label: 'Gemini Key #3', keyHash: 'AIza...d9e4', status: 'rate_limited', requestsToday: 1500, dailyLimit: 1500, lastUsed: '1h ago', color: 'from-blue-500 to-cyan-500' },
  { id: 'g4', provider: 'Gemini', label: 'Gemini Key #4', keyHash: 'AIza...f5a8', status: 'healthy', requestsToday: 203, dailyLimit: 1500, lastUsed: '1m ago', color: 'from-blue-500 to-cyan-500' },
  // DeepSeek Keys
  { id: 'd1', provider: 'DeepSeek', label: 'DeepSeek Key #1', keyHash: 'sk-...7a2b', status: 'healthy', requestsToday: 56, dailyLimit: 2000, lastUsed: '3m ago', color: 'from-purple-500 to-pink-500' },
  { id: 'd2', provider: 'DeepSeek', label: 'DeepSeek Key #2', keyHash: 'sk-...8c3d', status: 'healthy', requestsToday: 34, dailyLimit: 2000, lastUsed: '8m ago', color: 'from-purple-500 to-pink-500' },
  { id: 'd3', provider: 'DeepSeek', label: 'DeepSeek Key #3', keyHash: 'sk-...9e4f', status: 'healthy', requestsToday: 78, dailyLimit: 2000, lastUsed: '2m ago', color: 'from-purple-500 to-pink-500' },
  { id: 'd4', provider: 'DeepSeek', label: 'DeepSeek Key #4', keyHash: 'sk-...0f5a', status: 'exhausted', requestsToday: 2000, dailyLimit: 2000, lastUsed: '3h ago', color: 'from-purple-500 to-pink-500' },
  // Hugging Face Keys
  { id: 'h1', provider: 'Hugging Face', label: 'HF Token #1', keyHash: 'hf_...a1b2', status: 'healthy', requestsToday: 23, dailyLimit: 1000, lastUsed: '12m ago', color: 'from-yellow-500 to-orange-500' },
  { id: 'h2', provider: 'Hugging Face', label: 'HF Token #2', keyHash: 'hf_...c3d4', status: 'healthy', requestsToday: 15, dailyLimit: 1000, lastUsed: '20m ago', color: 'from-yellow-500 to-orange-500' },
  { id: 'h3', provider: 'Hugging Face', label: 'HF Token #3', keyHash: 'hf_...e5f6', status: 'healthy', requestsToday: 31, dailyLimit: 1000, lastUsed: '7m ago', color: 'from-yellow-500 to-orange-500' },
  { id: 'h4', provider: 'Hugging Face', label: 'HF Token #4', keyHash: 'hf_...a7b8', status: 'healthy', requestsToday: 8, dailyLimit: 1000, lastUsed: '45m ago', color: 'from-yellow-500 to-orange-500' },
];

export default function ApiKeyMonitor({ theme }: Props) {
  const [filter, setFilter] = useState<string>('All');
  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  const providers = ['All', 'Gemini', 'DeepSeek', 'Hugging Face'];
  const filtered = filter === 'All' ? apiKeys : apiKeys.filter(k => k.provider === filter);

  const healthyCount = apiKeys.filter(k => k.status === 'healthy').length;
  const rateLimitedCount = apiKeys.filter(k => k.status === 'rate_limited').length;
  const exhaustedCount = apiKeys.filter(k => k.status === 'exhausted').length;
  const totalRequests = apiKeys.reduce((sum, k) => sum + k.requestsToday, 0);

  const statusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle2 size={14} className="text-emerald-400" />;
      case 'rate_limited': return <AlertTriangle size={14} className="text-yellow-400" />;
      case 'exhausted': return <TrendingDown size={14} className="text-red-400" />;
      case 'revoked': return <Shield size={14} className="text-red-500" />;
      default: return null;
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-emerald-400 bg-emerald-500/10';
      case 'rate_limited': return 'text-yellow-400 bg-yellow-500/10';
      case 'exhausted': return 'text-red-400 bg-red-500/10';
      case 'revoked': return 'text-red-500 bg-red-500/10';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold">API Key Health Monitor</h2>
        <p className={`text-sm ${mutedText} mt-1`}>4-key rotation with automatic failover</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span className={`text-xs ${mutedText}`}>Healthy</span>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{healthyCount}</p>
          <p className={`text-xs ${mutedText}`}>of {apiKeys.length} keys</p>
        </div>
        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-yellow-400" />
            <span className={`text-xs ${mutedText}`}>Rate Limited</span>
          </div>
          <p className="text-2xl font-bold text-yellow-400">{rateLimitedCount}</p>
          <p className={`text-xs ${mutedText}`}>auto-retry enabled</p>
        </div>
        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown size={16} className="text-red-400" />
            <span className={`text-xs ${mutedText}`}>Exhausted</span>
          </div>
          <p className="text-2xl font-bold text-red-400">{exhaustedCount}</p>
          <p className={`text-xs ${mutedText}`}>resets at midnight</p>
        </div>
        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="flex items-center gap-2 mb-2">
            <Zap size={16} className="text-cyan-400" />
            <span className={`text-xs ${mutedText}`}>Total Requests</span>
          </div>
          <p className="text-2xl font-bold">{totalRequests.toLocaleString()}</p>
          <p className={`text-xs ${mutedText}`}>today</p>
        </div>
      </div>

      {/* Rotation Logic Explanation */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <RefreshCw size={16} className="text-cyan-400" />
          4-Key Rotation Logic
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-cyan-400 mb-1">Round Robin</p>
            <p className={mutedText}>Keys rotate sequentially: #1 → #2 → #3 → #4 → #1</p>
          </div>
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-yellow-400 mb-1">429 Detection</p>
            <p className={mutedText}>On rate limit, immediately switches to next key in array</p>
          </div>
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-orange-400 mb-1">3-Strike Removal</p>
            <p className={mutedText}>After 3 failures, key is removed from rotation pool</p>
          </div>
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-emerald-400 mb-1">Daily Reset</p>
            <p className={mutedText}>pg_cron resets all counters and re-enables keys at midnight</p>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === p
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : theme === 'dark'
                  ? 'bg-gray-800 text-gray-400 border border-gray-700'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Key Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filtered.map((key) => {
          const usagePct = Math.round((key.requestsToday / key.dailyLimit) * 100);
          return (
            <div key={key.id} className={`p-4 rounded-2xl border ${cardBg}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${key.color} flex items-center justify-center`}>
                    <Shield size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{key.label}</p>
                    <p className={`text-[10px] font-mono ${mutedText}`}>{key.keyHash}</p>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${statusLabel(key.status)}`}>
                  {statusIcon(key.status)}
                  {key.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className={mutedText}>Usage today</span>
                <span className="font-medium">{key.requestsToday.toLocaleString()} / {key.dailyLimit.toLocaleString()}</span>
              </div>
              <div className={`h-2 rounded-full ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
                <div
                  className={`h-full rounded-full transition-all ${
                    usagePct >= 100 ? 'bg-red-500' :
                    usagePct >= 80 ? 'bg-yellow-500' :
                    'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(usagePct, 100)}%` }}
                />
              </div>
              <p className={`text-[10px] ${mutedText} mt-2`}>Last used: {key.lastUsed}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
