import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Network, Code2, Settings, Shield, BookOpen,
  Menu, X, Zap, Moon, Sun, Globe
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import ArchitectureMap from './components/ArchitectureMap';
import CodeViewer from './components/CodeViewer';
import SetupGuide from './components/SetupGuide';
import KillSwitch from './components/KillSwitch';
import ApiKeyMonitor from './components/ApiKeyMonitor';

export type Theme = 'dark' | 'light';
export type Lang = 'en' | 'hi';
export type Tab = 'dashboard' | 'architecture' | 'code' | 'setup' | 'killswitch' | 'apikeys';

const translations = {
  en: {
    title: 'VAYU.ai',
    subtitle: 'Autonomous AI Empire',
    dashboard: 'Dashboard',
    architecture: 'Architecture',
    code: 'Code Vault',
    setup: 'Setup Guide',
    killswitch: 'Kill Switch',
    apikeys: 'API Keys',
    systemOnline: 'System Online',
    systemOffline: 'System Halted',
    version: 'V.∞',
  },
  hi: {
    title: 'VAYU.ai',
    subtitle: 'स्वायत्त AI साम्राज्य',
    dashboard: 'डैशबोर्ड',
    architecture: 'वास्तुकला',
    code: 'कोड वॉल्ट',
    setup: 'सेटअप गाइड',
    killswitch: 'किल स्विच',
    apikeys: 'API कुंजियाँ',
    systemOnline: 'सिस्टम ऑनलाइन',
    systemOffline: 'सिस्टम रुका हुआ',
    version: 'V.∞',
  },
};

export default function App() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('en');
  const [tab, setTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemActive, setSystemActive] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const t = translations[lang];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const navItems: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t.dashboard },
    { id: 'architecture', icon: <Network size={20} />, label: t.architecture },
    { id: 'code', icon: <Code2 size={20} />, label: t.code },
    { id: 'apikeys', icon: <Shield size={20} />, label: t.apikeys },
    { id: 'setup', icon: <BookOpen size={20} />, label: t.setup },
    { id: 'killswitch', icon: <Settings size={20} />, label: t.killswitch },
  ];

  const bg = theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50';
  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const cardBg = theme === 'dark' ? 'bg-gray-900/80' : 'bg-white';
  const borderColor = theme === 'dark' ? 'border-gray-800' : 'border-gray-200';

  return (
    <div className={`min-h-screen ${bg} ${textColor} transition-colors duration-300`}>
      {/* Mobile Header */}
      <div className={`lg:hidden flex items-center justify-between p-4 ${cardBg} border-b ${borderColor} sticky top-0 z-50 backdrop-blur-xl`}>
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1">
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg">{t.title}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
          >
            <Globe size={16} />
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 h-screen w-64 ${cardBg} border-r ${borderColor} z-40 transform transition-transform duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Zap size={22} className="text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                  {t.title}
                </h1>
                <p className="text-xs opacity-50">{t.version}</p>
              </div>
            </div>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} mb-6`}>
              {t.subtitle}
            </p>

            {/* System Status */}
            <div className={`p-3 rounded-xl mb-6 ${systemActive
              ? 'bg-emerald-500/10 border border-emerald-500/20'
              : 'bg-red-500/10 border border-red-500/20'
            }`}>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${systemActive ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                <span className={`text-xs font-medium ${systemActive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {systemActive ? t.systemOnline : t.systemOffline}
                </span>
              </div>
              <p className={`text-[10px] mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                {currentTime.toLocaleTimeString()} UTC
              </p>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setTab(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    tab === item.id
                      ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/20'
                      : theme === 'dark'
                        ? 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className={`absolute bottom-0 left-0 right-0 p-4 border-t ${borderColor}`}>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                  theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Globe size={12} />
                {lang === 'en' ? 'हिंदी' : 'English'}
              </button>
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                  theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen p-4 lg:p-8 max-w-full overflow-x-hidden">
          {tab === 'dashboard' && <Dashboard theme={theme} lang={lang} systemActive={systemActive} />}
          {tab === 'architecture' && <ArchitectureMap theme={theme} />}
          {tab === 'code' && <CodeViewer theme={theme} />}
          {tab === 'apikeys' && <ApiKeyMonitor theme={theme} />}
          {tab === 'setup' && <SetupGuide theme={theme} lang={lang} />}
          {tab === 'killswitch' && <KillSwitch theme={theme} systemActive={systemActive} setSystemActive={setSystemActive} />}
        </main>
      </div>
    </div>
  );
}
