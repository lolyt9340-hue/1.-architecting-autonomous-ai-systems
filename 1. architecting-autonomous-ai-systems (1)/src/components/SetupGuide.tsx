import { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronRight, ExternalLink, Copy, Check } from 'lucide-react';
import type { Theme, Lang } from '../App';

interface Props {
  theme: Theme;
  lang: Lang;
}

interface Step {
  id: number;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  details: string[];
  link?: string;
}

const steps: Step[] = [
  {
    id: 1,
    title: 'Create GitHub Account & Repositories',
    titleHi: 'GitHub खाता और रिपॉजिटरी बनाएं',
    description: 'Create a new GitHub account (use TempMail for privacy). Create repos: vayu-video-architect, vayu-omni-dev, vayu-dashboard.',
    descriptionHi: 'एक नया GitHub खाता बनाएं (गोपनीयता के लिए TempMail का उपयोग करें)। रिपॉजिटरी बनाएं।',
    details: [
      'Visit github.com and sign up with a TempMail address',
      'Create repository: vayu-video-architect (public)',
      'Create repository: vayu-omni-dev (private)',
      'Create repository: vayu-dashboard (private)',
      'Generate a Personal Access Token (Settings > Developer > PAT) with scopes: repo, workflow, read:org',
      'Save the PAT — you will use it as GH_PAT secret',
    ],
    link: 'https://github.com',
  },
  {
    id: 2,
    title: 'Setup Supabase Project',
    titleHi: 'Supabase प्रोजेक्ट सेटअप करें',
    description: 'Create a free Supabase project. Run the SQL schema from the Code Vault. Enable RLS on all tables.',
    descriptionHi: 'एक मुफ्त Supabase प्रोजेक्ट बनाएं। कोड वॉल्ट से SQL स्कीमा चलाएं।',
    details: [
      'Visit supabase.com and create a free project',
      'Go to SQL Editor and paste the schema from Code Vault > supabase/schema.sql',
      'Run the SQL to create all tables and RLS policies',
      'Copy your Project URL (Settings > API) — this is SUPABASE_URL',
      'Copy your anon key — this is SUPABASE_KEY',
      'Copy your service_role key — this is SUPABASE_SERVICE_KEY',
      'Enable pg_cron extension in Database > Extensions',
    ],
    link: 'https://supabase.com',
  },
  {
    id: 3,
    title: 'Get API Keys (4 per provider)',
    titleHi: 'API कुंजियाँ प्राप्त करें (प्रत्येक प्रदाता से 4)',
    description: 'Sign up for free tiers and generate 4 API keys each for Gemini, DeepSeek, and Hugging Face.',
    descriptionHi: 'मुफ्त टियर के लिए साइन अप करें और प्रत्येक के लिए 4 API कुंजियाँ बनाएं।',
    details: [
      'Google AI Studio: Create 4 Gemini API keys (aistudio.google.com)',
      'DeepSeek: Create 4 API keys (platform.deepseek.com)',
      'Hugging Face: Create 4 access tokens (huggingface.co/settings/tokens)',
      'Format as comma-separated: KEY1,KEY2,KEY3,KEY4',
      'These will be stored in GitHub Secrets for rotation',
    ],
  },
  {
    id: 4,
    title: 'Configure GitHub Secrets',
    titleHi: 'GitHub सीक्रेट कॉन्फ़िगर करें',
    description: 'Add all API keys and tokens as encrypted secrets in your GitHub repository settings.',
    descriptionHi: 'सभी API कुंजियाँ और टोकन को GitHub रिपॉजिटरी सेटिंग्स में एन्क्रिप्टेड सीक्रेट के रूप में जोड़ें।',
    details: [
      'Go to repo Settings > Secrets and variables > Actions',
      'Add SUPABASE_URL, SUPABASE_KEY, SUPABASE_SERVICE_KEY',
      'Add GEMINI_KEYS (comma-separated 4 keys)',
      'Add DEEPSEEK_KEYS (comma-separated 4 keys)',
      'Add HF_KEYS (comma-separated 4 keys)',
      'Add GH_PAT (your Personal Access Token)',
      'Add all social media tokens (YOUTUBE_TOKEN, INSTAGRAM_TOKEN, etc.)',
      'Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID',
    ],
  },
  {
    id: 5,
    title: 'Setup Social Media API Access',
    titleHi: 'सोशल मीडिया API एक्सेस सेटअप करें',
    description: 'Create developer accounts and OAuth credentials for all 5 platforms.',
    descriptionHi: 'सभी 5 प्लेटफ़ॉर्म के लिए डेवलपर खाते और OAuth क्रेडेंशियल बनाएं।',
    details: [
      'YouTube: Enable YouTube Data API v3 in Google Cloud Console. Create OAuth 2.0 credentials.',
      'Instagram: Create Meta Business account. Get Instagram Graph API token via Facebook Developer.',
      'X (Twitter): Apply for X Developer account. Create app with Read+Write permissions.',
      'Facebook: Create Facebook App in Meta Developer portal. Get Page access token.',
      'TikTok: Apply for TikTok Developer account. Create app for Content Posting API.',
      'Store all tokens in GitHub Secrets',
    ],
  },
  {
    id: 6,
    title: 'Deploy Dashboard to Vercel',
    titleHi: 'Vercel पर डैशबोर्ड डिप्लॉय करें',
    description: 'Push the dashboard code to GitHub and import into Vercel for automatic deployment.',
    descriptionHi: 'डैशबोर्ड कोड को GitHub पर पुश करें और स्वचालित डिप्लॉयमेंट के लिए Vercel में इम्पोर्ट करें।',
    details: [
      'Push this dashboard code to your vayu-dashboard repo',
      'Visit vercel.com and sign up (free Hobby tier)',
      'Import your vayu-dashboard repo',
      'Add environment variables: SUPABASE_URL, SUPABASE_KEY',
      'Deploy — your dashboard will be live at https://your-project.vercel.app',
    ],
    link: 'https://vercel.com',
  },
  {
    id: 7,
    title: 'Setup n8n Cloud Workflow',
    titleHi: 'n8n क्लाउड वर्कफ़्लो सेटअप करें',
    description: 'Sign up for n8n cloud free tier and import the Omni-Dev workflow JSON.',
    descriptionHi: 'n8n क्लाउड मुफ्त टियर के लिए साइन अप करें और ओमनी-डेव वर्कफ़्लो JSON इम्पोर्ट करें।',
    details: [
      'Visit n8n.io and sign up for free cloud account',
      'Create a new workflow',
      'Import the JSON from Code Vault > n8n/omni-dev-workflow.json',
      'Configure credentials: GitHub PAT header, Gemini query auth, Supabase API',
      'Set the webhook URL in your GitHub repo webhook settings',
      'Activate the workflow',
    ],
    link: 'https://n8n.io',
  },
  {
    id: 8,
    title: 'Setup Monitoring & Alerts',
    titleHi: 'मॉनिटरिंग और अलर्ट सेटअप करें',
    description: 'Configure UptimeRobot for health checks and Telegram bot for instant alerts.',
    descriptionHi: 'हेल्थ चेक के लिए UptimeRobot और तत्काल अलर्ट के लिए Telegram बोट कॉन्फ़िगर करें।',
    details: [
      'Create a Telegram bot via @BotFather — save the token',
      'Get your Telegram chat ID via @userinfobot',
      'Sign up at uptimerobot.com (free tier: 50 monitors)',
      'Create a monitor pointing to your Vercel dashboard /api/health endpoint',
      'Set check interval to 5 minutes',
      'Add Telegram alert contact in UptimeRobot settings',
    ],
  },
  {
    id: 9,
    title: 'Activate GitHub Actions Cron',
    titleHi: 'GitHub Actions क्रोन सक्रिय करें',
    description: 'Push the workflow files and enable GitHub Actions to run the video pipeline every 6 hours.',
    descriptionHi: 'वर्कफ़्लो फ़ाइलें पुश करें और हर 6 घंटे में वीडियो पाइपलाइन चलाने के लिए GitHub Actions सक्षम करें।',
    details: [
      'Copy .github/workflows/video-architect.yml to your vayu-video-architect repo',
      'Copy .github/workflows/omni-dev-trigger.yml to all repos',
      'Copy all Python scripts to the scripts/ directory',
      'Push to GitHub — Actions will trigger automatically on the next cron schedule',
      'Monitor the first run in the Actions tab',
    ],
  },
  {
    id: 10,
    title: 'Monitor & Scale',
    titleHi: 'मॉनिटर और स्केल करें',
    description: 'Watch your autonomous empire run. Check dashboard daily. Scale what works.',
    descriptionHi: 'अपने स्वायत्त साम्राज्य को चलते देखें। दैनिक डैशबोर्ड चेक करें।',
    details: [
      'Check dashboard daily for pipeline status and analytics',
      'Monitor GitHub Actions usage (2000 min/mo free limit)',
      'Review Omni-Dev fix history for recurring issues',
      'A/B test video styles based on analytics feedback loop',
      'Scale winning content patterns — the RLHF loop handles this automatically',
      'Reinvest revenue into paid tiers when profitable',
    ],
  },
];

export default function SetupGuide({ theme, lang }: Props) {
  const [expandedStep, setExpandedStep] = useState<number | null>(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  const toggleComplete = (id: number) => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const progress = Math.round((completedSteps.size / steps.length) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold">
          {lang === 'en' ? 'Setup Guide' : 'सेटअप गाइड'}
        </h2>
        <p className={`text-sm ${mutedText} mt-1`}>
          {lang === 'en'
            ? 'Complete step-by-step instructions to deploy your autonomous AI empire'
            : 'अपने स्वायत्त AI साम्राज्य को तैनात करने के लिए पूर्ण चरण-दर-चरण निर्देश'}
        </p>
      </div>

      {/* Progress */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">
            {lang === 'en' ? 'Setup Progress' : 'सेटअप प्रगति'}
          </span>
          <span className="text-sm font-bold text-cyan-400">{progress}%</span>
        </div>
        <div className={`h-3 rounded-full ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className={`text-xs ${mutedText} mt-2`}>
          {completedSteps.size} / {steps.length} {lang === 'en' ? 'steps completed' : 'चरण पूर्ण'}
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step) => {
          const isExpanded = expandedStep === step.id;
          const isComplete = completedSteps.has(step.id);
          return (
            <div key={step.id} className={`rounded-2xl border ${cardBg} overflow-hidden transition-all ${
              isComplete ? 'ring-1 ring-emerald-500/20' : ''
            }`}>
              <div
                className="flex items-start gap-4 p-4 cursor-pointer"
                onClick={() => setExpandedStep(isExpanded ? null : step.id)}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); toggleComplete(step.id); }}
                  className="mt-0.5 flex-shrink-0"
                >
                  {isComplete
                    ? <CheckCircle2 size={22} className="text-emerald-400" />
                    : <Circle size={22} className={mutedText} />
                  }
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                      theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {step.id.toString().padStart(2, '0')}
                    </span>
                    <h3 className={`text-sm font-semibold ${isComplete ? 'line-through opacity-60' : ''}`}>
                      {lang === 'en' ? step.title : step.titleHi}
                    </h3>
                  </div>
                  <p className={`text-xs ${mutedText} mt-1 ${isComplete ? 'line-through opacity-60' : ''}`}>
                    {lang === 'en' ? step.description : step.descriptionHi}
                  </p>
                </div>
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </div>
              {isExpanded && (
                <div className={`px-4 pb-4 ml-10 space-y-2`}>
                  {step.details.map((detail, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <span className="text-cyan-400 mt-0.5">▸</span>
                      <span className={mutedText}>{detail}</span>
                    </div>
                  ))}
                  {step.link && (
                    <a
                      href={step.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline mt-2"
                    >
                      <ExternalLink size={12} />
                      {step.link}
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Deploy Command */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <h3 className="text-sm font-semibold mb-3">
          {lang === 'en' ? 'Quick Deploy (Copy & Run)' : 'त्वरित तैनाती (कॉपी और चलाएं)'}
        </h3>
        <div className={`${theme === 'dark' ? 'bg-gray-950' : 'bg-gray-900'} rounded-xl p-4 relative`}>
          <button
            onClick={() => {
              navigator.clipboard.writeText('git clone https://github.com/your-username/vayu-dashboard.git && cd vayu-dashboard && npm install && npm run build && vercel deploy --prod');
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} className="text-gray-400" />}
          </button>
          <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap">
{`# Clone and deploy in one command
git clone https://github.com/your-username/vayu-dashboard.git
cd vayu-dashboard
npm install
npm run build
vercel deploy --prod`}
          </pre>
        </div>
      </div>
    </div>
  );
}
