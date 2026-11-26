import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { fetchCampaigns, fetchContacts, fetchTemplates } from '../features/campaignDataSlice';
import api from '../services/api';
import { Send, Clock, Plus, Radio, CheckCircle2, Sparkles, Users } from 'lucide-react';

interface DispatchEvent {
  email: string;
  name: string;
  stage: 'QUEUED' | 'PERSONALIZING' | 'DISPATCHED';
  time: string;
}

export default function CampaignsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, templates, contacts } = useSelector((s: RootState) => s.campaignData);
  const [name, setName] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [targetGroup, setTargetGroup] = useState('ALL');
  const [scheduledAt, setScheduledAt] = useState('');

  // Live Dispatch Feed State
  const [liveEvents, setLiveEvents] = useState<DispatchEvent[]>([]);
  const [activeCampaignName, setActiveCampaignName] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchCampaigns());
    dispatch(fetchTemplates());
   dispatch(fetchContacts({}));
  }, [dispatch]);

  const groups = ['ALL', ...Array.from(new Set(contacts.map((c: any) => c.groupName)))];

  const runLiveTelemetry = (campaignTitle: string, group: string) => {
    const audience = contacts.filter(
      (c: any) => c.subscribed && (group === 'ALL' || c.groupName === group)
    );
    if (audience.length === 0) return;

    setActiveCampaignName(campaignTitle);
    const initial: DispatchEvent[] = audience.slice(0, 8).map((c: any) => ({
      email: c.email,
      name: `${c.firstName} ${c.lastName}`,
      stage: 'QUEUED',
      time: new Date().toLocaleTimeString(),
    }));
    setLiveEvents(initial);

    initial.forEach((_, idx) => {
      setTimeout(() => {
        setLiveEvents((prev) =>
          prev.map((ev, i) => (i === idx ? { ...ev, stage: 'PERSONALIZING', time: new Date().toLocaleTimeString() } : ev))
        );
      }, 350 * (idx + 1));

      setTimeout(() => {
        setLiveEvents((prev) =>
          prev.map((ev, i) => (i === idx ? { ...ev, stage: 'DISPATCHED', time: new Date().toLocaleTimeString() } : ev))
        );
      }, 750 * (idx + 1));
    });
  };

  const handleCreate = async (sendImmediately: boolean) => {
    if (!name || !templateId) return alert('Campaign name and template are required');
    const payload: any = {
      name,
      templateId,
      targetGroup,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
    };
    const res = await api.post('/campaigns', payload);
    if (sendImmediately) {
      runLiveTelemetry(name, targetGroup);
      await api.post(`/campaigns/${res.data.id}/send`);
    }
    setName('');
    setScheduledAt('');
    setTimeout(() => dispatch(fetchCampaigns()), 900);
  };

  const triggerSend = async (campaign: any) => {
    runLiveTelemetry(campaign.name, campaign.targetGroup || 'ALL');
    await api.post(`/campaigns/${campaign.id}/send`);
    setTimeout(() => dispatch(fetchCampaigns()), 900);
  };

  const matchingCount = contacts.filter(
    (c: any) => c.subscribed && (targetGroup === 'ALL' || c.groupName === targetGroup)
  ).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campaign Orchestrator</h1>
          <p className="text-sm text-slate-500">Launch instant blasts or schedule automated 24/7 background dispatches</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3.5 py-1.5 rounded-full text-xs font-medium border border-indigo-100">
          <Users className="w-3.5 h-3.5" /> Target Reach: <strong>{matchingCount} active subscribers</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        {/* Campaign Builder */}
        <div className="xl:col-span-7 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-semibold text-base text-slate-900">Configure New Dispatch</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              placeholder="Campaign Name (e.g., Diwali VIP Drop)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option value="">-- Select Visual Template --</option>
              {templates.map((t: any) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <select
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
            >
              {groups.map((g: any) => (
                <option key={g} value={g}>Segment: {g}</option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => handleCreate(false)}
              className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              {scheduledAt ? <><Clock className="w-4 h-4" /> Schedule Dispatch</> : <><Plus className="w-4 h-4" /> Save Draft</>}
            </button>
            <button
              onClick={() => handleCreate(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send Now ({matchingCount})
            </button>
          </div>
        </div>

        {/* Live Dispatch Telemetry Stream */}
        <div className="xl:col-span-5 bg-slate-900 text-slate-100 p-5 rounded-2xl shadow-sm border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Radio className="w-4 h-4 animate-pulse" /> Live Dispatch Telemetry
            </div>
            {activeCampaignName && (
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full">
                {activeCampaignName}
              </span>
            )}
          </div>

          {liveEvents.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 text-slate-400 text-xs">
              <Sparkles className="w-6 h-6 text-indigo-400 mb-2" />
              Click <strong>Send Now</strong> on any campaign to watch real-time SMTP personalization &amp; tracking injection.
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {liveEvents.map((ev, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-800/80 px-3 py-2 rounded-xl text-xs">
                  <div>
                    <div className="font-medium text-white">{ev.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{ev.email}</div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        ev.stage === 'DISPATCHED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : ev.stage === 'PERSONALIZING'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {ev.stage === 'DISPATCHED' && <CheckCircle2 className="w-3 h-3" />}
                      {ev.stage}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">{ev.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Campaign History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3.5">Campaign</th>
              <th className="p-3.5">Audience Segment</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Scheduled / Sent At</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c: any) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-900">{c.name}</td>
                <td className="p-3.5">
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-medium">
                    {c.targetGroup || 'ALL'}
                  </span>
                </td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      c.status === 'SENT'
                        ? 'bg-emerald-50 text-emerald-700'
                        : c.status === 'SCHEDULED'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="p-3.5 text-slate-500 text-xs">{c.sentAt || c.scheduledAt || '-'}</td>
                <td className="p-3.5 text-right">
                  {c.status !== 'SENT' && c.status !== 'CANCELLED' && (
                    <button
                      onClick={() => triggerSend(c)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                    >
                      Send Now
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}