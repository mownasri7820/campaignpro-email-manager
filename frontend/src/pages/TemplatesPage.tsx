import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../app/store';
import { fetchTemplates } from '../features/campaignDataSlice';
import api from '../services/api';
import {
  Sparkles,
  Save,
  Trash2,
  Monitor,
  Smartphone,
  Moon,
  Sun,
  LayoutTemplate,
  MousePointerClick,
  Columns2,
  TicketPercent,
  Share2,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

const DESIGN_BLOCKS = [
  {
    id: 'hero',
    label: 'Hero Banner',
    icon: <LayoutTemplate className="w-3.5 h-3.5 text-indigo-600" />,
    html: `<div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px 24px;border-radius:12px;text-align:center;color:#ffffff;margin-bottom:16px;">
  <span style="background:rgba(255,255,255,0.2);padding:4px 12px;border-radius:999px;font-size:11px;letter-spacing:1px;text-transform:uppercase;">Exclusive Update</span>
  <h1 style="margin:14px 0 8px;font-size:24px;font-weight:700;">Welcome, {{firstName}}!</h1>
  <p style="margin:0;font-size:14px;opacity:0.9;">Discover curated updates tailored for our {{groupName}} community.</p>
</div>`,
  },
  {
    id: 'cta',
    label: 'CTA Button',
    icon: <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />,
    html: `<div style="text-align:center;margin:24px 0;">
  <a href="https://campaignpro.app/offer" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:8px;font-weight:600;font-size:14px;box-shadow:0 4px 12px rgba(79,70,229,0.25);">Claim Your Access &rarr;</a>
</div>`,
  },
  {
    id: 'grid',
    label: '2-Col Features',
    icon: <Columns2 className="w-3.5 h-3.5 text-sky-600" />,
    html: `<table width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">
  <tr>
    <td width="48%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;vertical-align:top;">
      <strong style="color:#0f172a;font-size:14px;">&#9889; Instant Delivery</strong>
      <p style="color:#475569;font-size:12px;margin:6px 0 0;">Priority routing directly to your inbox.</p>
    </td>
    <td width="4%"></td>
    <td width="48%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;vertical-align:top;">
      <strong style="color:#0f172a;font-size:14px;">&#127873; VIP Rewards</strong>
      <p style="color:#475569;font-size:12px;margin:6px 0 0;">Member-only perks unlocked automatically.</p>
    </td>
  </tr>
</table>`,
  },
  {
    id: 'promo',
    label: 'Promo Box',
    icon: <TicketPercent className="w-3.5 h-3.5 text-amber-600" />,
    html: `<div style="border:2px dashed #6366f1;background:#eef2ff;border-radius:10px;padding:18px;text-align:center;margin:18px 0;">
  <div style="font-size:11px;text-transform:uppercase;color:#4f46e5;font-weight:700;letter-spacing:1px;">VIP Member Code</div>
  <div style="font-size:22px;font-weight:800;color:#1e1b4b;letter-spacing:3px;margin:6px 0;">PRO30VIP</div>
  <div style="font-size:12px;color:#4338ca;">Use at checkout for 30% off your next order</div>
</div>`,
  },
  {
    id: 'footer',
    label: 'Social Footer',
    icon: <Share2 className="w-3.5 h-3.5 text-purple-600" />,
    html: `<div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#64748b;">
  <p style="margin:0 0 8px;">Follow us: <a href="https://twitter.com" style="color:#4f46e5;text-decoration:none;">Twitter</a> &bull; <a href="https://linkedin.com" style="color:#4f46e5;text-decoration:none;">LinkedIn</a> &bull; <a href="https://instagram.com" style="color:#4f46e5;text-decoration:none;">Instagram</a></p>
  <p style="margin:0;">Sent to {{email}} &bull; {{groupName}} List</p>
</div>`,
  },
];

export default function TemplatesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const { templates } = useSelector((s: RootState) => s.campaignData);

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [htmlContent, setHtmlContent] = useState(
    `<div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;">\n  <p>Hi {{firstName}},</p>\n  <p>Welcome to our newsletter! Click any visual block above to build a rich layout.</p>\n</div>`
  );
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Device & Theme Preview Controls
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    dispatch(fetchTemplates());
  }, [dispatch]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/templates', { name, subject, htmlContent });
    setName('');
    setSubject('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
    dispatch(fetchTemplates());
  };

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    try {
      const res = await api.post('/templates/ai-generate', { topic: aiTopic });
      setSubject(res.data.subject);
      setHtmlContent(res.data.htmlContent);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/templates/${id}`);
    dispatch(fetchTemplates());
  };

  const insertBlock = (blockHtml: string) => {
    setHtmlContent((prev) => `${prev}\n${blockHtml}`);
  };

  const previewHtml = htmlContent
    .replace(/{{firstName}}/g, 'Mownasri')
    .replace(/{{lastName}}/g, 'K')
    .replace(/{{email}}/g, 'mownasri@example.com')
    .replace(/{{groupName}}/g, 'VIP');

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Visual Email Template Studio</h1>
          <p className="text-sm text-slate-500">Compose with AI, drag-free visual blocks, and multi-device dark mode previews</p>
        </div>
        {savedToast && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" /> Template saved to library!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-10">
        {/* Left Builder Panel */}
        <form onSubmit={handleSave} className="xl:col-span-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          {/* AI Assistant Bar */}
          <div className={`flex gap-2 p-3 rounded-xl border ${searchParams.get('ai') ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-200' : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100'}`}>
            <input
              placeholder="AI Prompt: e.g., Weekend Flash Sale 30% Off for VIPs"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleAiGenerate}
              disabled={aiLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" /> {aiLoading ? 'Drafting...' : 'AI Draft'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Template Name (e.g., VIP Launch)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <input
              required
              placeholder="Subject Line ({{firstName}} supported)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Visual Block Inserter */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              + Click to Insert Visual Block
            </div>
            <div className="flex flex-wrap gap-2">
              {DESIGN_BLOCKS.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => insertBlock(block.html)}
                  className="flex items-center gap-1.5 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  {block.icon}
                  {block.label}
                </button>
              ))}
            </div>
          </div>

          {/* Personalization Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {['{{firstName}}', '{{lastName}}', '{{email}}', '{{groupName}}'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setHtmlContent((prev) => prev + ' ' + tag)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded font-mono text-[11px] cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHtmlContent('')}
              className="text-xs text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Canvas
            </button>
          </div>

          <textarea
            rows={9}
            value={htmlContent}
            onChange={(e) => setHtmlContent(e.target.value)}
            className="w-full border border-slate-200 rounded-xl p-3.5 font-mono text-xs bg-slate-50/70 focus:bg-white focus:outline-none focus:border-indigo-500"
          />

          <button
            type="submit"
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Template
          </button>
        </form>

        {/* Right Multi-Device Live Preview Panel */}
        <div className="xl:col-span-6 bg-slate-100/80 p-5 rounded-2xl border border-slate-200 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Live Inbox Preview
              </span>
            </div>

            {/* Device & Theme Switchers */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${
                  device === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${
                  device === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="Mobile View (375px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-4 bg-slate-200 mx-0.5" />
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${
                  darkMode ? 'bg-slate-900 text-amber-300' : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="Toggle Email Dark Mode"
              >
                {darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex-1 flex justify-center items-start overflow-auto">
            <div
              className={`transition-all duration-300 rounded-2xl shadow-lg border overflow-hidden ${
                device === 'mobile' ? 'w-[375px]' : 'w-full'
              } ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}
            >
              <div className={`px-5 py-3.5 border-b text-xs ${darkMode ? 'border-slate-800 bg-slate-950/50' : 'border-slate-100 bg-slate-50/70'}`}>
                <div className="text-slate-400">To: <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>Mownasri K &lt;mownasri@example.com&gt;</span></div>
                <div className="font-semibold text-sm mt-1">
                  {subject.replace(/{{firstName}}/g, 'Mownasri') || '(No Subject Line Yet)'}
                </div>
              </div>
              <div className="p-5 prose max-w-none" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            </div>
          </div>
        </div>
      </div>

      {/* Saved Templates Grid */}
      <h2 className="text-lg font-semibold text-slate-900 mb-3">Saved Template Library ({templates.length})</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((t: any) => (
          <div key={t.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-colors flex justify-between items-start">
            <div
              className="cursor-pointer flex-1"
              onClick={() => {
                setName(t.name);
                setSubject(t.subject);
                setHtmlContent(t.htmlContent);
              }}
            >
              <div className="font-semibold text-slate-800">{t.name}</div>
              <div className="text-xs text-slate-500 mt-1 line-clamp-1">{t.subject}</div>
              <span className="inline-block mt-2 text-[11px] text-indigo-600 font-medium">Click to load into studio &rarr;</span>
            </div>
            <button onClick={() => handleDelete(t.id)} className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}