export type PresetItemType = 'Sweet Dhoi' | 'Plain Dhoi' | 'Rasmalai' | 'Custom';

export type PaymentMode = 'Cash' | 'UPI' | 'Due';

export type ActiveTab = 'billing' | 'customers' | 'history';

export interface LineItem {
  id: string;
  itemType: PresetItemType;
  customName: string;
  unit: string;
  quantity: string;
  rate: string;
  discount?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemoRecord {
  id: string;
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
  grandTotal: number;
  savedAt: string;
}
