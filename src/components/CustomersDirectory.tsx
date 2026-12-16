import React, { useMemo, useState } from 'react';
import { Check, Edit3, FileText, Plus, Search, Trash2, UserPlus, X } from 'lucide-react';
import { Customer } from '../types';

interface CustomersDirectoryProps {
  customers: Customer[];
  onSaveCustomer: (
    data: { name: string; phone: string; address: string; notes: string },
    editId?: string
  ) => void;
  onDeleteCustomer: (id: string) => void;
  onBillCustomer: (customer: Customer) => void;
}

export const CustomersDirectory: React.FC<CustomersDirectoryProps> = ({
  customers,
  onSaveCustomer,
  onDeleteCustomer,
  onBillCustomer,
}) => {
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const openAdd = () => {
    setEditingId(undefined);
    setName('');
    setPhone('');
    setAddress('');
    setNotes('');
    setShowForm(true);
  };

  const openEdit = (cust: Customer) => {
    setEditingId(cust.id);
    setName(cust.name);
    setPhone(cust.phone);
    setAddress(cust.address);
    setNotes(cust.notes);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveCustomer({ name, phone, address, notes }, editingId);
    setShowForm(false);
    setEditingId(undefined);
  };

  return (
    <div className="no-print max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-950">Saved Customers</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Stored offline on this device · {customers.length}{' '}
            {customers.length === 1 ? 'customer' : 'customers'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Add / Edit Customer Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950">
              {editingId ? 'Edit Customer Details' : 'New Customer Details'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-zinc-500 hover:text-zinc-900 rounded-lg"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                Customer Name *
              </label>
              <input
                type="text"
                required
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                inputMode="tel"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                Address / Locality
              </label>
              <input
                type="text"
                placeholder="Locality or delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Regular Dhoi order"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[42px] px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors"
            >
              <Check className="w-4 h-4" />
              {editingId ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          placeholder="Search saved customers by name, phone, or address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
        />
      </div>

      {/* Customer List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-zinc-700">
            {customers.length === 0
              ? 'No saved customers yet.'
              : 'No customers match your search.'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {customers.length === 0
              ? 'Save customer details from the Billing screen or add one here.'
              : 'Try a different name or phone number.'}
          </p>
          {customers.length === 0 && (
            <button
              type="button"
              onClick={openAdd}
              className="mt-4 min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Customer
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl divide-y divide-stone-200 overflow-hidden">
          {filtered.map((cust) => (
            <div
              key={cust.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/70 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-950 truncate">{cust.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {cust.phone && <span className="tabular-nums">{cust.phone}</span>}
                  {cust.phone && cust.address && <span aria-hidden="true">·</span>}
                  {cust.address && <span>{cust.address}</span>}
                  {cust.notes && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-600">{cust.notes}</span>
                    </>
                  )}
                  {!cust.phone && !cust.address && !cust.notes && (
                    <span>No contact details added</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onBillCustomer(cust)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Create Memo
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cust)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-600 hover:text-zinc-950 border border-stone-200 rounded-xl hover:bg-stone-100 transition-colors"
                  aria-label={`Edit ${cust.name}`}
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                {confirmDeleteId === cust.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCustomer(cust.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[40px] px-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl"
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
                    onClick={() => setConfirmDeleteId(cust.id)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-400 hover:text-red-600 border border-stone-200 rounded-xl hover:bg-red-50 transition-colors"
                    aria-label={`Delete ${cust.name}`}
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
