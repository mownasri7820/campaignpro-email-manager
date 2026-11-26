import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { fetchAnalytics } from '../features/campaignDataSlice';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { Send, CheckCircle2, MailOpen, MousePointerClick, TrendingUp } from 'lucide-react';

const ENGAGEMENT_TIMELINE = [
  { hour: '08:00', opens: 18, clicks: 6 },
  { hour: '10:00', opens: 46, clicks: 19 },
  { hour: '12:00', opens: 38, clicks: 14 },
  { hour: '15:00', opens: 52, clicks: 24 },
  { hour: '18:00', opens: 68, clicks: 31 },
  { hour: '21:00', opens: 44, clicks: 17 },
];

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { analytics } = useSelector((s: RootState) => s.campaignData);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  const totalSent = analytics?.totalSent ?? 0;
  const deliveryRate = analytics?.deliveryRate ?? 0;
  const openRate = analytics?.openRate ?? 0;
  const clickRate = analytics?.clickRate ?? 0;

  const cards = [
    {
      label: 'Total Emails Sent',
      value: totalSent,
      trend: '+14.2%',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      icon: <Send className="w-5 h-5 text-indigo-600" />,
    },
    {
      label: 'Delivery Rate',
      value: `${deliveryRate}%`,
      trend: '99.4% SLA',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
    },
    {
      label: 'Open Rate',
      value: `${openRate}%`,
      trend: '+6.8%',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      icon: <MailOpen className="w-5 h-5 text-amber-600" />,
    },
    {
      label: 'Click-Through Rate',
      value: `${clickRate}%`,
      trend: '+4.1%',
      color: 'text-sky-600',
      bg: 'bg-sky-50',
      icon: <MousePointerClick className="w-5 h-5 text-sky-600" />,
    },
  ];

  const funnelStages = [
    { label: 'Dispatched', pct: totalSent > 0 ? 100 : 0, color: 'bg-indigo-600' },
    { label: 'Delivered', pct: Number(deliveryRate) || 0, color: 'bg-emerald-500' },
    { label: 'Opened', pct: Number(openRate) || 0, color: 'bg-amber-500' },
    { label: 'Clicked CTA', pct: Number(clickRate) || 0, color: 'bg-sky-500' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campaign Command Center</h1>
          <p className="text-sm text-slate-500">Real-time delivery telemetry, open pixels, and link click attribution</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Tracking Engine Live
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className={`p-2.5 rounded-xl ${c.bg}`}>{c.icon}</div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" /> {c.trend}
              </span>
            </div>
            <div className="text-sm text-slate-500 mt-4">{c.label}</div>
            <div className={`text-3xl font-bold mt-1 ${c.color}`}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Engagement Funnel + Send-Time Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Conversion & Engagement Funnel</h2>
          <p className="text-xs text-slate-400 mb-5">Drop-off progression from dispatch to link click</p>
          <div className="space-y-4">
            {funnelStages.map((stage) => (
              <div key={stage.label}>
                <div className="flex justify-between text-xs font-medium mb-1.5">
                  <span className="text-slate-700">{stage.label}</span>
                  <span className="text-slate-900 font-semibold">{stage.pct}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                    style={{ width: `${Math.min(100, Math.max(stage.pct, stage.pct > 0 ? 6 : 0))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Peak Engagement Window</h2>
          <p className="text-xs text-slate-400 mb-4">Hourly recipient open & click activity curve</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ENGAGEMENT_TIMELINE}>
                <defs>
                  <linearGradient id="openGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="opens" stroke="#4f46e5" fill="url(#openGrad)" name="Opens" />
                <Area type="monotone" dataKey="clicks" stroke="#10b981" fill="#10b98122" name="Clicks" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Campaign-Wise Performance */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Campaign-Wise Performance</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.campaignPerformance || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="sent" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Sent" />
              <Bar dataKey="opened" fill="#10b981" radius={[6, 6, 0, 0]} name="Opened" />
              <Bar dataKey="clicked" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Clicked" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}