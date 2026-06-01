import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Video, Eye, TrendingUp, Clock, GitBranch, Cpu, HardDrive,
  Wifi, AlertTriangle, CheckCircle2, Loader2, Zap, Play, Pause,
  RefreshCw, ArrowUpRight, Users, Globe, FileText, Upload
} from 'lucide-react';
import type { Theme, Lang } from '../App';

interface Props {
  theme: Theme;
  lang: Lang;
  systemActive: boolean;
}

const generateTimeData = () => {
  const hours = [];
  for (let i = 0; i < 24; i++) {
    hours.push({
      time: `${i.toString().padStart(2, '0')}:00`,
      views: Math.floor(Math.random() * 50000 + 10000),
      engagement: Math.floor(Math.random() * 80 + 20),
      videos: Math.floor(Math.random() * 4 + 1),
    });
  }
  return hours;
};

const platformData = [
  { name: 'YouTube Shorts', value: 45, color: '#ef4444' },
  { name: 'Instagram Reels', value: 25, color: '#a855f7' },
  { name: 'X (Twitter)', value: 15, color: '#3b82f6' },
  { name: 'Facebook Reels', value: 10, color: '#22c55e' },
  { name: 'TikTok', value: 5, color: '#06b6d4' },
];

const pipelineSteps = [
  { id: 1, name: 'Trend Harvest', icon: TrendingUp, status: 'complete' as const, duration: '2m 14s' },
  { id: 2, name: 'Script Generation', icon: FileText, status: 'complete' as const, duration: '1m 47s' },
  { id: 3, name: 'Visual Generation', icon: Cpu, status: 'complete' as const, duration: '8m 32s' },
  { id: 4, name: 'Voice Synthesis', icon: Users, status: 'complete' as const, duration: '1m 12s' },
  { id: 5, name: 'Video Synthesis', icon: Video, status: 'running' as const, duration: '12m 45s' },
  { id: 6, name: 'SEO & Metadata', icon: Globe, status: 'pending' as const, duration: '--' },
  { id: 7, name: 'Multi-Platform Upload', icon: Upload, status: 'pending' as const, duration: '--' },
  { id: 8, name: 'Analytics Feedback', icon: RefreshCw, status: 'pending' as const, duration: '--' },
];

const recentFixes = [
  { id: 1, repo: 'vayu-video-architect', issue: 'MoviePy memory leak in concat', status: 'fixed', time: '3m ago' },
  { id: 2, repo: 'vayu-omni-dev', issue: 'GitHub API rate limit 429', status: 'fixed', time: '17m ago' },
  { id: 3, repo: 'vayu-uploader', issue: 'YouTube OAuth token refresh failure', status: 'fixed', time: '1h ago' },
  { id: 4, repo: 'vayu-trends', issue: 'Reddit JSON parse error on empty response', status: 'fixed', time: '2h ago' },
  { id: 5, repo: 'vayu-video-architect', issue: 'FFmpeg H.264 codec not found', status: 'escalated', time: '3h ago' },
];

const translations = {
  en: {
    overview: 'System Overview',
    totalViews: 'Total Views',
    videosToday: 'Videos Today',
    avgRetention: 'Avg Retention',
    subscribers: 'Subscribers',
    pipeline: 'Video Production Pipeline',
    analytics: 'Performance Analytics',
    platformDist: 'Platform Distribution',
    recentFixes: 'Omni-Dev Recent Fixes',
    viewDetails: 'View Details',
    cycle: 'Current Cycle',
    nextRun: 'Next Run',
    views24h: 'Views (24h)',
    engagement: 'Engagement Rate',
  },
  hi: {
    overview: 'सिस्टम अवलोकन',
    totalViews: 'कुल दृश्य',
    videosToday: 'आज के वीडियो',
    avgRetention: 'औसत प्रतिधारण',
    subscribers: 'सब्सक्राइबर',
    pipeline: 'वीडियो उत्पादन पाइपलाइन',
    analytics: 'प्रदर्शन विश्लेषण',
    platformDist: 'प्लेटफ़ॉर्म वितरण',
    recentFixes: 'हाल के सुधार',
    viewDetails: 'विवरण देखें',
    cycle: 'वर्तमान चक्र',
    nextRun: 'अगला रन',
    views24h: 'दृश्य (24 घंटे)',
    engagement: 'एंगेजमेंट दर',
  },
};

export default function Dashboard({ theme, lang, systemActive }: Props) {
  const t = translations[lang];
  const [timeData] = useState(generateTimeData);
  const [animatedViews, setAnimatedViews] = useState(0);
  const targetViews = 847293;

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = targetViews / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= targetViews) {
        setAnimatedViews(targetViews);
        clearInterval(timer);
      } else {
        setAnimatedViews(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, []);

  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
  const chartGrid = theme === 'dark' ? '#1f2937' : '#e5e7eb';
  const chartText = theme === 'dark' ? '#9ca3af' : '#6b7280';

  const statCards = [
    { label: t.totalViews, value: animatedViews.toLocaleString(), icon: Eye, color: 'from-cyan-500 to-blue-500', change: '+23.4%' },
    { label: t.videosToday, value: '12', icon: Video, color: 'from-purple-500 to-pink-500', change: '+4' },
    { label: t.avgRetention, value: '67.3%', icon: Clock, color: 'from-emerald-500 to-teal-500', change: '+5.2%' },
    { label: t.subscribers, value: '14.2K', icon: Users, color: 'from-orange-500 to-red-500', change: '+891' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold">{t.overview}</h2>
          <p className={`text-sm ${mutedText} mt-1`}>
            {t.cycle}: #{Math.floor(Date.now() / 21600000)} • {t.nextRun}: {new Date(Date.now() + 3600000).toLocaleTimeString()}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${systemActive ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
          {systemActive ? <Play size={14} className="text-emerald-400" /> : <Pause size={14} className="text-red-400" />}
          <span className={`text-sm font-medium ${systemActive ? 'text-emerald-400' : 'text-red-400'}`}>
            {systemActive ? 'Pipeline Active' : 'Pipeline Halted'}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className={`p-4 lg:p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <stat.icon size={18} className="text-white" />
              </div>
              <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
                <ArrowUpRight size={12} />
                {stat.change}
              </span>
            </div>
            <p className={`text-xs ${mutedText}`}>{stat.label}</p>
            <p className="text-xl lg:text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Pipeline Status */}
      <div className={`p-5 lg:p-6 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
        <div className="flex items-center gap-2 mb-5">
          <Zap size={18} className="text-cyan-400" />
          <h3 className="text-lg font-semibold">{t.pipeline}</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className={`p-3 rounded-xl border ${
                  step.status === 'complete'
                    ? theme === 'dark' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'
                    : step.status === 'running'
                    ? theme === 'dark' ? 'bg-cyan-500/5 border-cyan-500/20' : 'bg-cyan-50 border-cyan-200'
                    : theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    step.status === 'complete' ? 'bg-emerald-500/20' :
                    step.status === 'running' ? 'bg-cyan-500/20' : 'bg-gray-500/20'
                  }`}>
                    {step.status === 'running' ? (
                      <Loader2 size={14} className="text-cyan-400 animate-spin" />
                    ) : step.status === 'complete' ? (
                      <CheckCircle2 size={14} className="text-emerald-400" />
                    ) : (
                      <Icon size={14} className={mutedText} />
                    )}
                  </div>
                  <span className="text-xs font-medium">Step {step.id}</span>
                </div>
                <p className="text-sm font-medium">{step.name}</p>
                <p className={`text-xs ${mutedText} mt-1`}>{step.duration}</p>
              </div>
            );
          })}
        </div>
        {/* Progress Bar */}
        <div className="mt-4">
          <div className={`h-2 rounded-full ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-1000"
              style={{ width: '62.5%' }}
            />
          </div>
          <p className={`text-xs ${mutedText} mt-1 text-right`}>5/8 steps complete</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Views Chart */}
        <div className={`lg:col-span-2 p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
          <h3 className="text-sm font-semibold mb-4">{t.views24h}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeData}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
              <XAxis dataKey="time" tick={{ fill: chartText, fontSize: 10 }} interval={3} />
              <YAxis tick={{ fill: chartText, fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#111827' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: theme === 'dark' ? '#fff' : '#000',
                }}
              />
              <Area type="monotone" dataKey="views" stroke="#06b6d4" fill="url(#viewsGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
          <h3 className="text-sm font-semibold mb-4">{t.platformDist}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={platformData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {platformData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#111827' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: theme === 'dark' ? '#fff' : '#000',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {platformData.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className={mutedText}>{p.name}</span>
                </div>
                <span className="font-medium">{p.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Engagement Chart + Recent Fixes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Engagement */}
        <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
          <h3 className="text-sm font-semibold mb-4">{t.engagement}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={timeData.slice(0, 12)}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
              <XAxis dataKey="time" tick={{ fill: chartText, fontSize: 10 }} interval={1} />
              <YAxis tick={{ fill: chartText, fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#111827' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: theme === 'dark' ? '#fff' : '#000',
                }}
              />
              <Bar dataKey="engagement" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Fixes */}
        <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
          <div className="flex items-center gap-2 mb-4">
            <GitBranch size={16} className="text-cyan-400" />
            <h3 className="text-sm font-semibold">{t.recentFixes}</h3>
          </div>
          <div className="space-y-3">
            {recentFixes.map((fix) => (
              <div key={fix.id} className={`flex items-start gap-3 p-3 rounded-xl ${
                theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
              }`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  fix.status === 'fixed' ? 'bg-emerald-500/20' : 'bg-orange-500/20'
                }`}>
                  {fix.status === 'fixed'
                    ? <CheckCircle2 size={14} className="text-emerald-400" />
                    : <AlertTriangle size={14} className="text-orange-400" />
                  }
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{fix.issue}</p>
                  <p className={`text-[10px] ${mutedText} mt-0.5`}>
                    {fix.repo} • {fix.time}
                  </p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  fix.status === 'fixed'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-orange-500/20 text-orange-400'
                }`}>
                  {fix.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Resources */}
      <div className={`p-5 rounded-2xl border ${cardBg} backdrop-blur-xl`}>
        <h3 className="text-sm font-semibold mb-4">Cloud Resource Utilization</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'GitHub Actions', used: '1,247', total: '2,000', unit: 'min/mo', pct: 62, icon: GitBranch },
            { label: 'Supabase DB', used: '312', total: '500', unit: 'MB', pct: 62, icon: HardDrive },
            { label: 'HF Inference', used: '847', total: '∞', unit: 'calls', pct: 34, icon: Cpu },
            { label: 'Vercel Edge', used: '89', total: '100', unit: 'GB', pct: 89, icon: Wifi },
          ].map((res) => (
            <div key={res.label} className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2 mb-2">
                <res.icon size={14} className="text-cyan-400" />
                <span className="text-xs font-medium">{res.label}</span>
              </div>
              <p className="text-lg font-bold">{res.used}<span className={`text-xs font-normal ${mutedText}`}>/{res.total} {res.unit}</span></p>
              <div className={`h-1.5 rounded-full mt-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <div
                  className={`h-full rounded-full transition-all ${res.pct > 80 ? 'bg-red-500' : res.pct > 60 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(res.pct, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
