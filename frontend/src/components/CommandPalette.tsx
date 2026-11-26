import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileCode2,
  Send,
  ShieldCheck,
  Sparkles,
  PlusCircle,
  Search,
  X,
  Command,
} from 'lucide-react';

interface CommandItem {
  id: string;
  label: string;
  category: 'Navigation' | 'Quick Actions';
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const commands: CommandItem[] = [
    {
      id: 'nav-dashboard',
      label: 'Go to Dashboard & Live Analytics',
      category: 'Navigation',
      shortcut: 'G D',
      icon: <LayoutDashboard className="w-4 h-4 text-indigo-500" />,
      action: () => navigate('/'),
    },
    {
      id: 'nav-campaigns',
      label: 'Go to Campaigns & Dispatch Feed',
      category: 'Navigation',
      shortcut: 'G C',
      icon: <Send className="w-4 h-4 text-emerald-500" />,
      action: () => navigate('/campaigns'),
    },
    {
      id: 'nav-templates',
      label: 'Go to Visual Template Studio',
      category: 'Navigation',
      shortcut: 'G T',
      icon: <FileCode2 className="w-4 h-4 text-purple-500" />,
      action: () => navigate('/templates'),
    },
    {
      id: 'nav-contacts',
      label: 'Go to Audience & Contacts',
      category: 'Navigation',
      shortcut: 'G A',
      icon: <Users className="w-4 h-4 text-sky-500" />,
      action: () => navigate('/contacts'),
    },
    {
      id: 'nav-admin',
      label: 'Go to Admin Audit Logs & Users',
      category: 'Navigation',
      shortcut: 'G M',
      icon: <ShieldCheck className="w-4 h-4 text-amber-500" />,
      action: () => navigate('/admin'),
    },
    {
      id: 'act-ai-template',
      label: 'Draft New Email with AI Builder',
      category: 'Quick Actions',
      shortcut: 'N T',
      icon: <Sparkles className="w-4 h-4 text-fuchsia-500" />,
      action: () => navigate('/templates?ai=true'),
    },
    {
      id: 'act-new-campaign',
      label: 'Launch or Schedule New Campaign',
      category: 'Quick Actions',
      shortcut: 'N C',
      icon: <PlusCircle className="w-4 h-4 text-indigo-600" />,
      action: () => navigate('/campaigns?new=true'),
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery('');
        setSelectedIndex(0);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].action();
      setOpen(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-slate-900/90 px-4 py-2.5 text-xs font-medium text-white shadow-xl backdrop-blur-md border border-slate-700 hover:bg-indigo-600 transition-all"
        title="Open Quick Command Palette"
      >
        <Command className="w-3.5 h-3.5 text-indigo-300" />
        <span>Quick Actions</span>
        <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-600">
          Ctrl + K
        </kbd>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 pt-24 px-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-slate-100 px-4 py-3.5">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyNavigation}
            placeholder="Type a command or search pages (e.g., AI, Campaign, Contacts)..."
            className="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">No matching commands found.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  item.action();
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                  idx === selectedIndex ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm border border-slate-100">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className="text-[11px] text-slate-400">{item.category}</div>
                  </div>
                </div>
                {item.shortcut && (
                  <kbd className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-500 border border-slate-200">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};