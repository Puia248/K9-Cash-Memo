import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { LineItem, PaymentMode } from '../types';
import {
  BUSINESS_ADDRESS,
  BUSINESS_CONTACT,
  BUSINESS_HEADING,
  BUSINESS_NAME,
  UPI_ID,
  buildUpiUri,
  calculateLineAmount,
  calculateLineDiscountPerUnit,
  calculateTotals,
  formatDisplayDate,
  formatINR,
  getItemDisplayName,
  numberToIndianWords,
  parsePositiveNumber,
} from '../utils/storage';
import { K9_LOGO_SVG_MARKUP } from '../utils/logoSvg';

interface A5MemoPreviewProps {
  memoNumber: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: LineItem[];
  discount: string;
  paymentMode: PaymentMode;
  notes: string;
}

export const A5MemoPreview: React.FC<A5MemoPreviewProps> = ({
  memoNumber,
  date,
  customerName,
  customerPhone,
  customerAddress,
  items,
  discount,
  paymentMode,
  notes,
}) => {
  const [qrSvg, setQrSvg] = useState<string>('');
  const { subtotal, discount: discountAmt, grandTotal } = calculateTotals(items, discount);
  const upiUri = buildUpiUri(grandTotal, memoNumber);

  useEffect(() => {
    let active = true;
    QRCode.toString(upiUri, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 112,
      color: {
        dark: '#111827',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {
        if (active) setQrSvg('');
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

  const activeRows = items.filter((item) => {
    const hasName = item.itemType !== 'Custom' || item.customName.trim().length > 0;
    const hasQtyOrRate = parsePositiveNumber(item.quantity) > 0 || parsePositiveNumber(item.rate) > 0;
    return hasName || hasQtyOrRate;
  });

  const minRows = 6;
  const emptyRowCount = Math.max(0, minRows - activeRows.length);

  return (
    <div
      id="a5-cash-memo"
      className="bg-white text-zinc-900 border border-zinc-300 shadow-sm mx-auto w-full max-w-[148mm] min-h-[195mm] p-5 sm:p-6 flex flex-col justify-between text-[12px] leading-snug"
    >
      <div>
        {/* Receipt Masthead */}
        <div className="border-b-2 border-zinc-900 pb-3.5 mb-3.5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div
              className="w-[76px] h-[52px] mb-1.5 [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: K9_LOGO_SVG_MARKUP }}
            />
            <h2 className="text-[19px] sm:text-[21px] font-extrabold tracking-tight text-zinc-950 leading-tight">
              {BUSINESS_HEADING}
            </h2>
            <p className="text-[11px] font-medium text-zinc-700 mt-0.5">
              {BUSINESS_ADDRESS}
            </p>
            <p className="text-[10.5px] font-medium text-zinc-700 mt-0.5 tabular-nums">
              {BUSINESS_CONTACT}
            </p>
          </div>

          {/* Refined Memo Number & Date Card */}
          <div className="shrink-0 w-[148px] border border-zinc-900 rounded-[4px] overflow-hidden bg-white">
            <div className="bg-zinc-900 text-white text-center py-1 px-2 text-[9.5px] tracking-[0.18em] uppercase font-bold">
              Cash Memo
            </div>
            <div className="px-2.5 py-1.5 border-b border-zinc-200 flex items-center justify-between gap-2">
              <span className="text-[10px] text-zinc-500 font-medium">No.</span>
              <span className="font-mono-tabular text-[13.5px] font-bold text-zinc-950 tracking-tight">
                {memoNumber}
              </span>
            </div>
            <div className="px-2.5 py-1.5 bg-zinc-50/70 flex items-center justify-between gap-2">
              <span className="text-[10px] text-zinc-500 font-medium">Date</span>
              <span className="text-[10.5px] font-semibold text-zinc-800 tabular-nums">
                {formatDisplayDate(date)}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Metadata Row */}
        <div className="border border-zinc-300 rounded-[4px] px-3 py-2 mb-3.5 bg-zinc-50/60">
          <div className="min-w-0">
            <div className="text-[9.5px] uppercase tracking-[0.1em] text-zinc-500 font-semibold">
              Billed To
            </div>
            <div className="text-[13.5px] font-bold text-zinc-950 truncate mt-0.5">
              {customerName.trim() || 'Walk-in Customer'}
            </div>
            {(customerPhone.trim() || customerAddress.trim()) && (
              <div className="text-[11px] text-zinc-600 mt-0.5 break-words">
                {customerPhone.trim() && <span className="tabular-nums">{customerPhone.trim()}</span>}
                {customerPhone.trim() && customerAddress.trim() && <span className="mx-1.5">·</span>}
                {customerAddress.trim() && <span>{customerAddress.trim()}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Line Items Ledger Table */}
        <div className="border border-zinc-900 rounded-[4px] overflow-hidden">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-zinc-900 text-white">
                <th className="py-2 px-1.5 text-center font-semibold border-r border-zinc-700 w-7">#</th>
                <th className="py-2 px-2.5 text-left font-semibold border-r border-zinc-700">Item Description</th>
                <th className="py-2 px-1.5 text-right font-semibold border-r border-zinc-700 w-11">Qty</th>
                <th className="py-2 px-2 text-right font-semibold border-r border-zinc-700 w-16">Rate (₹)</th>
                <th className="py-1.5 px-1.5 text-right font-semibold border-r border-zinc-700 w-[68px]">
                  <div>Disc (₹)</div>
                  <div className="text-[8.5px] font-normal text-zinc-300 leading-tight">(per 1 item)</div>
                </th>
                <th className="py-2 px-2 text-right font-semibold w-20">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {activeRows.map((item, idx) => {
                const qty = parsePositiveNumber(item.quantity);
                const rate = parsePositiveNumber(item.rate);
                const discPerUnit = calculateLineDiscountPerUnit(item);
                const amount = calculateLineAmount(item);
                const displayName = getItemDisplayName(item);
                const unitText = item.unit.trim() ? ` (${item.unit.trim()})` : '';
                return (
                  <tr
                    key={item.id}
                    className={`border-b border-zinc-200 ${idx % 2 === 1 ? 'bg-zinc-50/80' : 'bg-white'}`}
                  >
                    <td className="py-2 px-1.5 text-center text-zinc-500 border-r border-zinc-200 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2.5 font-semibold text-zinc-900 border-r border-zinc-200">
                      {displayName}
                      {unitText && <span className="text-zinc-500 font-normal">{unitText}</span>}
                    </td>
                    <td className="py-2 px-1.5 text-right border-r border-zinc-200 tabular-nums font-medium">
                      {qty > 0 ? qty : '—'}
                    </td>
                    <td className="py-2 px-2 text-right border-r border-zinc-200 tabular-nums">
                      {rate > 0 ? formatINR(rate) : '—'}
                    </td>
                    <td className="py-2 px-1.5 text-right border-r border-zinc-200 tabular-nums text-zinc-600">
                      {discPerUnit > 0 ? formatINR(discPerUnit) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right font-bold text-zinc-950 tabular-nums">
                      {amount > 0 ? formatINR(amount) : '—'}
                    </td>
                  </tr>
                );
              })}
              {Array.from({ length: emptyRowCount }).map((_, idx) => {
                const rowIdx = activeRows.length + idx;
                return (
                  <tr
                    key={`empty_${idx}`}
                    className={`border-b border-zinc-200 h-[27px] ${
                      rowIdx % 2 === 1 ? 'bg-zinc-50/50' : 'bg-white'
                    }`}
                  >
                    <td className="py-1.5 px-1.5 border-r border-zinc-200 text-transparent">.</td>
                    <td className="py-1.5 px-2.5 border-r border-zinc-200"></td>
                    <td className="py-1.5 px-1.5 border-r border-zinc-200"></td>
                    <td className="py-1.5 px-2 border-r border-zinc-200"></td>
                    <td className="py-1.5 px-1.5 border-r border-zinc-200"></td>
                    <td className="py-1.5 px-2"></td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals Block inside same crisp frame */}
          <div className="border-t border-zinc-900 flex flex-col sm:flex-row items-stretch">
            <div className="flex-1 p-2.5 border-b sm:border-b-0 sm:border-r border-zinc-300 flex flex-col justify-between bg-zinc-50/40">
              <div>
                <span className="text-[9.5px] uppercase tracking-[0.08em] text-zinc-500 font-semibold">
                  Amount in Words
                </span>
                <p className="text-[11px] font-semibold text-zinc-900 mt-0.5">
                  {numberToIndianWords(grandTotal)}
                </p>
              </div>
              {notes.trim() && (
                <p className="text-[10.5px] text-zinc-600 mt-1.5 pt-1 border-t border-zinc-200">
                  Note: {notes.trim()}
                </p>
              )}
            </div>

            <div className="w-full sm:w-52 shrink-0 flex flex-col justify-between">
              {discountAmt > 0 && (
                <div>
                  <div className="flex items-center justify-between px-3 py-1 border-b border-zinc-200 text-[11px]">
                    <span className="text-zinc-600">Gross Total</span>
                    <span className="tabular-nums font-medium">₹{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-1 border-b border-zinc-200 text-[11px]">
                    <span className="text-zinc-600">Total Discount</span>
                    <span className="tabular-nums font-medium text-zinc-800">-₹{formatINR(discountAmt)}</span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-100 mt-auto">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-zinc-950">
                  Total
                </span>
                <span className="font-mono-tabular text-[15.5px] font-extrabold text-zinc-950">
                  ₹{formatINR(grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* UPI QR & Center-Aligned Signatory Footer */}
      <div className="pt-4 mt-4 border-t border-zinc-300 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="border border-zinc-300 rounded-[4px] p-1 bg-white shrink-0">
            {qrSvg ? (
              <div
                className="w-[86px] h-[86px] [&>svg]:w-full [&>svg]:h-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
                aria-label={`UPI QR Code for ${UPI_ID}`}
              />
            ) : (
              <div className="w-[86px] h-[86px] flex items-center justify-center text-[10px] text-zinc-400">
                UPI QR
              </div>
            )}
          </div>
          <div className="text-[10.5px] leading-relaxed">
            <div className="font-bold text-zinc-900 uppercase tracking-wide text-[10px]">
              Scan to Pay (UPI)
            </div>
            <div className="font-mono-tabular text-[11px] font-semibold text-zinc-900 mt-0.5">
              {UPI_ID}
            </div>
            <div className="text-zinc-600">
              {BUSINESS_NAME}
            </div>
            {grandTotal > 0 && (
              <div className="text-zinc-900 font-bold tabular-nums mt-0.5">
                Payable: ₹{formatINR(grandTotal)}
              </div>
            )}
          </div>
        </div>

        <div className="text-center shrink-0 flex flex-col items-center">
          <div className="text-[10px] text-zinc-500 mb-1">Kan lawm e</div>
          <img
            src="/assets/aistudio/Puia_Signature_e4800760.png"
            alt="Authorised Signature"
            className="h-11 w-auto object-contain mx-auto mb-0.5 select-none"
          />
          <div className="border-t border-zinc-400 pt-1 px-3 text-[10.5px] font-semibold text-zinc-800 text-center">
            For {BUSINESS_NAME}
          </div>
        </div>
      </div>
    </div>
  );
};
