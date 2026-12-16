import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  FilePlus2,
  Hash,
  Minus,
  Plus,
  Printer,
  Save,
  Share2,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { Customer, LineItem, PaymentMode, PresetItemType } from '../types';
import {
  PRESET_ITEMS,
  buildWhatsAppReceiptText,
  calculateLineAmount,
  calculateLineDiscountPerUnit,
  calculateLineNetRate,
  calculateTotals,
  formatINR,
  parsePositiveNumber,
} from '../utils/storage';
import { A5MemoPreview } from './A5MemoPreview';

interface BillingWorkspaceProps {
  memoNumber: string;
  sequenceNumber: number;
  date: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: LineItem[];
  discount: string;
  paymentMode: PaymentMode;
  notes: string;
  customers: Customer[];
  onChangeDate: (val: string) => void;
  onChangeCustomerName: (val: string) => void;
  onChangeCustomerPhone: (val: string) => void;
  onChangeCustomerAddress: (val: string) => void;
  onSelectSavedCustomer: (cust: Customer) => void;
  onSaveCustomerDetails: () => boolean;
  onChangeItems: (items: LineItem[]) => void;
  onAddLineItem: () => void;
  onChangeDiscount: (val: string) => void;
  onChangePaymentMode: (mode: PaymentMode) => void;
  onChangeNotes: (val: string) => void;
  onSetSequence: (seq: number) => void;
  onSaveMemo: () => void;
  onPrintMemo: () => void;
  onNewMemo: () => void;
}

export const BillingWorkspace: React.FC<BillingWorkspaceProps> = ({
  memoNumber,
  sequenceNumber,
  date,
  customerName,
  customerPhone,
  customerAddress,
  items,
  discount,
  paymentMode,
  notes,
  customers,
  onChangeDate,
  onChangeCustomerName,
  onChangeCustomerPhone,
  onChangeCustomerAddress,
  onSelectSavedCustomer,
  onSaveCustomerDetails,
  onChangeItems,
  onAddLineItem,
  onChangeDiscount,
  onChangePaymentMode,
  onChangeNotes,
  onSetSequence,
  onSaveMemo,
  onPrintMemo,
  onNewMemo,
}) => {
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [editingSeq, setEditingSeq] = useState(false);
  const [seqDraft, setSeqDraft] = useState(String(sequenceNumber));
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const { subtotal, discount: discountAmt, grandTotal } = useMemo(
    () => calculateTotals(items, discount),
    [items, discount]
  );

  const matchingCustomers = useMemo(() => {
    const q = customerName.trim().toLowerCase();
    if (!q) return customers.slice(0, 8);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [customers, customerName]);

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    onChangeItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) {
      onChangeItems([
        {
          ...items[0],
          itemType: 'Sweet Dhoi',
          customName: '',
          unit: '',
          quantity: '1',
          rate: '',
          discount: '',
        },
      ]);
      return;
    }
    onChangeItems(items.filter((it) => it.id !== id));
  };

  const adjustQuantity = (id: string, delta: number) => {
    const target = items.find((it) => it.id === id);
    if (!target) return;
    const current = parsePositiveNumber(target.quantity);
    const next = Math.max(0.5, Math.round((current + delta) * 100) / 100);
    updateItem(id, { quantity: String(next) });
  };

  const handleSaveCustomerClick = () => {
    if (!customerName.trim()) {
      notify('Enter customer name first');
      return;
    }
    const ok = onSaveCustomerDetails();
    if (ok) notify('Customer details saved');
  };

  const handleCopyText = async () => {
    const text = buildWhatsAppReceiptText({
      memoNumber,
      date,
      customerName,
      customerPhone,
      items,
      discount,
      paymentMode,
      notes,
    });
    try {
      await navigator.clipboard.writeText(text);
      notify('Receipt text copied');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      notify('Receipt text copied');
    }
  };

  const handleShareWhatsApp = () => {
    onSaveMemo();
    const text = buildWhatsAppReceiptText({
      memoNumber,
      date,
      customerName,
      customerPhone,
      items,
      discount,
      paymentMode,
      notes,
    });
    const cleanDigits = customerPhone.replace(/[^\d]/g, '');
    const phoneParam =
      cleanDigits.length === 10
        ? `91${cleanDigits}`
        : cleanDigits.length > 10
        ? cleanDigits
        : '';
    const encoded = encodeURIComponent(text);
    const url = phoneParam
      ? `https://wa.me/${phoneParam}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleApplySeq = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(seqDraft, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      onSetSequence(parsed);
      setEditingSeq(false);
      notify(`Memo number set to K9-${String(parsed).padStart(4, '0')}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 md:pb-8">
      {/* Mobile Segmented Switcher (Form vs A5 Preview) */}
      <div className="no-print lg:hidden mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center p-1 bg-stone-200/80 rounded-xl w-full">
          <button
            type="button"
            onClick={() => setMobilePane('form')}
            className={`flex-1 min-h-[40px] px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mobilePane === 'form'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Bill Entry
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`flex-1 min-h-[40px] px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mobilePane === 'preview'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            A5 Preview · ₹{formatINR(grandTotal)}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Fast Billing Form */}
        <div
          className={`no-print lg:col-span-7 space-y-5 ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Memo Header & Sequence Card */}
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <span className="text-xs font-medium text-zinc-500">Cash Memo Number</span>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span className="font-mono-tabular text-xl font-bold text-zinc-950">
                    {memoNumber}
                  </span>
                  {!editingSeq ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSeqDraft(String(sequenceNumber));
                        setEditingSeq(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap"
                    >
                      <Hash className="w-3 h-3" />
                      Adjust
                    </button>
                  ) : (
                    <form onSubmit={handleApplySeq} className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={seqDraft}
                        onChange={(e) => setSeqDraft(e.target.value)}
                        className="w-20 px-2 py-1 text-xs font-mono-tabular border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                        aria-label="Memo sequence number"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-xs font-semibold bg-[#14532D] text-white rounded-lg hover:bg-[#0F3D22]"
                      >
                        Set
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSeq(false)}
                        className="px-2 py-1 text-xs font-medium text-zinc-500 hover:text-zinc-800"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {feedback && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] bg-[#14532D]/10 px-2.5 py-1 rounded-lg">
                    <Check className="w-3.5 h-3.5" />
                    {feedback}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onNewMemo();
                    notify('Started next memo');
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-zinc-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  Next Memo
                </button>
              </div>
            </div>

            <div className="pt-4">
              <label className="block text-xs font-medium text-zinc-600 mb-1.5" htmlFor="memo-date">
                Date
              </label>
              <input
                id="memo-date"
                type="date"
                value={date}
                onChange={(e) => onChangeDate(e.target.value)}
                className="w-full sm:max-w-xs min-h-[44px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D] tabular-nums"
              />
            </div>
          </section>

          {/* Customer Details Card */}
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">Customer Details</h2>
                <p className="text-xs text-zinc-500">
                  Type to pick a saved customer or save new customer details for future bills.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveCustomerClick}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-[#14532D] border border-[#14532D]/30 bg-[#14532D]/5 hover:bg-[#14532D]/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Save Customer
              </button>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <label className="block text-xs font-medium text-zinc-600 mb-1.5" htmlFor="cust-name">
                  Customer Name
                </label>
                <div className="relative flex items-center">
                  <input
                    id="cust-name"
                    type="text"
                    placeholder="Enter customer name"
                    value={customerName}
                    onFocus={() => setShowCustomerDropdown(true)}
                    onBlur={() => window.setTimeout(() => setShowCustomerDropdown(false), 180)}
                    onChange={(e) => {
                      onChangeCustomerName(e.target.value);
                      setShowCustomerDropdown(true);
                    }}
                    className="w-full min-h-[44px] pl-3.5 pr-10 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                  {customers.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowCustomerDropdown((prev) => !prev)}
                      className="absolute right-1 min-h-[38px] min-w-[38px] flex items-center justify-center text-zinc-500 hover:text-zinc-900 rounded-lg"
                      aria-label="Toggle saved customers list"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {showCustomerDropdown && matchingCustomers.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-stone-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-stone-100">
                    {matchingCustomers.map((cust) => (
                      <button
                        key={cust.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onSelectSavedCustomer(cust);
                          setShowCustomerDropdown(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-stone-50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-zinc-900 truncate">
                            {cust.name}
                          </div>
                          {(cust.phone || cust.address) && (
                            <div className="text-xs text-zinc-500 truncate">
                              {cust.phone}
                              {cust.phone && cust.address ? ' · ' : ''}
                              {cust.address}
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[#14532D] shrink-0">Select</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5" htmlFor="cust-phone">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="e.g. 98620xxxxx"
                    value={customerPhone}
                    onChange={(e) => onChangeCustomerPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5" htmlFor="cust-addr">
                    Address / Locality (Optional)
                  </label>
                  <input
                    id="cust-addr"
                    type="text"
                    placeholder="e.g. Khatla, Aizawl"
                    value={customerAddress}
                    onChange={(e) => onChangeCustomerAddress(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Line Items Card */}
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">Items</h2>
                <p className="text-xs text-zinc-500">
                  Select item and enter quantity &amp; rate manually.
                </p>
              </div>
              <button
                type="button"
                onClick={onAddLineItem}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => {
                const lineAmt = calculateLineAmount(item);
                const discPerUnit = calculateLineDiscountPerUnit(item);
                const netRate = calculateLineNetRate(item);
                const rateNum = parsePositiveNumber(item.rate);
                return (
                  <div
                    key={item.id}
                    className="border border-stone-200 rounded-xl p-3 bg-stone-50/50 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                          Item {idx + 1}
                        </span>
                        {rateNum > 0 && discPerUnit > 0 && (
                          <span className="text-[11px] font-medium text-[#14532D] tabular-nums">
                            · Net ₹{formatINR(netRate)}/unit
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-sm font-bold text-zinc-950">
                          ₹{formatINR(lineAmt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          aria-label={`Remove item ${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      {/* Item Selector */}
                      <div className={item.itemType === 'Custom' ? 'sm:col-span-6' : 'sm:col-span-9'}>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Item Selection
                        </label>
                        <select
                          value={item.itemType}
                          onChange={(e) =>
                            updateItem(item.id, {
                              itemType: e.target.value as PresetItemType,
                              customName: e.target.value === 'Custom' ? item.customName : '',
                            })
                          }
                          className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                        >
                          {PRESET_ITEMS.map((preset) => (
                            <option key={preset} value={preset}>
                              {preset}
                            </option>
                          ))}
                          <option value="Custom">Custom Item</option>
                        </select>
                      </div>

                      {item.itemType === 'Custom' && (
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                            Custom Name
                          </label>
                          <input
                            type="text"
                            placeholder="Item name"
                            value={item.customName}
                            onChange={(e) => updateItem(item.id, { customName: e.target.value })}
                            className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                          />
                        </div>
                      )}

                      {/* Optional Unit */}
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Pack / Unit
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. cup, kg"
                          value={item.unit}
                          onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                          className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* Quantity */}
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Quantity
                        </label>
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.id, -1)}
                            className="min-h-[44px] min-w-[42px] flex items-center justify-center bg-white border border-r-0 border-stone-300 rounded-l-xl text-zinc-700 hover:bg-stone-100"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="any"
                            min="0"
                            placeholder="1"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                            className="w-full min-h-[44px] px-2 py-2 text-sm text-center font-mono-tabular bg-white border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                          />
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.id, 1)}
                            className="min-h-[44px] min-w-[42px] flex items-center justify-center bg-white border border-l-0 border-stone-300 rounded-r-xl text-zinc-700 hover:bg-stone-100"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Rate (No default price) */}
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Rate (₹)
                        </label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          placeholder="Enter rate"
                          value={item.rate}
                          onChange={(e) => updateItem(item.id, { rate: e.target.value })}
                          className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                        />
                      </div>

                      {/* Per-Item Discount */}
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Discount (per 1 item) (₹)
                        </label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          placeholder="0"
                          value={item.discount ?? ''}
                          onChange={(e) => updateItem(item.id, { discount: e.target.value })}
                          className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Notes and Total Summary */}
            <div className="mt-4 pt-4 border-t border-stone-200">
              <label className="block text-xs font-medium text-zinc-600 mb-1.5" htmlFor="memo-notes">
                Receipt Note (Optional)
              </label>
              <input
                id="memo-notes"
                type="text"
                placeholder="e.g. Delivered fresh"
                value={notes}
                onChange={(e) => onChangeNotes(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            {/* Calculated Grand Total Strip */}
            <div className="mt-4 p-4 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-zinc-500">
                  Grand Total
                  {discountAmt > 0 && (
                    <span className="ml-2 tabular-nums">
                      (Gross ₹{formatINR(subtotal)} − Discount ₹{formatINR(discountAmt)})
                    </span>
                  )}
                </div>
                <div className="font-mono-tabular text-2xl font-bold text-zinc-950 mt-0.5">
                  ₹{formatINR(grandTotal)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveMemo();
                  notify(`Saved ${memoNumber}`);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold text-zinc-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4" />
                Save Memo
              </button>
            </div>
          </section>

          {/* Desktop Action Bar */}
          <div className="hidden sm:flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPrintMemo}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF (A5)
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-zinc-900 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              Share on WhatsApp
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-zinc-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Copy className="w-4 h-4" />
              Copy Text
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Live A5 Cash Memo Preview (Always active for @media print!) */}
        <div
          className={`lg:col-span-5 print-only-container ${
            mobilePane === 'form' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="no-print flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs font-medium text-zinc-500">
              Live A5 Cash Memo Preview (148 × 210 mm)
            </span>
            <button
              type="button"
              onClick={onPrintMemo}
              className="text-xs font-semibold text-[#14532D] hover:underline whitespace-nowrap"
            >
              Print A5 PDF
            </button>
          </div>

          <A5MemoPreview
            memoNumber={memoNumber}
            date={date}
            customerName={customerName}
            customerPhone={customerPhone}
            customerAddress={customerAddress}
            items={items}
            discount={discount}
            paymentMode={paymentMode}
            notes={notes}
          />

          {/* Mobile Action Buttons when viewing Preview */}
          <div className="no-print sm:hidden mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onPrintMemo}
              className="col-span-2 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF (A5)
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-zinc-900 bg-white border border-stone-300 rounded-xl"
            >
              <Share2 className="w-4 h-4" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-zinc-700 bg-white border border-stone-300 rounded-xl"
            >
              <Copy className="w-4 h-4" />
              Copy Text
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Sticky Quick Action Bar (only on Form pane above bottom tabs) */}
      {mobilePane === 'form' && (
        <div className="no-print sm:hidden fixed bottom-[60px] left-0 right-0 z-30 px-4 py-2 bg-[#F6F6F3]/95 backdrop-blur-sm border-t border-stone-200 flex items-center gap-2">
          <button
            type="button"
            onClick={onPrintMemo}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-xl whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / PDF (₹{formatINR(grandTotal)})
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-900 bg-white border border-stone-300 rounded-xl whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            WhatsApp
          </button>
        </div>
      )}
    </div>
  );
};
