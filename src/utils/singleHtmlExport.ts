import { QR_MINIMAL_SOURCE } from './qrMinimal';
import { K9_LOGO_SVG_MARKUP } from './logoSvg';
import { SIGNATURE_DATA_URI } from './signatureData';

export function buildStandaloneSingleHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>K9 DAIRY DELIGHTS — Cash Memo &amp; Billing</title>
<style>
  :root {
    --bg: #f6f6f3;
    --surface: #ffffff;
    --ink: #16181a;
    --muted: #5a6068;
    --border: #e5e5e0;
    --border-strong: #d4d4ce;
    --accent: #14532d;
    --accent-hover: #0f3d22;
    --font-sans: 'Plus Jakarta Sans', 'Avenir Next', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'JetBrains Mono', 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  .tabular { font-variant-numeric: tabular-nums; }
  .mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }

  /* Top Header */
  .topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(255,255,255,0.94);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--border);
  }
  .topbar-inner {
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 16px;
    height: 54px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  .brand {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.02em;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .nav-links {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .nav-btn {
    background: none;
    border: none;
    padding: 8px 4px;
    font-size: 14px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    white-space: nowrap;
  }
  .nav-btn.active {
    color: var(--ink);
    border-bottom-color: var(--accent);
  }
  .btn-primary {
    background: var(--accent);
    color: #fff;
    border: none;
    border-radius: 10px;
    min-height: 40px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-primary:hover { background: var(--accent-hover); }
  .btn-secondary {
    background: #fff;
    color: var(--ink);
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    min-height: 40px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-secondary:hover { background: #f3f4f6; }
  .btn-ghost {
    background: #f1f1ed;
    color: var(--ink);
    border: none;
    border-radius: 10px;
    min-height: 38px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }

  .container {
    max-width: 1240px;
    margin: 0 auto;
    padding: 18px 16px 84px;
  }
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr;
    gap: 22px;
    align-items: start;
  }
  @media (min-width: 1024px) {
    .grid-2 { grid-template-columns: 1.25fr 1fr; }
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 16px;
    margin-bottom: 16px;
  }
  .card-title {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 700;
  }
  .card-sub {
    margin: 0 0 12px;
    font-size: 12px;
    color: var(--muted);
  }
  .row { display: flex; gap: 12px; flex-wrap: wrap; }
  .col { flex: 1; min-width: 150px; }
  label.lbl {
    display: block;
    font-size: 11px;
    font-weight: 600;
    color: var(--muted);
    margin-bottom: 5px;
  }
  input[type="text"],
  input[type="tel"],
  input[type="date"],
  input[type="number"],
  input[type="search"],
  select {
    width: 100%;
    min-height: 42px;
    padding: 8px 12px;
    font-size: 14px;
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    background: #fff;
    color: var(--ink);
    outline: none;
  }
  input:focus, select:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px rgba(20,83,45,0.16);
  }

  .seg {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    background: #f1f1ed;
    padding: 4px;
    border-radius: 10px;
    min-height: 42px;
  }
  .seg button {
    border: none;
    background: transparent;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
  }
  .seg button.active {
    background: #fff;
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
  }

  .item-box {
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px;
    background: #fafaf8;
    margin-bottom: 10px;
  }
  .qty-wrap {
    display: flex;
    align-items: center;
  }
  .qty-wrap button {
    min-width: 40px;
    min-height: 42px;
    border: 1px solid var(--border-strong);
    background: #fff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }
  .qty-wrap button:first-child { border-right: none; border-radius: 10px 0 0 10px; }
  .qty-wrap button:last-child { border-left: none; border-radius: 0 10px 10px 0; }
  .qty-wrap input { border-radius: 0; text-align: center; }

  .total-strip {
    background: #f1f1ed;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 12px;
  }

  .cust-dropdown {
    position: absolute;
    left: 0;
    right: 0;
    top: 100%;
    margin-top: 4px;
    background: #fff;
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    box-shadow: 0 10px 24px rgba(0,0,0,0.1);
    max-height: 210px;
    overflow-y: auto;
    z-index: 20;
  }
  .cust-opt {
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    border-bottom: 1px solid var(--border);
    padding: 10px 12px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .cust-opt:hover { background: #f8f8f5; }

  .mobile-tabs {
    display: flex;
    gap: 4px;
    background: #e7e7e2;
    padding: 4px;
    border-radius: 12px;
    margin-bottom: 14px;
  }
  .mobile-tabs button {
    flex: 1;
    min-height: 40px;
    border: none;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
  }
  .mobile-tabs button.active {
    background: #fff;
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
  }
  @media (min-width: 1024px) {
    .mobile-tabs { display: none; }
  }
  @media (max-width: 1023px) {
    .pane-hidden-mobile { display: none !important; }
    .nav-links { display: none; }
  }

  .mobile-bottom-nav {
    display: none;
  }
  @media (max-width: 1023px) {
    .mobile-bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 58px;
      background: rgba(255,255,255,0.96);
      backdrop-filter: blur(8px);
      border-top: 1px solid var(--border);
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      z-index: 40;
    }
    .mobile-bottom-nav button {
      border: none;
      background: none;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .mobile-bottom-nav button.active { color: var(--accent); }
  }

  /* A5 Cash Memo Styles */
  #a5-cash-memo {
    background: #ffffff;
    color: #111827;
    border: 1px solid #cbd5e1;
    width: 100%;
    max-width: 148mm;
    min-height: 192mm;
    margin: 0 auto;
    padding: 18px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 12px;
    line-height: 1.35;
  }
  .memo-head {
    border-bottom: 2px solid #18181b;
    padding-bottom: 12px;
    margin-bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }
  .memo-card {
    width: 148px;
    border: 1px solid #18181b;
    border-radius: 4px;
    overflow: hidden;
    background: #fff;
    flex-shrink: 0;
  }
  .memo-card-top {
    background: #18181b;
    color: #fff;
    text-align: center;
    padding: 4px 8px;
    font-size: 9.5px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    font-weight: 700;
  }
  .memo-card-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 9px;
  }
  .memo-cust {
    border: 1px solid #d4d4d8;
    border-radius: 4px;
    padding: 8px 11px;
    margin-bottom: 12px;
    background: #fafafa;
  }
  .memo-ledger {
    border: 1px solid #18181b;
    border-radius: 4px;
    overflow: hidden;
  }
  table.memo-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }
  table.memo-table th, table.memo-table td {
    border-right: 1px solid #e4e4e7;
    border-bottom: 1px solid #e4e4e7;
    padding: 7px 7px;
  }
  table.memo-table th:last-child, table.memo-table td:last-child {
    border-right: none;
  }
  table.memo-table th {
    background: #18181b;
    color: #ffffff;
    border-right-color: #3f3f46;
    border-bottom: 1px solid #18181b;
    font-weight: 600;
  }
  .memo-totals-bar {
    border-top: 1px solid #18181b;
    display: flex;
    flex-wrap: wrap;
  }
  .memo-words {
    flex: 1;
    min-width: 180px;
    padding: 9px 11px;
    border-right: 1px solid #d4d4d8;
    background: #fafafa;
  }
  .memo-sum {
    width: 196px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .memo-sum-row {
    display: flex;
    justify-content: space-between;
    padding: 5px 11px;
    border-bottom: 1px solid #e4e4e7;
    font-size: 11px;
  }
  .memo-grand {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 9px 11px;
    background: #f4f4f5;
    font-weight: 800;
    font-size: 15px;
    margin-top: auto;
  }
  .memo-foot {
    border-top: 1px solid #d4d4d8;
    padding-top: 12px;
    margin-top: 14px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
  }

  .list-item {
    padding: 14px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .list-item:last-child { border-bottom: none; }

  @page {
    size: A5 portrait;
    margin: 7mm;
  }
  @media print {
    html, body {
      background: #ffffff !important;
      margin: 0 !important;
      padding: 0 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .no-print { display: none !important; }
    .container { padding: 0 !important; margin: 0 !important; max-width: 100% !important; }
    .grid-2 { display: block !important; }
    .pane-hidden-mobile { display: block !important; }
    #a5-cash-memo {
      width: 100% !important;
      max-width: 100% !important;
      min-height: 188mm !important;
      border: 1.25px solid #111827 !important;
      padding: 6mm 7mm !important;
      margin: 0 auto !important;
      page-break-inside: avoid !important;
    }
  }
</style>
</head>
<body>
  <header class="topbar no-print">
    <div class="topbar-inner">
      <div class="brand">K9 DAIRY DELIGHTS</div>
      <nav class="nav-links">
        <button class="nav-btn active" id="nav-billing" onclick="switchTab('billing')">Billing</button>
        <button class="nav-btn" id="nav-customers" onclick="switchTab('customers')">Customers</button>
        <button class="nav-btn" id="nav-history" onclick="switchTab('history')">History</button>
      </nav>
      <button class="btn-primary" onclick="startNewMemo()">New Memo</button>
    </div>
  </header>

  <main class="container">
    <!-- BILLING VIEW -->
    <div id="view-billing">
      <div class="mobile-tabs no-print">
        <button id="mtab-form" class="active" onclick="setMobilePane('form')">Bill Entry</button>
        <button id="mtab-preview" onclick="setMobilePane('preview')">A5 Preview</button>
      </div>

      <div class="grid-2">
        <div id="billing-form-pane" class="no-print">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;flex-wrap:wrap;">
              <div>
                <div style="font-size:11px;color:var(--muted);font-weight:600;">Cash Memo Number</div>
                <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
                  <span id="ui-memo-no" class="mono" style="font-size:20px;font-weight:800;">K9-0001</span>
                  <button class="btn-ghost" style="min-height:28px;padding:3px 8px;" onclick="toggleSeqEdit()">Adjust</button>
                </div>
                <div id="seq-edit-row" style="display:none;margin-top:8px;gap:6px;align-items:center;">
                  <input type="number" id="seq-input" min="1" style="width:90px;min-height:34px;padding:4px 8px;" />
                  <button class="btn-primary" style="min-height:34px;padding:4px 12px;" onclick="applySeqEdit()">Set</button>
                  <button class="btn-ghost" style="min-height:34px;" onclick="toggleSeqEdit(false)">Cancel</button>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span id="toast-msg" style="font-size:12px;font-weight:600;color:var(--accent);"></span>
                <button class="btn-ghost" onclick="startNewMemo()">Next Memo</button>
              </div>
            </div>

            <div>
              <label class="lbl" for="f-date">Date</label>
              <input type="date" id="f-date" style="max-width:260px;" oninput="updateField('date', this.value)" />
            </div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
              <div>
                <h2 class="card-title">Customer Details</h2>
                <p class="card-sub" style="margin-bottom:0;">Select a saved customer or save new customer details.</p>
              </div>
              <button class="btn-secondary" style="color:var(--accent);border-color:rgba(20,83,45,0.35);" onclick="saveCurrentCustomer()">Save Customer</button>
            </div>

            <div style="position:relative;margin-bottom:10px;">
              <label class="lbl" for="f-cname">Customer Name</label>
              <input type="text" id="f-cname" placeholder="Enter customer name" onfocus="openCustSuggest()" oninput="onCustomerNameInput(this.value)" onblur="setTimeout(closeCustSuggest, 180)" />
              <div id="cust-suggest" class="cust-dropdown" style="display:none;"></div>
            </div>

            <div class="row">
              <div class="col">
                <label class="lbl" for="f-cphone">Phone / WhatsApp (Optional)</label>
                <input type="tel" id="f-cphone" placeholder="Mobile number" oninput="updateField('customerPhone', this.value)" />
              </div>
              <div class="col">
                <label class="lbl" for="f-caddr">Address / Locality (Optional)</label>
                <input type="text" id="f-caddr" placeholder="Address or locality" oninput="updateField('customerAddress', this.value)" />
              </div>
            </div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
              <div>
                <h2 class="card-title">Items</h2>
                <p class="card-sub" style="margin-bottom:0;">Select item and enter quantity &amp; rate manually.</p>
              </div>
              <button class="btn-primary" onclick="addLineItem()">+ Add Item</button>
            </div>

            <div id="items-container"></div>

            <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
              <label class="lbl" for="f-notes">Receipt Note (Optional)</label>
              <input type="text" id="f-notes" placeholder="e.g. Delivered fresh" oninput="updateField('notes', this.value)" />
            </div>

            <div class="total-strip">
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--muted);">Grand Total</div>
                <div id="ui-grand-total" class="mono" style="font-size:24px;font-weight:800;">₹0.00</div>
              </div>
              <button class="btn-secondary" onclick="saveCurrentMemo(true)">Save Memo</button>
            </div>
          </div>

          <div class="row" style="gap:10px;">
            <button class="btn-primary" style="flex:2;min-height:46px;" onclick="printA5Memo()">Print / Save as PDF (A5)</button>
            <button class="btn-secondary" style="flex:1;min-height:46px;" onclick="shareWhatsApp()">Share on WhatsApp</button>
            <button class="btn-secondary" style="min-height:46px;" onclick="copyReceiptText()">Copy Text</button>
          </div>
        </div>

        <!-- LIVE A5 RECEIPT PREVIEW -->
        <div id="billing-preview-pane" class="pane-hidden-mobile">
          <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:12px;color:var(--muted);font-weight:600;">A5 Cash Memo Preview (148 × 210 mm)</span>
            <button class="btn-primary" style="min-height:34px;padding:6px 12px;" onclick="printA5Memo()">Print / Save PDF</button>
          </div>
          <div id="a5-cash-memo"></div>
        </div>
      </div>
    </div>

    <!-- CUSTOMERS VIEW -->
    <div id="view-customers" class="no-print" style="display:none;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
        <div>
          <h1 style="margin:0;font-size:20px;font-weight:800;">Saved Customers</h1>
          <p id="cust-count-sub" style="margin:2px 0 0;font-size:13px;color:var(--muted);">Stored offline in this browser</p>
        </div>
        <button class="btn-primary" onclick="openNewCustomerForm()">+ Add Customer</button>
      </div>

      <div id="cust-editor-card" class="card" style="display:none;">
        <h2 class="card-title" id="cust-editor-title">Add Customer</h2>
        <div class="row" style="margin-top:10px;">
          <div class="col"><label class="lbl">Customer Name *</label><input type="text" id="ce-name" /></div>
          <div class="col"><label class="lbl">Phone / WhatsApp</label><input type="tel" id="ce-phone" /></div>
        </div>
        <div class="row" style="margin-top:10px;">
          <div class="col"><label class="lbl">Address / Locality</label><input type="text" id="ce-addr" /></div>
          <div class="col"><label class="lbl">Notes</label><input type="text" id="ce-notes" /></div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
          <button class="btn-secondary" onclick="closeCustEditor()">Cancel</button>
          <button class="btn-primary" onclick="submitCustEditor()">Save Customer</button>
        </div>
      </div>

      <input type="search" id="cust-search" placeholder="Search saved customers..." oninput="renderCustomersTab()" style="margin-bottom:12px;" />
      <div id="customers-list" class="card" style="padding:0;overflow:hidden;"></div>
    </div>

    <!-- HISTORY VIEW -->
    <div id="view-history" class="no-print" style="display:none;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
        <div>
          <h1 style="margin:0;font-size:20px;font-weight:800;">Memo History</h1>
          <p id="hist-count-sub" style="margin:2px 0 0;font-size:13px;color:var(--muted);">Stored offline on this device</p>
        </div>
      </div>
      <input type="search" id="hist-search" placeholder="Search memo number or customer..." oninput="renderHistoryTab()" style="margin-bottom:12px;" />
      <div id="history-list" class="card" style="padding:0;overflow:hidden;"></div>
    </div>
  </main>

  <nav class="mobile-bottom-nav no-print">
    <button id="bnav-billing" class="active" onclick="switchTab('billing')">Billing</button>
    <button id="bnav-customers" onclick="switchTab('customers')">Customers</button>
    <button id="bnav-history" onclick="switchTab('history')">History</button>
  </nav>

<script>
${QR_MINIMAL_SOURCE}
</script>
<script>
(function() {
  var UPI_ID = 'apuiifanai187@oksbi';
  var BUSINESS_NAME = 'K9 DAIRY DELIGHTS';
  var BUSINESS_HEADING = 'DAIRY DELIGHTS';
  var BUSINESS_ADDRESS = 'J-77 Republic Venglai, Aizawl';
  var BUSINESS_CONTACT = 'Contact : 9774462943/8794634265';
  var K9_LOGO_SVG = ${JSON.stringify(K9_LOGO_SVG_MARKUP)};
  var SIGNATURE_IMG_URI = ${JSON.stringify(SIGNATURE_DATA_URI)};
  var KEY_SEQ = 'k9_dairy_memo_seq';
  var KEY_CUST = 'k9_dairy_customers';
  var KEY_MEMO = 'k9_dairy_memos';

  function getTodayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function formatMemoNo(n) {
    return 'K9-' + String(Math.max(1, parseInt(n, 10) || 1)).padStart(4, '0');
  }

  function initSeqOnOpen() {
    try {
      var raw = localStorage.getItem(KEY_SEQ);
      if (raw === null) {
        localStorage.setItem(KEY_SEQ, '1');
        return 1;
      }
      var next = (parseInt(raw, 10) || 0) + 1;
      localStorage.setItem(KEY_SEQ, String(next));
      return next;
    } catch (e) {
      return 1;
    }
  }

  function loadJson(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function createItem() {
    return {
      id: 'it_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      itemType: 'Sweet Dhoi',
      customName: '',
      unit: '',
      quantity: '1',
      rate: '',
      discount: ''
    };
  }

  var state = {
    seq: initSeqOnOpen(),
    date: getTodayISO(),
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    paymentMode: 'Cash',
    discount: '',
    notes: '',
    items: [createItem()],
    customers: loadJson(KEY_CUST),
    memos: loadJson(KEY_MEMO),
    activeTab: 'billing',
    mobilePane: 'form',
    editingCustId: null
  };

  function posNum(v) {
    var n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function fmtINR(n) {
    return (isFinite(n) ? n : 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(p[1],10)-1] || p[1];
    return p[2] + ' ' + m + ' ' + p[0];
  }

  function itemDisplayName(it) {
    return it.itemType === 'Custom' ? (it.customName.trim() || 'Custom Item') : it.itemType;
  }

  function lineDiscPerUnit(it) {
    return Math.min(posNum(it.rate), posNum(it.discount));
  }

  function lineNetRate(it) {
    return Math.max(0, Math.round((posNum(it.rate) - lineDiscPerUnit(it)) * 100) / 100);
  }

  function lineAmount(it) {
    return Math.round(posNum(it.quantity) * lineNetRate(it) * 100) / 100;
  }

  function calcTotals() {
    var gross = 0;
    var itemDisc = 0;
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var q = posNum(it.quantity);
      gross += Math.round(q * posNum(it.rate) * 100) / 100;
      itemDisc += Math.round(q * lineDiscPerUnit(it) * 100) / 100;
    }
    var netAfter = Math.max(0, Math.round((gross - itemDisc) * 100) / 100);
    var extra = Math.min(posNum(state.discount), netAfter);
    var disc = Math.round((itemDisc + extra) * 100) / 100;
    var grand = Math.max(0, Math.round((gross - disc) * 100) / 100);
    return { subtotal: Math.round(gross * 100) / 100, discount: disc, grandTotal: grand };
  }

  function numToWords(num) {
    var whole = Math.floor(num);
    var paise = Math.round((num - whole) * 100);
    if (whole === 0 && paise === 0) return 'Cheng bial chauh';
    var roots = ['','khat','hnih','thum','li','nga','ruk','sarih','riat','kua'];
    var ones = ['','pakhat','pahnih','pathum','pali','panga','paruk','pasarih','pariat','pakua'];
    function two(n) {
      if (n <= 0) return '';
      if (n < 10) return ones[n];
      var t = Math.floor(n / 10), u = n % 10;
      var tw = t === 1 ? 'sawm' : 'sawm' + roots[t];
      return u > 0 ? tw + ' ' + ones[u] : tw;
    }
    function conv(n) {
      if (n <= 0) return '';
      var parts = [];
      var cr = Math.floor(n / 10000000); n %= 10000000;
      if (cr > 0) parts.push(cr < 10 ? 'vaibelchhe ' + roots[cr] : 'vaibelchhe ' + conv(cr));
      var lk = Math.floor(n / 100000); n %= 100000;
      if (lk > 0) parts.push(lk < 10 ? 'nuai' + roots[lk] : 'nuai ' + two(lk));
      var tt = Math.floor(n / 10000); n %= 10000;
      if (tt > 0) parts.push('sing' + roots[tt]);
      var th = Math.floor(n / 1000); n %= 1000;
      if (th > 0) parts.push('sang' + roots[th]);
      var hu = Math.floor(n / 100); n %= 100;
      if (hu > 0) parts.push(hu === 1 ? (n > 0 ? 'za' : 'zakhat') : 'za' + roots[hu]);
      if (n > 0) parts.push(two(n));
      if (parts.length === 1) return parts[0];
      var last = parts.pop();
      return parts.join(' ') + ' leh ' + last;
    }
    var segs = [];
    if (whole > 0) segs.push('Cheng ' + conv(whole));
    if (paise > 0) segs.push('paisa ' + two(paise));
    return segs.join(' leh ') + ' chauh';
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function showToast(msg) {
    var el = document.getElementById('toast-msg');
    if (el) el.textContent = msg;
    setTimeout(function() { if (el && el.textContent === msg) el.textContent = ''; }, 2400);
  }

  function renderItems() {
    var container = document.getElementById('items-container');
    var html = '';
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var amt = lineAmount(it);
      var discU = lineDiscPerUnit(it);
      var netU = lineNetRate(it);
      var rateN = posNum(it.rate);
      html += '<div class="item-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<div><span style="font-size:12px;font-weight:700;color:var(--muted);">Item ' + (i + 1) + '</span>' +
          (rateN > 0 && discU > 0 ? '<span class="item-net" style="font-size:11px;font-weight:600;color:var(--accent);margin-left:6px;">· Net ₹' + fmtINR(netU) + '/unit</span>' : '<span class="item-net"></span>') +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span class="mono" style="font-weight:800;font-size:14px;">₹' + fmtINR(amt) + '</span>' +
            '<button type="button" class="btn-ghost" style="min-height:30px;padding:2px 8px;color:#b91c1c;" onclick="removeLineItem(\\'' + it.id + '\\')">Remove</button>' +
          '</div>' +
        '</div>' +
        '<div class="row" style="margin-bottom:8px;">' +
          '<div class="col">' +
            '<label class="lbl">Item Selection</label>' +
            '<select onchange="updateLineItem(\\'' + it.id + '\\', \\'itemType\\', this.value)">' +
              '<option value="Sweet Dhoi"' + (it.itemType==='Sweet Dhoi'?' selected':'') + '>Sweet Dhoi</option>' +
              '<option value="Plain Dhoi"' + (it.itemType==='Plain Dhoi'?' selected':'') + '>Plain Dhoi</option>' +
              '<option value="Rasmalai"' + (it.itemType==='Rasmalai'?' selected':'') + '>Rasmalai</option>' +
              '<option value="Custom"' + (it.itemType==='Custom'?' selected':'') + '>Custom Item</option>' +
            '</select>' +
          '</div>' +
          (it.itemType === 'Custom' ?
            '<div class="col"><label class="lbl">Custom Name</label><input type="text" placeholder="Item name" value="' + escHtml(it.customName) + '" oninput="updateLineItem(\\'' + it.id + '\\', \\'customName\\', this.value)" /></div>' : '') +
          '<div class="col" style="max-width:140px;">' +
            '<label class="lbl">Pack / Unit</label>' +
            '<input type="text" placeholder="e.g. cup, kg" value="' + escHtml(it.unit) + '" oninput="updateLineItem(\\'' + it.id + '\\', \\'unit\\', this.value)" />' +
          '</div>' +
        '</div>' +
        '<div class="row">' +
          '<div class="col">' +
            '<label class="lbl">Quantity</label>' +
            '<div class="qty-wrap">' +
              '<button type="button" onclick="stepQty(\\'' + it.id + '\\', -1)">−</button>' +
              '<input type="number" inputmode="decimal" step="any" min="0" value="' + escHtml(it.quantity) + '" oninput="updateLineItem(\\'' + it.id + '\\', \\'quantity\\', this.value)" />' +
              '<button type="button" onclick="stepQty(\\'' + it.id + '\\', 1)">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="col">' +
            '<label class="lbl">Rate (₹)</label>' +
            '<input type="number" inputmode="decimal" step="any" min="0" placeholder="Enter rate" value="' + escHtml(it.rate) + '" oninput="updateLineItem(\\'' + it.id + '\\', \\'rate\\', this.value)" />' +
          '</div>' +
          '<div class="col">' +
            '<label class="lbl">Discount (per 1 item) (₹)</label>' +
            '<input type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="' + escHtml(it.discount || '') + '" oninput="updateLineItem(\\'' + it.id + '\\', \\'discount\\', this.value)" />' +
          '</div>' +
        '</div>' +
      '</div>';
    }
    container.innerHTML = html;
  }

  function renderPreview() {
    var memoNo = formatMemoNo(state.seq);
    document.getElementById('ui-memo-no').textContent = memoNo;
    var totals = calcTotals();
    document.getElementById('ui-grand-total').textContent = '₹' + fmtINR(totals.grandTotal);

    var upiUri = 'upi://pay?pa=' + encodeURIComponent(UPI_ID) + '&pn=' + encodeURIComponent(BUSINESS_NAME) + '&cu=INR' +
      (totals.grandTotal > 0 ? '&am=' + totals.grandTotal.toFixed(2) : '') +
      '&tn=' + encodeURIComponent('Cash Memo ' + memoNo);

    var qrSvg = window.generateQrSvg ? window.generateQrSvg(upiUri, 92) : '';

    var rowsHtml = '';
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var q = posNum(it.quantity);
      var r = posNum(it.rate);
      var d = lineDiscPerUnit(it);
      var a = lineAmount(it);
      var u = it.unit.trim() ? ' (' + escHtml(it.unit.trim()) + ')' : '';
      var bg = i % 2 === 1 ? '#fafafa' : '#ffffff';
      rowsHtml += '<tr style="background:' + bg + ';">' +
        '<td style="text-align:center;color:#71717a;" class="tabular">' + (i + 1) + '</td>' +
        '<td style="font-weight:600;">' + escHtml(itemDisplayName(it)) + '<span style="font-weight:400;color:#71717a;">' + u + '</span></td>' +
        '<td style="text-align:right;font-weight:500;" class="tabular">' + (q > 0 ? q : '—') + '</td>' +
        '<td style="text-align:right;" class="tabular">' + (r > 0 ? fmtINR(r) : '—') + '</td>' +
        '<td style="text-align:right;color:#52525b;" class="tabular">' + (d > 0 ? fmtINR(d) : '—') + '</td>' +
        '<td style="text-align:right;font-weight:700;" class="tabular">' + (a > 0 ? fmtINR(a) : '—') + '</td>' +
      '</tr>';
    }
    var emptyRows = Math.max(0, 6 - state.items.length);
    for (var e = 0; e < emptyRows; e++) {
      var eBg = (state.items.length + e) % 2 === 1 ? '#fafafa' : '#ffffff';
      rowsHtml += '<tr style="height:26px;background:' + eBg + ';"><td style="color:transparent;">.</td><td></td><td></td><td></td><td></td><td></td></tr>';
    }

    var contactParts = [];
    if (state.customerPhone.trim()) contactParts.push(escHtml(state.customerPhone.trim()));
    if (state.customerAddress.trim()) contactParts.push(escHtml(state.customerAddress.trim()));

    var sumHtml = '';
    if (totals.discount > 0) {
      sumHtml += '<div><div class="memo-sum-row"><span>Gross Total</span><span class="tabular">₹' + fmtINR(totals.subtotal) + '</span></div>' +
                 '<div class="memo-sum-row"><span>Total Discount</span><span class="tabular">-₹' + fmtINR(totals.discount) + '</span></div></div>';
    }
    sumHtml += '<div class="memo-grand"><span>TOTAL</span><span class="mono">₹' + fmtINR(totals.grandTotal) + '</span></div>';

    document.getElementById('a5-cash-memo').innerHTML =
      '<div>' +
        '<div class="memo-head">' +
          '<div style="min-width:0;">' +
            '<div style="width:76px;height:52px;margin-bottom:5px;">' + K9_LOGO_SVG + '</div>' +
            '<div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;line-height:1.15;">' + BUSINESS_HEADING + '</div>' +
            '<div style="font-size:11px;font-weight:600;color:#3f3f46;margin-top:2px;">' + BUSINESS_ADDRESS + '</div>' +
            '<div class="tabular" style="font-size:10.5px;font-weight:600;color:#3f3f46;margin-top:2px;">' + BUSINESS_CONTACT + '</div>' +
          '</div>' +
          '<div class="memo-card">' +
            '<div class="memo-card-top">Cash Memo</div>' +
            '<div class="memo-card-row" style="border-bottom:1px solid #e4e4e7;">' +
              '<span style="font-size:10px;color:#71717a;font-weight:600;">No.</span>' +
              '<span class="mono" style="font-size:13.5px;font-weight:800;color:#09090b;">' + memoNo + '</span>' +
            '</div>' +
            '<div class="memo-card-row" style="background:#fafafa;">' +
              '<span style="font-size:10px;color:#71717a;font-weight:600;">Date</span>' +
              '<span class="tabular" style="font-size:10.5px;font-weight:700;color:#27272a;">' + fmtDate(state.date) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="memo-cust">' +
          '<div style="min-width:0;">' +
            '<div style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;font-weight:700;">Billed To</div>' +
            '<div style="font-size:13.5px;font-weight:700;margin-top:2px;">' + escHtml(state.customerName.trim() || 'Walk-in Customer') + '</div>' +
            (contactParts.length ? '<div style="font-size:11px;color:#52525b;margin-top:2px;">' + contactParts.join(' · ') + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="memo-ledger">' +
          '<table class="memo-table">' +
            '<thead><tr>' +
              '<th style="width:24px;text-align:center;">#</th>' +
              '<th style="text-align:left;">Item Description</th>' +
              '<th style="width:42px;text-align:right;">Qty</th>' +
              '<th style="width:62px;text-align:right;">Rate (₹)</th>' +
              '<th style="width:66px;text-align:right;padding:5px 6px;"><div>Disc (₹)</div><div style="font-size:8.5px;font-weight:400;color:#d4d4d8;line-height:1.15;">(per 1 item)</div></th>' +
              '<th style="width:74px;text-align:right;">Amount (₹)</th>' +
            '</tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>' +
          '<div class="memo-totals-bar">' +
            '<div class="memo-words">' +
              '<div style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;font-weight:700;">Amount in Words</div>' +
              '<div style="font-size:11px;font-weight:600;margin-top:2px;">' + escHtml(numToWords(totals.grandTotal)) + '</div>' +
              (state.notes.trim() ? '<div style="font-size:10.5px;color:#52525b;margin-top:5px;padding-top:4px;border-top:1px solid #e4e4e7;">Note: ' + escHtml(state.notes.trim()) + '</div>' : '') +
            '</div>' +
            '<div class="memo-sum">' + sumHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="memo-foot">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<div style="border:1px solid #d4d4d8;border-radius:4px;padding:3px;background:#fff;flex-shrink:0;">' + qrSvg + '</div>' +
          '<div style="font-size:10.5px;line-height:1.45;">' +
            '<div style="font-weight:800;text-transform:uppercase;font-size:10px;">Scan to Pay (UPI)</div>' +
            '<div class="mono" style="font-weight:700;font-size:11px;">' + UPI_ID + '</div>' +
            '<div style="color:#52525b;">' + BUSINESS_NAME + '</div>' +
            (totals.grandTotal > 0 ? '<div class="tabular" style="font-weight:700;">Payable: ₹' + fmtINR(totals.grandTotal) + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div style="text-align:center;flex-shrink:0;display:flex;flex-direction:column;align-items:center;">' +
          '<div style="font-size:10px;color:#71717a;margin-bottom:3px;">Kan lawm e</div>' +
          '<img src="' + SIGNATURE_IMG_URI + '" alt="Authorised Signature" style="height:44px;width:auto;display:block;margin:0 auto 2px auto;" />' +
          '<div style="border-top:1px solid #a1a1aa;padding:4px 10px 0 10px;font-size:10.5px;font-weight:700;text-align:center;">For ' + BUSINESS_NAME + '</div>' +
        '</div>' +
      '</div>';
  }

  function syncFormInputs() {
    document.getElementById('f-date').value = state.date;
    document.getElementById('f-cname').value = state.customerName;
    document.getElementById('f-cphone').value = state.customerPhone;
    document.getElementById('f-caddr').value = state.customerAddress;
    document.getElementById('f-notes').value = state.notes;
  }

  window.updateField = function(k, v) {
    state[k] = v;
    renderPreview();
  };

  window.setPaymentMode = function(mode) {
    state.paymentMode = mode;
    syncFormInputs();
    renderPreview();
  };

  window.addLineItem = function() {
    state.items.push(createItem());
    renderItems();
    renderPreview();
  };

  window.removeLineItem = function(id) {
    if (state.items.length <= 1) {
      state.items = [createItem()];
    } else {
      state.items = state.items.filter(function(it) { return it.id !== id; });
    }
    renderItems();
    renderPreview();
  };

  window.updateLineItem = function(id, field, val) {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].id === id) {
        state.items[i][field] = val;
        break;
      }
    }
    if (field === 'itemType') renderItems();
    else {
      // update line amount badge without losing input focus
      renderPreview();
      var boxes = document.querySelectorAll('#items-container .item-box');
      for (var i = 0; i < state.items.length; i++) {
        var amt = lineAmount(state.items[i]);
        var discU = lineDiscPerUnit(state.items[i]);
        var netU = lineNetRate(state.items[i]);
        var rateN = posNum(state.items[i].rate);
        if (boxes[i]) {
          var monoSpan = boxes[i].querySelector('.mono');
          if (monoSpan) monoSpan.textContent = '₹' + fmtINR(amt);
          var netSpan = boxes[i].querySelector('.item-net');
          if (netSpan) {
            netSpan.textContent = rateN > 0 && discU > 0 ? ' · Net ₹' + fmtINR(netU) + '/unit' : '';
          }
        }
      }
      return;
    }
    renderPreview();
  };

  window.stepQty = function(id, delta) {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].id === id) {
        var cur = posNum(state.items[i].quantity);
        var nxt = Math.max(0.5, Math.round((cur + delta) * 100) / 100);
        state.items[i].quantity = String(nxt);
        break;
      }
    }
    renderItems();
    renderPreview();
  };

  window.toggleSeqEdit = function(force) {
    var row = document.getElementById('seq-edit-row');
    var show = typeof force === 'boolean' ? force : row.style.display === 'none';
    row.style.display = show ? 'flex' : 'none';
    if (show) document.getElementById('seq-input').value = String(state.seq);
  };

  window.applySeqEdit = function() {
    var val = parseInt(document.getElementById('seq-input').value, 10);
    if (isFinite(val) && val >= 1) {
      state.seq = val;
      try { localStorage.setItem(KEY_SEQ, String(val)); } catch (e) {}
      toggleSeqEdit(false);
      renderPreview();
      showToast('Memo set to ' + formatMemoNo(val));
    }
  };

  window.startNewMemo = function() {
    state.seq += 1;
    try { localStorage.setItem(KEY_SEQ, String(state.seq)); } catch (e) {}
    state.date = getTodayISO();
    state.customerName = '';
    state.customerPhone = '';
    state.customerAddress = '';
    state.discount = '';
    state.notes = '';
    state.paymentMode = 'Cash';
    state.items = [createItem()];
    switchTab('billing');
    syncFormInputs();
    renderItems();
    renderPreview();
    showToast('Started ' + formatMemoNo(state.seq));
  };

  function upsertCustomerObj(data, editId) {
    var name = (data.name || '').trim();
    if (!name) return;
    var phone = (data.phone || '').trim();
    var addr = (data.address || '').trim();
    var notes = (data.notes || '').trim();
    var now = new Date().toISOString();
    var idx = -1;
    for (var i = 0; i < state.customers.length; i++) {
      var c = state.customers[i];
      if ((editId && c.id === editId) || c.name.toLowerCase() === name.toLowerCase()) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      state.customers[idx] = Object.assign({}, state.customers[idx], { name: name, phone: phone, address: addr, notes: notes, updatedAt: now });
    } else {
      state.customers.unshift({ id: 'c_' + Date.now(), name: name, phone: phone, address: addr, notes: notes, createdAt: now, updatedAt: now });
    }
    saveJson(KEY_CUST, state.customers);
  }

  window.saveCurrentCustomer = function() {
    if (!state.customerName.trim()) {
      showToast('Enter customer name first');
      return;
    }
    upsertCustomerObj({ name: state.customerName, phone: state.customerPhone, address: state.customerAddress });
    showToast('Customer details saved');
  };

  window.openCustSuggest = function() {
    renderCustSuggest(state.customerName);
  };
  window.closeCustSuggest = function() {
    document.getElementById('cust-suggest').style.display = 'none';
  };
  window.onCustomerNameInput = function(val) {
    state.customerName = val;
    renderPreview();
    renderCustSuggest(val);
  };
  function renderCustSuggest(q) {
    var box = document.getElementById('cust-suggest');
    var term = (q || '').trim().toLowerCase();
    var matches = state.customers.filter(function(c) {
      return !term || c.name.toLowerCase().includes(term) || (c.phone || '').toLowerCase().includes(term);
    }).slice(0, 8);
    if (!matches.length) { box.style.display = 'none'; return; }
    box.innerHTML = matches.map(function(c) {
      return '<button type="button" class="cust-opt" onmousedown="pickCustomer(\\'' + c.id + '\\')">' +
        '<div><div style="font-size:13px;font-weight:700;">' + escHtml(c.name) + '</div>' +
        '<div style="font-size:11px;color:var(--muted);">' + escHtml([c.phone, c.address].filter(Boolean).join(' · ')) + '</div></div>' +
        '<span style="font-size:11px;font-weight:700;color:var(--accent);">Select</span>' +
      '</button>';
    }).join('');
    box.style.display = 'block';
  }
  window.pickCustomer = function(id) {
    var c = state.customers.find(function(x) { return x.id === id; });
    if (!c) return;
    state.customerName = c.name || '';
    state.customerPhone = c.phone || '';
    state.customerAddress = c.address || '';
    syncFormInputs();
    renderPreview();
    closeCustSuggest();
  };

  window.saveCurrentMemo = function(toast) {
    var memoNo = formatMemoNo(state.seq);
    var totals = calcTotals();
    var rec = {
      id: 'm_' + Date.now(),
      memoNumber: memoNo,
      sequenceNumber: state.seq,
      date: state.date,
      customerName: state.customerName.trim(),
      customerPhone: state.customerPhone.trim(),
      customerAddress: state.customerAddress.trim(),
      items: JSON.parse(JSON.stringify(state.items)),
      discount: state.discount,
      paymentMode: state.paymentMode,
      notes: state.notes,
      grandTotal: totals.grandTotal,
      savedAt: new Date().toISOString()
    };
    var idx = state.memos.findIndex(function(m) { return m.memoNumber === memoNo; });
    if (idx >= 0) state.memos[idx] = rec;
    else state.memos.unshift(rec);
    saveJson(KEY_MEMO, state.memos);
    if (toast) showToast('Saved ' + memoNo);
  };

  window.printA5Memo = function() {
    saveCurrentMemo(false);
    renderPreview();
    setTimeout(function() { window.print(); }, 60);
  };

  function buildWaText() {
    var totals = calcTotals();
    var memoNo = formatMemoNo(state.seq);
    var lines = [
      '*' + BUSINESS_NAME + '*',
      BUSINESS_ADDRESS,
      BUSINESS_CONTACT,
      '------------------------------',
      'Memo No: *' + memoNo + '*',
      'Date: ' + fmtDate(state.date),
      'Customer: ' + (state.customerName.trim() || 'Walk-in Customer'),
      '------------------------------'
    ];
    state.items.forEach(function(it, idx) {
      var q = posNum(it.quantity), r = posNum(it.rate), d = lineDiscPerUnit(it), nr = lineNetRate(it), a = lineAmount(it);
      var u = it.unit.trim() ? ' ' + it.unit.trim() : '';
      if (q > 0 && r > 0) {
        if (d > 0) lines.push((idx + 1) + '. ' + itemDisplayName(it) + ' (' + q + u + ' × ₹' + fmtINR(r) + ' - ₹' + fmtINR(d) + ' disc = ₹' + fmtINR(nr) + '/unit) = ₹' + fmtINR(a));
        else lines.push((idx + 1) + '. ' + itemDisplayName(it) + ' (' + q + u + ' × ₹' + fmtINR(r) + ') = ₹' + fmtINR(a));
      }
      else if (q > 0) lines.push((idx + 1) + '. ' + itemDisplayName(it) + ' (' + q + u + ')');
    });
    lines.push('------------------------------');
    if (totals.discount > 0) {
      lines.push('Subtotal: ₹' + fmtINR(totals.subtotal));
      lines.push('Discount: -₹' + fmtINR(totals.discount));
    }
    lines.push('*Total Amount: ₹' + fmtINR(totals.grandTotal) + '*');
    if (state.notes.trim()) lines.push('Note: ' + state.notes.trim());
    lines.push('', 'Pay via UPI: ' + UPI_ID, 'Kan lawm e');
    return lines.join('\\n');
  }

  window.shareWhatsApp = function() {
    saveCurrentMemo(false);
    var text = buildWaText();
    var digits = state.customerPhone.replace(/[^\\d]/g, '');
    var phone = digits.length === 10 ? '91' + digits : (digits.length > 10 ? digits : '');
    var url = (phone ? 'https://wa.me/' + phone : 'https://wa.me/') + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank');
  };

  window.copyReceiptText = function() {
    var text = buildWaText();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function() { showToast('Receipt copied'); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Receipt copied');
    }
  };

  window.switchTab = function(tab) {
    state.activeTab = tab;
    ['billing','customers','history'].forEach(function(t) {
      document.getElementById('view-' + t).style.display = t === tab ? 'block' : 'none';
      document.getElementById('nav-' + t).classList.toggle('active', t === tab);
      document.getElementById('bnav-' + t).classList.toggle('active', t === tab);
    });
    if (tab === 'customers') renderCustomersTab();
    if (tab === 'history') renderHistoryTab();
  };

  window.setMobilePane = function(pane) {
    state.mobilePane = pane;
    document.getElementById('mtab-form').classList.toggle('active', pane === 'form');
    document.getElementById('mtab-preview').classList.toggle('active', pane === 'preview');
    document.getElementById('billing-form-pane').classList.toggle('pane-hidden-mobile', pane !== 'form');
    document.getElementById('billing-preview-pane').classList.toggle('pane-hidden-mobile', pane !== 'preview');
  };

  window.openNewCustomerForm = function() {
    state.editingCustId = null;
    document.getElementById('cust-editor-title').textContent = 'Add Customer';
    document.getElementById('ce-name').value = '';
    document.getElementById('ce-phone').value = '';
    document.getElementById('ce-addr').value = '';
    document.getElementById('ce-notes').value = '';
    document.getElementById('cust-editor-card').style.display = 'block';
  };
  window.closeCustEditor = function() {
    document.getElementById('cust-editor-card').style.display = 'none';
  };
  window.editCustomer = function(id) {
    var c = state.customers.find(function(x) { return x.id === id; });
    if (!c) return;
    state.editingCustId = id;
    document.getElementById('cust-editor-title').textContent = 'Edit Customer';
    document.getElementById('ce-name').value = c.name || '';
    document.getElementById('ce-phone').value = c.phone || '';
    document.getElementById('ce-addr').value = c.address || '';
    document.getElementById('ce-notes').value = c.notes || '';
    document.getElementById('cust-editor-card').style.display = 'block';
  };
  window.submitCustEditor = function() {
    var name = document.getElementById('ce-name').value.trim();
    if (!name) return;
    upsertCustomerObj({
      name: name,
      phone: document.getElementById('ce-phone').value,
      address: document.getElementById('ce-addr').value,
      notes: document.getElementById('ce-notes').value
    }, state.editingCustId);
    closeCustEditor();
    renderCustomersTab();
  };
  window.deleteCustomer = function(id) {
    state.customers = state.customers.filter(function(c) { return c.id !== id; });
    saveJson(KEY_CUST, state.customers);
    renderCustomersTab();
  };
  window.billCustomer = function(id) {
    var c = state.customers.find(function(x) { return x.id === id; });
    if (!c) return;
    state.customerName = c.name || '';
    state.customerPhone = c.phone || '';
    state.customerAddress = c.address || '';
    switchTab('billing');
    syncFormInputs();
    renderPreview();
  };

  window.renderCustomersTab = function() {
    var q = (document.getElementById('cust-search').value || '').trim().toLowerCase();
    document.getElementById('cust-count-sub').textContent = state.customers.length + ' saved customers offline';
    var list = state.customers.filter(function(c) {
      return !q || c.name.toLowerCase().includes(q) || (c.phone||'').toLowerCase().includes(q) || (c.address||'').toLowerCase().includes(q);
    });
    var el = document.getElementById('customers-list');
    if (!list.length) {
      el.innerHTML = '<div style="padding:28px;text-align:center;color:var(--muted);font-size:13px;">No saved customers yet.</div>';
      return;
    }
    el.innerHTML = list.map(function(c) {
      return '<div class="list-item">' +
        '<div><div style="font-weight:700;font-size:14px;">' + escHtml(c.name) + '</div>' +
        '<div style="font-size:12px;color:var(--muted);">' + escHtml([c.phone, c.address, c.notes].filter(Boolean).join(' · ') || 'No extra details') + '</div></div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button class="btn-primary" style="min-height:36px;padding:6px 12px;" onclick="billCustomer(\\'' + c.id + '\\')">Create Memo</button>' +
          '<button class="btn-secondary" style="min-height:36px;padding:6px 10px;" onclick="editCustomer(\\'' + c.id + '\\')">Edit</button>' +
          '<button class="btn-ghost" style="min-height:36px;color:#b91c1c;" onclick="deleteCustomer(\\'' + c.id + '\\')">Delete</button>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  window.loadMemoFromHistory = function(id) {
    var m = state.memos.find(function(x) { return x.id === id; });
    if (!m) return;
    state.seq = m.sequenceNumber || state.seq;
    state.date = m.date;
    state.customerName = m.customerName || '';
    state.customerPhone = m.customerPhone || '';
    state.customerAddress = m.customerAddress || '';
    state.paymentMode = m.paymentMode || 'Cash';
    state.discount = m.discount || '';
    state.notes = m.notes || '';
    state.items = m.items && m.items.length ? JSON.parse(JSON.stringify(m.items)) : [createItem()];
    switchTab('billing');
    syncFormInputs();
    renderItems();
    renderPreview();
  };
  window.deleteMemoFromHistory = function(id) {
    state.memos = state.memos.filter(function(m) { return m.id !== id; });
    saveJson(KEY_MEMO, state.memos);
    renderHistoryTab();
  };
  window.renderHistoryTab = function() {
    var q = (document.getElementById('hist-search').value || '').trim().toLowerCase();
    document.getElementById('hist-count-sub').textContent = state.memos.length + ' saved memos offline';
    var list = state.memos.filter(function(m) {
      return !q || m.memoNumber.toLowerCase().includes(q) || (m.customerName||'').toLowerCase().includes(q);
    });
    var el = document.getElementById('history-list');
    if (!list.length) {
      el.innerHTML = '<div style="padding:28px;text-align:center;color:var(--muted);font-size:13px;">No saved memos yet.</div>';
      return;
    }
    el.innerHTML = list.map(function(m) {
      return '<div class="list-item">' +
        '<div>' +
          '<div><span class="mono" style="font-weight:800;">' + escHtml(m.memoNumber) + '</span> · <strong>' + escHtml(m.customerName || 'Walk-in Customer') + '</strong> · <span style="font-size:12px;color:var(--muted);">' + fmtDate(m.date) + '</span></div>' +
          '<div style="font-size:12px;color:var(--muted);">' + escHtml(m.items.map(function(it){ return itemDisplayName(it) + ' (' + (it.quantity||0) + ')'; }).join(', ')) + '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span class="mono" style="font-weight:800;font-size:15px;">₹' + fmtINR(m.grandTotal) + '</span>' +
          '<button class="btn-primary" style="min-height:36px;padding:6px 12px;" onclick="loadMemoFromHistory(\\'' + m.id + '\\')">Open / Print</button>' +
          '<button class="btn-ghost" style="min-height:36px;color:#b91c1c;" onclick="deleteMemoFromHistory(\\'' + m.id + '\\')">Delete</button>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  syncFormInputs();
  renderItems();
  renderPreview();
})();
<\\/script>
</body>
</html>`.replace(/<\\\/script>/g, '</script>');
}

export function downloadStandaloneSingleHtml(): void {
  const html = buildStandaloneSingleHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'K9-Dairy-Delights-Cash-Memo.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
