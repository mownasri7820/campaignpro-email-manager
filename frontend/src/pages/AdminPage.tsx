import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminPage() {
  const [data, setData] = useState<any>(null);

  const loadOverview = async () => {
    const res = await api.get('/admin/overview');
    setData(res.data);
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const toggleUser = async (id: string) => {
    await api.patch(`/admin/users/${id}/toggle-status`);
    loadOverview();
  };

  if (!data) return <div>Loading Admin Dashboard...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Control Center</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <div className="text-sm text-slate-500">Registered Users</div>
          <div className="text-3xl font-bold text-indigo-600 mt-1">{data.totalUsers}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <div className="text-sm text-slate-500">Platform Campaigns</div>
          <div className="text-3xl font-bold text-emerald-600 mt-1">{data.totalCampaigns}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <div className="text-sm text-slate-500">Total Emails Dispatched</div>
          <div className="text-3xl font-bold text-amber-600 mt-1">{data.totalEmailsSent}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-8">
        <div className="p-4 font-semibold border-b">User Management</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Control</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u: any) => (
              <tr key={u.id} className="border-t">
                <td className="p-3.5 font-medium">{u.name}</td>
                <td className="p-3.5">{u.email}</td>
                <td className="p-3.5 text-xs font-mono">{u.role}</td>
                <td className="p-3.5">{u.active ? 'Active' : 'Suspended'}</td>
                <td className="p-3.5 text-right">
                  <button onClick={() => toggleUser(u.id)} className="px-3 py-1 rounded text-xs bg-slate-800 text-white cursor-pointer">
                    {u.active ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="font-semibold mb-3">Recent System Activity Audit Log</div>
        <div className="space-y-2 text-xs">
          {data.activityLogs.map((log: any) => (
            <div key={log.id} className="flex justify-between border-b pb-1.5 text-slate-600">
              <span><strong>[{log.action}]</strong> {log.details} ({log.userEmail || log.userId})</span>
              <span>{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
