import { Customer, LineItem, MemoRecord, PaymentMode } from '../types';

export const BUSINESS_NAME = 'K9 DAIRY DELIGHTS';
export const BUSINESS_HEADING = 'DAIRY DELIGHTS';
export const BUSINESS_SUBTITLE = 'Fresh Dhoi & Rasmalai';
export const BUSINESS_ADDRESS = 'J-77 Republic Venglai, Aizawl';
export const BUSINESS_CONTACT = 'Contact : 9774462943/8794634265';
export const UPI_ID = 'apuiifanai187@oksbi';
export const PRESET_ITEMS = ['Sweet Dhoi', 'Plain Dhoi', 'Rasmalai'] as const;

const SEQ_STORAGE_KEY = 'k9_dairy_memo_seq';
const CUSTOMERS_STORAGE_KEY = 'k9_dairy_customers';
const MEMOS_STORAGE_KEY = 'k9_dairy_memos';

let sessionInitializedSeq: number | null = null;

export function formatMemoNumber(seq: number): string {
  const safe = Math.max(1, Math.floor(seq));
  return `K9-${String(safe).padStart(4, '0')}`;
}

/**
 * Starts at K9-0001 on first use.
 * Every subsequent time the app/file is opened anew, increments sequentially (K9-0002, K9-0003...).
 */
export function initSequenceOnOpen(): number {
  if (sessionInitializedSeq !== null) {
    return sessionInitializedSeq;
  }

  try {
    const raw = localStorage.getItem(SEQ_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(SEQ_STORAGE_KEY, '1');
      sessionInitializedSeq = 1;
      return 1;
    }

    const parsed = parseInt(raw, 10);
    const next = Number.isFinite(parsed) && parsed >= 1 ? parsed + 1 : 1;
    localStorage.setItem(SEQ_STORAGE_KEY, String(next));
    sessionInitializedSeq = next;
    return next;
  } catch {
    sessionInitializedSeq = 1;
    return 1;
  }
}

export function incrementSequence(): number {
  try {
    const raw = localStorage.getItem(SEQ_STORAGE_KEY);
    const current = raw ? parseInt(raw, 10) : 1;
    const next = Number.isFinite(current) && current >= 1 ? current + 1 : 1;
    localStorage.setItem(SEQ_STORAGE_KEY, String(next));
    sessionInitializedSeq = next;
    return next;
  } catch {
    const next = (sessionInitializedSeq ?? 1) + 1;
    sessionInitializedSeq = next;
    return next;
  }
}

export function setSequenceNumber(seq: number): number {
  const safe = Math.max(1, Math.floor(seq));
  try {
    localStorage.setItem(SEQ_STORAGE_KEY, String(safe));
  } catch {
    // ignore storage failure
  }
  sessionInitializedSeq = safe;
  return safe;
}

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = parseInt(m, 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return isoDate;
  return `${d} ${months[monthIdx]} ${y}`;
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '0.00';
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parsePositiveNumber(val: string): number {
  const n = parseFloat(val);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function getItemDisplayName(item: LineItem): string {
  if (item.itemType === 'Custom') {
    return item.customName.trim() || 'Custom Item';
  }
  return item.itemType;
}

export function calculateLineDiscountPerUnit(item: LineItem): number {
  const rate = parsePositiveNumber(item.rate);
  const disc = parsePositiveNumber(item.discount || '');
  return Math.min(rate, disc);
}

export function calculateLineNetRate(item: LineItem): number {
  const rate = parsePositiveNumber(item.rate);
  const disc = calculateLineDiscountPerUnit(item);
  return Math.max(0, Math.round((rate - disc) * 100) / 100);
}

export function calculateLineGrossAmount(item: LineItem): number {
  const qty = parsePositiveNumber(item.quantity);
  const rate = parsePositiveNumber(item.rate);
  return Math.round(qty * rate * 100) / 100;
}

export function calculateLineDiscountTotal(item: LineItem): number {
  const qty = parsePositiveNumber(item.quantity);
  const disc = calculateLineDiscountPerUnit(item);
  return Math.round(qty * disc * 100) / 100;
}

export function calculateLineAmount(item: LineItem): number {
  const qty = parsePositiveNumber(item.quantity);
  const netRate = calculateLineNetRate(item);
  return Math.round(qty * netRate * 100) / 100;
}

export function calculateTotals(items: LineItem[], legacyDiscountStr = ''): {
  subtotal: number;
  discount: number;
  grandTotal: number;
} {
  const grossSubtotal = items.reduce((sum, item) => sum + calculateLineGrossAmount(item), 0);
  const itemDiscountTotal = items.reduce((sum, item) => sum + calculateLineDiscountTotal(item), 0);
  const netAfterItemDisc = Math.max(0, Math.round((grossSubtotal - itemDiscountTotal) * 100) / 100);
  const rawExtraDiscount = parsePositiveNumber(legacyDiscountStr);
  const extraDiscount = Math.min(rawExtraDiscount, netAfterItemDisc);
  const discount = Math.round((itemDiscountTotal + extraDiscount) * 100) / 100;
  const grandTotal = Math.max(0, Math.round((grossSubtotal - discount) * 100) / 100);
  return { subtotal: Math.round(grossSubtotal * 100) / 100, discount, grandTotal };
}

export function buildUpiUri(grandTotal: number, memoNumber: string): string {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: BUSINESS_NAME,
    cu: 'INR',
  });
  if (grandTotal > 0) {
    params.set('am', grandTotal.toFixed(2));
  }
  if (memoNumber) {
    params.set('tn', `Cash Memo ${memoNumber}`);
  }
  return `upi://pay?${params.toString()}`;
}

export function numberToMizoWords(num: number): string {
  const whole = Math.floor(num);
  const paise = Math.round((num - whole) * 100);

  if (whole === 0 && paise === 0) return 'Cheng bial chauh';

  const roots = ['', 'khat', 'hnih', 'thum', 'li', 'nga', 'ruk', 'sarih', 'riat', 'kua'];
  const ones = ['', 'pakhat', 'pahnih', 'pathum', 'pali', 'panga', 'paruk', 'pasarih', 'pariat', 'pakua'];

  const twoDigits = (n: number): string => {
    if (n <= 0) return '';
    if (n < 10) return ones[n];
    const t = Math.floor(n / 10);
    const u = n % 10;
    const tensWord = t === 1 ? 'sawm' : `sawm${roots[t]}`;
    return u > 0 ? `${tensWord} ${ones[u]}` : tensWord;
  };

  const convertWhole = (n: number): string => {
    if (n <= 0) return '';
    const parts: string[] = [];

    const crore = Math.floor(n / 10000000);
    n %= 10000000;
    if (crore > 0) {
      parts.push(crore < 10 ? `vaibelchhe ${roots[crore]}` : `vaibelchhe ${convertWhole(crore)}`);
    }

    const lakh = Math.floor(n / 100000);
    n %= 100000;
    if (lakh > 0) {
      parts.push(lakh < 10 ? `nuai${roots[lakh]}` : `nuai ${twoDigits(lakh)}`);
    }

    const tenThousand = Math.floor(n / 10000);
    n %= 10000;
    if (tenThousand > 0) {
      parts.push(`sing${roots[tenThousand]}`);
    }

    const thousand = Math.floor(n / 1000);
    n %= 1000;
    if (thousand > 0) {
      parts.push(`sang${roots[thousand]}`);
    }

    const hundred = Math.floor(n / 100);
    n %= 100;
    if (hundred > 0) {
      if (hundred === 1) {
        parts.push(n > 0 ? 'za' : 'zakhat');
      } else {
        parts.push(`za${roots[hundred]}`);
      }
    }

    if (n > 0) {
      parts.push(twoDigits(n));
    }

    if (parts.length === 1) return parts[0];
    const last = parts.pop()!;
    return `${parts.join(' ')} leh ${last}`;
  };

  const segments: string[] = [];
  if (whole > 0) {
    segments.push(`Cheng ${convertWhole(whole)}`);
  }
  if (paise > 0) {
    segments.push(`paisa ${twoDigits(paise)}`);
  }

  return `${segments.join(' leh ')} chauh`;
}

export const numberToIndianWords = numberToMizoWords;

export function buildWhatsAppReceiptText(params: {
  memoNumber: string;
  date: string;
  customerName: string;
  customerPhone?: string;
  items: LineItem[];
  discount: string;
  paymentMode: PaymentMode;
  notes?: string;
}): string {
  const { subtotal, discount, grandTotal } = calculateTotals(params.items, params.discount);
  const lines: string[] = [
    `*${BUSINESS_NAME}*`,
    BUSINESS_ADDRESS,
    BUSINESS_CONTACT,
    `------------------------------`,
    `Memo No: *${params.memoNumber}*`,
    `Date: ${formatDisplayDate(params.date)}`,
    `Customer: ${params.customerName.trim() || 'Walk-in Customer'}`,
    `------------------------------`,
  ];

  params.items.forEach((item, index) => {
    const qty = parsePositiveNumber(item.quantity);
    const rate = parsePositiveNumber(item.rate);
    const discPerUnit = calculateLineDiscountPerUnit(item);
    const netRate = calculateLineNetRate(item);
    const amt = calculateLineAmount(item);
    const unitLabel = item.unit.trim() ? ` ${item.unit.trim()}` : '';
    const name = getItemDisplayName(item);
    if (qty > 0 && rate > 0) {
      if (discPerUnit > 0) {
        lines.push(
          `${index + 1}. ${name} (${qty}${unitLabel} × ₹${formatINR(rate)} - ₹${formatINR(discPerUnit)} disc = ₹${formatINR(netRate)}/unit) = ₹${formatINR(amt)}`
        );
      } else {
        lines.push(`${index + 1}. ${name} (${qty}${unitLabel} × ₹${formatINR(rate)}) = ₹${formatINR(amt)}`);
      }
    } else if (qty > 0) {
      lines.push(`${index + 1}. ${name} (${qty}${unitLabel})`);
    }
  });

  lines.push(`------------------------------`);
  if (discount > 0) {
    lines.push(`Subtotal: ₹${formatINR(subtotal)}`);
    lines.push(`Discount: -₹${formatINR(discount)}`);
  }
  lines.push(`*Total Amount: ₹${formatINR(grandTotal)}*`);
  if (params.notes?.trim()) {
    lines.push(`Note: ${params.notes.trim()}`);
  }
  lines.push(``);
  lines.push(`Pay via UPI: ${UPI_ID}`);
  lines.push(`Kan lawm e`);
  return lines.join('\n');
}

export function loadCustomers(): Customer[] {
  try {
    const raw = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomersList(customers: Customer[]): void {
  try {
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers));
  } catch {
    // ignore storage errors
  }
}

export function upsertCustomer(
  existingList: Customer[],
  data: { name: string; phone: string; address: string; notes?: string },
  explicitId?: string
): { customers: Customer[]; saved: Customer } {
  const now = new Date().toISOString();
  const cleanName = data.name.trim();
  const cleanPhone = data.phone.trim();
  const cleanAddress = data.address.trim();
  const cleanNotes = (data.notes || '').trim();

  const matchIndex = existingList.findIndex(
    (c) =>
      (explicitId && c.id === explicitId) ||
      (cleanPhone && c.phone === cleanPhone && c.name.toLowerCase() === cleanName.toLowerCase()) ||
      (!cleanPhone && c.name.toLowerCase() === cleanName.toLowerCase())
  );

  if (matchIndex >= 0) {
    const updated: Customer = {
      ...existingList[matchIndex],
      name: cleanName,
      phone: cleanPhone,
      address: cleanAddress,
      notes: cleanNotes || existingList[matchIndex].notes,
      updatedAt: now,
    };
    const nextList = [...existingList];
    nextList[matchIndex] = updated;
    saveCustomersList(nextList);
    return { customers: nextList, saved: updated };
  }

  const created: Customer = {
    id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    phone: cleanPhone,
    address: cleanAddress,
    notes: cleanNotes,
    createdAt: now,
    updatedAt: now,
  };
  const nextList = [created, ...existingList];
  saveCustomersList(nextList);
  return { customers: nextList, saved: created };
}

export function removeCustomer(existingList: Customer[], id: string): Customer[] {
  const next = existingList.filter((c) => c.id !== id);
  saveCustomersList(next);
  return next;
}

export function loadMemos(): MemoRecord[] {
  try {
    const raw = localStorage.getItem(MEMOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMemosList(memos: MemoRecord[]): void {
  try {
    localStorage.setItem(MEMOS_STORAGE_KEY, JSON.stringify(memos));
  } catch {
    // ignore storage errors
  }
}

export function upsertMemo(existingList: MemoRecord[], memo: MemoRecord): MemoRecord[] {
  const idx = existingList.findIndex((m) => m.memoNumber === memo.memoNumber);
  let next: MemoRecord[];
  if (idx >= 0) {
    next = [...existingList];
    next[idx] = memo;
  } else {
    next = [memo, ...existingList];
  }
  saveMemosList(next);
  return next;
}

export function removeMemo(existingList: MemoRecord[], id: string): MemoRecord[] {
  const next = existingList.filter((m) => m.id !== id);
  saveMemosList(next);
  return next;
}

export function createEmptyLineItem(): LineItem {
  return {
    id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    itemType: 'Sweet Dhoi',
    customName: '',
    unit: '',
    quantity: '1',
    rate: '',
    discount: '',
  };
}
