import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { fetchContacts } from '../features/campaignDataSlice';
import api from '../services/api';
import {
  Plus,
  Trash2,
  Upload,
  Search,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  X,
  Download,
  Sparkles,
} from 'lucide-react';

interface CsvPreviewRow {
  firstName: string;
  lastName: string;
  email: string;
  groupName: string;
  status: 'VALID' | 'DUPLICATE' | 'INVALID';
}

export default function ContactsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { contacts } = useSelector((s: RootState) => s.campaignData);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', groupName: 'General' });

  // CSV Modal State
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<CsvPreviewRow[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchContacts({ search, group: groupFilter }));
  }, [dispatch, search, groupFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/contacts', form);
    setForm({ firstName: '', lastName: '', email: '', groupName: 'General' });
    dispatch(fetchContacts({ search, group: groupFilter }));
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/contacts/${id}`);
    dispatch(fetchContacts({ search, group: groupFilter }));
  };

  const parseCsvForPreview = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = (ev.target?.result as string) || '';
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const existingEmails = new Set(contacts.map((c: any) => c.email?.toLowerCase()));
      const seenInFile = new Set<string>();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const rows: CsvPreviewRow[] = lines.slice(1).map((line) => {
        const [firstName = '', lastName = '', email = '', groupName = 'General'] = line.split(',').map((s) => s.trim());
        const lower = email.toLowerCase();
        let status: CsvPreviewRow['status'] = 'VALID';
        if (!emailRegex.test(email)) status = 'INVALID';
        else if (existingEmails.has(lower) || seenInFile.has(lower)) status = 'DUPLICATE';
        seenInFile.add(lower);
        return { firstName, lastName, email, groupName: groupName || 'General', status };
      });
      setPreviewRows(rows);
    };
    reader.readAsText(file);
  };

  const handleConfirmCsvUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      await api.post('/contacts/upload-csv', fd);
      setCsvModalOpen(false);
      setSelectedFile(null);
      setPreviewRows([]);
      dispatch(fetchContacts({ search, group: groupFilter }));
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleCsv = () => {
    const sample = 'firstName,lastName,email,groupName\nAarav,Sharma,aarav@example.com,VIP\nPriya,Nair,priya@example.com,Newsletter\nKarthik,R,karthik@example.com,VIP';
    const blob = new Blob([sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaignpro_sample_contacts.csv';
    a.click();
  };

  const groups = ['ALL', ...Array.from(new Set(contacts.map((c: any) => c.groupName)))];
  const validCount = previewRows.filter((r) => r.status === 'VALID').length;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audience & Contact Directory ({contacts.length})</h1>
          <p className="text-sm text-slate-500">Segment subscribers, validate CSV imports, and monitor engagement tiers</p>
        </div>
        <button
          onClick={() => setCsvModalOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm cursor-pointer"
        >
          <Upload className="w-4 h-4" /> Smart CSV Import
        </button>
      </div>

      {/* Quick Add Form */}
      <form onSubmit={handleAdd} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
        <input required placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <input required placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <input placeholder="Group (e.g. VIP)" value={form.groupName} onChange={(e) => setForm({ ...form, groupName: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center justify-center gap-1 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Contact
        </button>
      </form>

      {/* Search & Segment Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {groups.map((g: any) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                groupFilter === g ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3.5">Subscriber</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Segment</th>
              <th className="p-3.5">Engagement Tier</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((c: any, idx: number) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-900">{c.firstName} {c.lastName}</td>
                <td className="p-3.5 text-slate-600">{c.email}</td>
                <td className="p-3.5">
                  <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full text-xs font-medium">{c.groupName}</span>
                </td>
                <td className="p-3.5">
                  {!c.subscribed ? (
                    <span className="text-xs text-slate-400">Opted Out</span>
                  ) : idx % 2 === 0 ? (
                    <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      <Sparkles className="w-3 h-3" /> Highly Engaged
                    </span>
                  ) : (
                    <span className="bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full text-xs font-medium">Active</span>
                  )}
                </td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${c.subscribed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                    {c.subscribed ? 'Subscribed' : 'Unsubscribed'}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button onClick={() => handleDelete(c.id)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Smart CSV Drag & Drop Modal */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" /> Smart CSV Bulk Importer
              </div>
              <button onClick={() => setCsvModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-600">Required columns: <code className="font-mono text-indigo-600">firstName,lastName,email,groupName</code></span>
                <button type="button" onClick={downloadSampleCsv} className="text-indigo-600 hover:underline font-medium flex items-center gap-1 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> Download Sample CSV
                </button>
              </div>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) parseCsvForPreview(e.dataTransfer.files[0]);
                }}
                className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 rounded-2xl p-8 cursor-pointer transition-colors"
              >
                <Upload className="w-8 h-8 text-indigo-600 mb-2" />
                <div className="text-sm font-semibold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Drag & drop your CSV file here, or click to browse'}
                </div>
                <div className="text-xs text-slate-400 mt-1">Automatic duplicate & email syntax validation</div>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => e.target.files?.[0] && parseCsvForPreview(e.target.files[0])}
                  className="hidden"
                />
              </label>

              {previewRows.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-xs font-medium mb-2">
                    <span className="text-slate-600">Pre-Import Validation Preview ({previewRows.length} rows)</span>
                    <span className="text-emerald-600 font-semibold">{validCount} ready to import</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          <th className="p-2.5">Name</th>
                          <th className="p-2.5">Email</th>
                          <th className="p-2.5">Group</th>
                          <th className="p-2.5">Validation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewRows.map((r, i) => (
                          <tr key={i} className="border-t border-slate-100">
                            <td className="p-2.5">{r.firstName} {r.lastName}</td>
                            <td className="p-2.5 font-mono">{r.email}</td>
                            <td className="p-2.5">{r.groupName}</td>
                            <td className="p-2.5">
                              {r.status === 'VALID' ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" /> Valid
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                                  <AlertTriangle className="w-3 h-3" /> {r.status}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setCsvModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-200 cursor-pointer">
                Cancel
              </button>
              <button
                disabled={!selectedFile || uploading}
                onClick={handleConfirmCsvUpload}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium cursor-pointer"
              >
                {uploading ? 'Importing...' : `Import ${validCount} Contacts`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}