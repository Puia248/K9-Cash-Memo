import React, { useMemo, useRef, useState } from 'react';
import { Download, Printer, Search, Share2, Trash2, Upload } from 'lucide-react';
import { Customer, MemoRecord } from '../types';
import {
  buildWhatsAppReceiptText,
  formatDisplayDate,
  formatINR,
  getItemDisplayName,
  getTodayISO,
} from '../utils/storage';

interface MemoHistoryProps {
  memos: MemoRecord[];
  customers: Customer[];
  onLoadMemo: (memo: MemoRecord) => void;
  onDeleteMemo: (id: string) => void;
  onImportBackup: (data: { memos?: MemoRecord[]; customers?: Customer[] }) => void;
}

export const MemoHistory: React.FC<MemoHistoryProps> = ({
  memos,
  customers,
  onLoadMemo,
  onDeleteMemo,
  onImportBackup,
}) => {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayISO = getTodayISO();

  const summary = useMemo(() => {
    const totalSales = memos.reduce((sum, m) => sum + m.grandTotal, 0);
    const todaySales = memos
      .filter((m) => m.date === todayISO)
      .reduce((sum, m) => sum + m.grandTotal, 0);
    const todayCount = memos.filter((m) => m.date === todayISO).length;
    return { totalSales, todaySales, todayCount };
  }, [memos, todayISO]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return memos;
    return memos.filter(
      (m) =>
        m.memoNumber.toLowerCase().includes(q) ||
        m.customerName.toLowerCase().includes(q) ||
        m.customerPhone.toLowerCase().includes(q) ||
        m.items.some((it) => getItemDisplayName(it).toLowerCase().includes(q))
    );
  }, [memos, query]);

  const handleShareMemo = (memo: MemoRecord) => {
    const text = buildWhatsAppReceiptText({
      memoNumber: memo.memoNumber,
      date: memo.date,
      customerName: memo.customerName,
      customerPhone: memo.customerPhone,
      items: memo.items,
      discount: memo.discount,
      paymentMode: memo.paymentMode,
      notes: memo.notes,
    });
    const cleanDigits = memo.customerPhone.replace(/[^\d]/g, '');
    const phoneParam =
      cleanDigits.length === 10
        ? `91${cleanDigits}`
        : cleanDigits.length > 10
        ? cleanDigits
        : '';
    const url = phoneParam
      ? `https://wa.me/${phoneParam}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'K9 DAIRY DELIGHTS',
      exportedAt: new Date().toISOString(),
      customers,
      memos,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `K9-Dairy-Backup-${todayISO}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded');
    window.setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        onImportBackup({
          memos: Array.isArray(parsed.memos) ? parsed.memos : undefined,
          customers: Array.isArray(parsed.customers) ? parsed.customers : undefined,
        });
        setStatusMsg('Backup restored');
        window.setTimeout(() => setStatusMsg(null), 2500);
      } catch {
        setStatusMsg('Invalid backup file');
        window.setTimeout(() => setStatusMsg(null), 2500);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="no-print max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-950">Memo History</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {memos.length} saved {memos.length === 1 ? 'bill' : 'bills'} stored offline
            {statusMsg && <span className="ml-2 text-[#14532D] font-medium">· {statusMsg}</span>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Restore
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs font-medium text-zinc-500">Today&apos;s Sales</div>
          <div className="font-mono-tabular text-lg sm:text-xl font-bold text-zinc-950 mt-1">
            ₹{formatINR(summary.todaySales)}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5 tabular-nums">
            {summary.todayCount} {summary.todayCount === 1 ? 'memo' : 'memos'} today
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs font-medium text-zinc-500">All Saved Memos</div>
          <div className="font-mono-tabular text-lg sm:text-xl font-bold text-zinc-950 mt-1">
            ₹{formatINR(summary.totalSales)}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5 tabular-nums">
            {memos.length} total recorded
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs font-medium text-zinc-500">Saved Customers</div>
          <div className="font-mono-tabular text-lg sm:text-xl font-bold text-zinc-950 mt-1">
            {customers.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Stored locally offline</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          placeholder="Search by memo number (K9-0001), customer name, or item..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-zinc-700">
            {memos.length === 0 ? 'No saved memos yet.' : 'No memos match your search.'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Memos are automatically saved whenever you click Save Memo, Print / PDF, or WhatsApp.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl divide-y divide-stone-200 overflow-hidden">
          {filtered.map((memo) => (
            <div
              key={memo.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/70 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-mono-tabular text-sm font-bold text-zinc-950">
                    {memo.memoNumber}
                  </span>
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-sm font-semibold text-zinc-900">
                    {memo.customerName || 'Walk-in Customer'}
                  </span>
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {formatDisplayDate(memo.date)}
                  </span>
                </div>
                <div className="text-xs text-zinc-500 truncate">
                  {memo.items
                    .map((it) => `${getItemDisplayName(it)} (${it.quantity || 0})`)
                    .join(', ')}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                <span className="font-mono-tabular text-base font-bold text-zinc-950 mr-1">
                  ₹{formatINR(memo.grandTotal)}
                </span>

                <button
                  type="button"
                  onClick={() => onLoadMemo(memo)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Open / Print
                </button>

                <button
                  type="button"
                  onClick={() => handleShareMemo(memo)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-700 border border-stone-200 rounded-xl hover:bg-stone-100 transition-colors"
                  aria-label={`Share ${memo.memoNumber} on WhatsApp`}
                >
                  <Share2 className="w-4 h-4" />
                </button>

                {confirmDeleteId === memo.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMemo(memo.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[40px] px-2.5 text-xs font-semibold text-white bg-red-600 rounded-xl"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] px-2 text-xs font-medium text-zinc-600"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(memo.id)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-400 hover:text-red-600 border border-stone-200 rounded-xl hover:bg-red-50 transition-colors"
                    aria-label={`Delete ${memo.memoNumber}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
