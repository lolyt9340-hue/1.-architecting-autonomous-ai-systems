import { useState } from 'react';
import { Shield, Power, AlertTriangle, CheckCircle2, Clock, Activity } from 'lucide-react';
import type { Theme } from '../App';

interface Props {
  theme: Theme;
  systemActive: boolean;
  setSystemActive: (active: boolean) => void;
}

export default function KillSwitch({ theme, systemActive, setSystemActive }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  const handleToggle = () => {
    if (systemActive) {
      setShowConfirm(true);
    } else {
      setSystemActive(true);
      setConfirming(false);
      setShowConfirm(false);
      setReason('');
    }
  };

  const confirmKill = () => {
    setSystemActive(false);
    setConfirming(true);
    setShowConfirm(false);
  };

  const uptimeData = [
    { label: 'Last 24h', value: '99.97%', incidents: 0 },
    { label: 'Last 7 days', value: '99.91%', incidents: 1 },
    { label: 'Last 30 days', value: '99.84%', incidents: 3 },
    { label: 'All time', value: '99.72%', incidents: 12 },
  ];

  const recentEvents = [
    { time: '2 min ago', event: 'Health check passed', status: 'ok' },
    { time: '7 min ago', event: 'Health check passed', status: 'ok' },
    { time: '12 min ago', event: 'Health check passed', status: 'ok' },
    { time: '17 min ago', event: 'Pipeline cycle completed', status: 'ok' },
    { time: '23 min ago', event: 'Health check passed', status: 'ok' },
    { time: '1h ago', event: 'API key rotation: Gemini key #2 → #3', status: 'warning' },
    { time: '2h ago', event: 'Omni-Dev auto-fix: PR #47 merged', status: 'ok' },
    { time: '3h ago', event: 'Video pipeline cycle #847 completed', status: 'ok' },
    { time: '5h ago', event: 'Supabase connection pool reset', status: 'warning' },
    { time: '6h ago', event: 'Video pipeline cycle #846 completed', status: 'ok' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold">Kill Switch & Monitoring</h2>
        <p className={`text-sm ${mutedText} mt-1`}>Emergency system controls and health monitoring</p>
      </div>

      {/* Kill Switch */}
      <div className={`p-6 rounded-2xl border ${
        systemActive
          ? theme === 'dark' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-emerald-300 bg-emerald-50'
          : theme === 'dark' ? 'border-red-500/30 bg-red-500/5' : 'border-red-300 bg-red-50'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
              systemActive
                ? 'bg-emerald-500/20 shadow-lg shadow-emerald-500/10'
                : 'bg-red-500/20 shadow-lg shadow-red-500/10'
            }`}>
              <Power size={28} className={systemActive ? 'text-emerald-400' : 'text-red-400'} />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {systemActive ? 'System Active' : 'System Halted'}
              </h3>
              <p className={`text-sm ${mutedText}`}>
                {systemActive
                  ? 'All pipelines running normally. Click to emergency stop.'
                  : 'All pipelines halted. Click to resume operations.'}
              </p>
              {confirming && reason && (
                <p className="text-xs text-red-400 mt-1">Reason: {reason}</p>
              )}
            </div>
          </div>
          <button
            onClick={handleToggle}
            className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
              systemActive
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
            }`}
          >
            {systemActive ? '🛑 EMERGENCY STOP' : '▶ RESUME SYSTEM'}
          </button>
        </div>

        {/* Confirmation Dialog */}
        {showConfirm && (
          <div className={`mt-4 p-4 rounded-xl border ${
            theme === 'dark' ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-red-400" />
              <span className="text-sm font-semibold text-red-400">Confirm Emergency Stop</span>
            </div>
            <p className={`text-xs ${mutedText} mb-3`}>
              This will halt all pipelines, cancel running jobs, and stop all cron triggers.
              Active video uploads will be interrupted.
            </p>
            <input
              type="text"
              placeholder="Reason for stopping (optional)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg text-sm mb-3 ${
                theme === 'dark'
                  ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500'
                  : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400'
              }`}
            />
            <div className="flex gap-2">
              <button
                onClick={confirmKill}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium"
              >
                Yes, Stop Everything
              </button>
              <button
                onClick={() => { setShowConfirm(false); setReason(''); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* How Kill Switch Works */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Shield size={16} className="text-cyan-400" />
          How the Kill Switch Works
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-cyan-400 mb-1">1. API Endpoint</p>
            <p className={mutedText}>POST /api/kill sets kill_switch flag in Supabase to TRUE</p>
          </div>
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-cyan-400 mb-1">2. Cron Check</p>
            <p className={mutedText}>Every GitHub Action & n8n cron checks the flag before executing</p>
          </div>
          <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <p className="font-medium text-cyan-400 mb-1">3. Alert</p>
            <p className={mutedText}>Telegram bot sends confirmation alert with timestamp and reason</p>
          </div>
        </div>
      </div>

      {/* Uptime Stats */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Activity size={16} className="text-cyan-400" />
          Uptime Statistics
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {uptimeData.map((item) => (
            <div key={item.label} className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
              <p className={`text-xs ${mutedText}`}>{item.label}</p>
              <p className="text-xl font-bold mt-1">{item.value}</p>
              <p className={`text-xs ${mutedText} mt-1`}>
                {item.incidents} incident{item.incidents !== 1 ? 's' : ''}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Event Log */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Clock size={16} className="text-cyan-400" />
          Recent System Events
        </h3>
        <div className="space-y-2">
          {recentEvents.map((event, i) => (
            <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg ${
              theme === 'dark' ? 'bg-gray-800/30' : 'bg-gray-50'
            }`}>
              {event.status === 'ok'
                ? <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                : <AlertTriangle size={14} className="text-yellow-400 flex-shrink-0" />
              }
              <span className="text-xs flex-1">{event.event}</span>
              <span className={`text-[10px] ${mutedText}`}>{event.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
