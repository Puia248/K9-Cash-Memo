import { useState } from 'react';
import { Clock, Download, FileText, Users } from 'lucide-react';
import { ActiveTab, Customer, LineItem, MemoRecord, PaymentMode } from './types';
import {
  calculateTotals,
  createEmptyLineItem,
  formatMemoNumber,
  getTodayISO,
  incrementSequence,
  initSequenceOnOpen,
  loadCustomers,
  loadMemos,
  removeCustomer,
  removeMemo,
  saveCustomersList,
  saveMemosList,
  setSequenceNumber,
  upsertCustomer,
  upsertMemo,
} from './utils/storage';
import { downloadStandaloneSingleHtml } from './utils/singleHtmlExport';
import { BillingWorkspace } from './components/BillingWorkspace';
import { CustomersDirectory } from './components/CustomersDirectory';
import { MemoHistory } from './components/MemoHistory';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('billing');
  const [sequenceNumber, setSequenceState] = useState<number>(() => initSequenceOnOpen());
  const [date, setDate] = useState<string>(() => getTodayISO());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [discount, setDiscount] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<LineItem[]>(() => [createEmptyLineItem()]);

  const [customers, setCustomers] = useState<Customer[]>(() => loadCustomers());
  const [memos, setMemos] = useState<MemoRecord[]>(() => loadMemos());
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const memoNumber = formatMemoNumber(sequenceNumber);

  const flashBanner = (msg: string) => {
    setBannerMsg(msg);
    window.setTimeout(() => {
      setBannerMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleSaveCustomerFromForm = (): boolean => {
    if (!customerName.trim()) return false;
    const { customers: nextCustomers } = upsertCustomer(customers, {
      name: customerName,
      phone: customerPhone,
      address: customerAddress,
    });
    setCustomers(nextCustomers);
    return true;
  };

  const handleSaveCustomerDirectory = (
    data: { name: string; phone: string; address: string; notes: string },
    editId?: string
  ) => {
    const { customers: nextCustomers } = upsertCustomer(customers, data, editId);
    setCustomers(nextCustomers);
  };

  const handleDeleteCustomer = (id: string) => {
    setCustomers(removeCustomer(customers, id));
  };

  const handleSelectSavedCustomer = (cust: Customer) => {
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone);
    setCustomerAddress(cust.address);
  };

  const handleBillCustomer = (cust: Customer) => {
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone);
    setCustomerAddress(cust.address);
    setActiveTab('billing');
  };

  const handleSaveMemo = () => {
    const { grandTotal } = calculateTotals(items, discount);
    const record: MemoRecord = {
      id: `memo_${Date.now()}`,
      memoNumber,
      sequenceNumber,
      date,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items: items.map((it) => ({ ...it })),
      discount,
      paymentMode,
      notes,
      grandTotal,
      savedAt: new Date().toISOString(),
    };
    setMemos(upsertMemo(memos, record));
  };

  const handlePrintMemo = () => {
    handleSaveMemo();
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const handleNewMemo = () => {
    const nextSeq = incrementSequence();
    setSequenceState(nextSeq);
    setDate(getTodayISO());
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setPaymentMode('Cash');
    setDiscount('');
    setNotes('');
    setItems([createEmptyLineItem()]);
    setActiveTab('billing');
  };

  const handleSetSequence = (seq: number) => {
    const updated = setSequenceNumber(seq);
    setSequenceState(updated);
  };

  const handleLoadMemo = (memo: MemoRecord) => {
    setSequenceState(memo.sequenceNumber || sequenceNumber);
    setDate(memo.date);
    setCustomerName(memo.customerName);
    setCustomerPhone(memo.customerPhone);
    setCustomerAddress(memo.customerAddress);
    setPaymentMode(memo.paymentMode);
    setDiscount(memo.discount);
    setNotes(memo.notes);
    setItems(memo.items.length > 0 ? memo.items.map((it) => ({ ...it })) : [createEmptyLineItem()]);
    setActiveTab('billing');
  };

  const handleDeleteMemo = (id: string) => {
    setMemos(removeMemo(memos, id));
  };

  const handleImportBackup = (data: { memos?: MemoRecord[]; customers?: Customer[] }) => {
    if (data.customers) {
      saveCustomersList(data.customers);
      setCustomers(data.customers);
    }
    if (data.memos) {
      saveMemosList(data.memos);
      setMemos(data.memos);
    }
  };

  const handleDownloadOfflineHtml = () => {
    downloadStandaloneSingleHtml();
    flashBanner('Downloaded standalone offline HTML file');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#16181A]">
      {/* Top Navigation Bar (3-zone contract, hidden when printing A5) */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#billing"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('billing');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            K9 DAIRY DELIGHTS
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => setActiveTab('billing')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'billing'
                  ? 'border-[#14532D] text-zinc-950 font-semibold'
                  : 'border-transparent hover:text-zinc-950'
              }`}
            >
              Billing
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customers')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'customers'
                  ? 'border-[#14532D] text-zinc-950 font-semibold'
                  : 'border-transparent hover:text-zinc-950'
              }`}
            >
              Customers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'border-[#14532D] text-zinc-950 font-semibold'
                  : 'border-transparent hover:text-zinc-950'
              }`}
            >
              History
            </button>
            <button
              type="button"
              onClick={handleDownloadOfflineHtml}
              className="py-4 border-b-2 border-transparent text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Offline HTML
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewMemo}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3D22] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              New Memo
            </button>
          </div>
        </div>
      </header>

      {bannerMsg && (
        <div className="no-print bg-[#14532D] text-white text-xs font-medium text-center py-2 px-4">
          {bannerMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'billing' && (
          <BillingWorkspace
            memoNumber={memoNumber}
            sequenceNumber={sequenceNumber}
            date={date}
            customerName={customerName}
            customerPhone={customerPhone}
            customerAddress={customerAddress}
            items={items}
            discount={discount}
            paymentMode={paymentMode}
            notes={notes}
            customers={customers}
            onChangeDate={setDate}
            onChangeCustomerName={setCustomerName}
            onChangeCustomerPhone={setCustomerPhone}
            onChangeCustomerAddress={setCustomerAddress}
            onSelectSavedCustomer={handleSelectSavedCustomer}
            onSaveCustomerDetails={handleSaveCustomerFromForm}
            onChangeItems={setItems}
            onAddLineItem={() => setItems((prev) => [...prev, createEmptyLineItem()])}
            onChangeDiscount={setDiscount}
            onChangePaymentMode={setPaymentMode}
            onChangeNotes={setNotes}
            onSetSequence={handleSetSequence}
            onSaveMemo={handleSaveMemo}
            onPrintMemo={handlePrintMemo}
            onNewMemo={handleNewMemo}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersDirectory
            customers={customers}
            onSaveCustomer={handleSaveCustomerDirectory}
            onDeleteCustomer={handleDeleteCustomer}
            onBillCustomer={handleBillCustomer}
          />
        )}

        {activeTab === 'history' && (
          <MemoHistory
            memos={memos}
            customers={customers}
            onLoadMemo={handleLoadMemo}
            onDeleteMemo={handleDeleteMemo}
            onImportBackup={handleImportBackup}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb zone, hidden when printing) */}
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-4 items-center">
        <button
          type="button"
          onClick={() => setActiveTab('billing')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'billing' ? 'text-[#14532D] font-semibold' : 'text-zinc-500'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span>Billing</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('customers')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'customers' ? 'text-[#14532D] font-semibold' : 'text-zinc-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Customers</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'history' ? 'text-[#14532D] font-semibold' : 'text-zinc-500'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span>History</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadOfflineHtml}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-zinc-600"
        >
          <Download className="w-5 h-5" />
          <span>Offline HTML</span>
        </button>
      </nav>
    </div>
  );
}
