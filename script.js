const STORAGE_KEY = 'kepopay_data_v1';

const defaultData = {
  balance: 2500000,
  hideBalance: false,
  transactions: [
    {
      id: 1,
      title: 'Top Up Awal',
      category: 'Transfer Bank',
      amount: 2500000,
      type: 'income',
      date: new Date().toLocaleString('id-ID')
    }
  ]
};

let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultData);
let currentFilter = 'all';

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function formatRupiah(num) {
  return 'Rp ' + Number(num).toLocaleString('id-ID');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function renderUI() {
  // Saldo
  const balanceEl = document.getElementById('balanceDisplay');
  const privacyIcon = document.getElementById('privacyIcon');
  if (appData.hideBalance) {
    balanceEl.textContent = 'Rp ••••••••';
    privacyIcon.setAttribute('data-lucide', 'eye-off');
  } else {
    balanceEl.textContent = formatRupiah(appData.balance);
    privacyIcon.setAttribute('data-lucide', 'eye');
  }

  // Hitung Pemasukan & Pengeluaran
  const totalIncome = appData.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = appData.transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  document.getElementById('totalIncome').textContent = formatRupiah(totalIncome);
  document.getElementById('totalExpense').textContent = formatRupiah(totalExpense);

  // Render Transaksi Terbaru (maks 4)
  renderTransactionList('recentTransactions', appData.transactions.slice(0, 4));

  // Render Semua Transaksi dengan Filter
  const filtered = currentFilter === 'all'
    ? appData.transactions
    : appData.transactions.filter(t => t.type === currentFilter);
  renderTransactionList('allTransactions', filtered);

  // Refresh Ikon Lucide
  lucide.createIcons();
}

function renderTransactionList(containerId, items) {
  const container = document.getElementById(containerId);
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">Belum ada transaksi.</div>`;
    return;
  }

  container.innerHTML = items.map(tx => `
    <div class="tx-item">
      <div class="tx-info">
        <span class="tx-title">${tx.title}</span>
        <span class="tx-date">${tx.category} • ${tx.date}</span>
      </div>
      <span class="tx-amount ${tx.type}">
        ${tx.type === 'income' ? '+' : '-'}${formatRupiah(tx.amount)}
      </span>
    </div>
  `).join('');
}

function addTransaction(title, category, amount, type) {
  const newTx = {
    id: Date.now(),
    title,
    category,
    amount: Number(amount),
    type,
    date: new Date().toLocaleString('id-ID')
  };
  appData.transactions.unshift(newTx);
  if (type === 'income') {
    appData.balance += newTx.amount;
  } else {
    appData.balance -= newTx.amount;
  }
  saveData();
  renderUI();
}

// Navigasi Tab
function switchTab(tabName) {
  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
  document.getElementById(`tab-${tabName}`).classList.add('active');

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
}

// Filter Mutasi
function filterHistory(type, btn) {
  currentFilter = type;
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  renderUI();
}

// Modal
function openModal(type) {
  document.getElementById(`modal-${type}`).classList.add('show');
}

function closeModal(type) {
  document.getElementById(`modal-${type}`).classList.remove('show');
}

function setAmount(inputId, value) {
  document.getElementById(inputId).value = value;
}

// Toggle Sembunyikan Saldo
document.getElementById('btnTogglePrivacy').addEventListener('click', () => {
  appData.hideBalance = !appData.hideBalance;
  saveData();
  renderUI();
});

// Form Top Up
document.getElementById('formTopup').addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = Number(document.getElementById('topupAmount').value);
  const method = document.getElementById('topupMethod').value;
  if (amount < 1000) return showToast('Minimal top up Rp 1.000');

  addTransaction('Top Up Saldo', method, amount, 'income');
  e.target.reset();
  closeModal('topup');
  showToast(`Top Up ${formatRupiah(amount)} berhasil!`);
});

// Form Transfer
document.getElementById('formTransfer').addEventListener('submit', (e) => {
  e.preventDefault();
  const target = document.getElementById('transferTarget').value.trim();
  const amount = Number(document.getElementById('transferAmount').value);
  const note = document.getElementById('transferNote').value.trim();

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(`Transfer ke ${target}`, note || 'Transfer', amount, 'expense');
  e.target.reset();
  closeModal('transfer');
  showToast(`Transfer ${formatRupiah(amount)} berhasil!`);
});

// Form QRIS
document.getElementById('formQris').addEventListener('submit', (e) => {
  e.preventDefault();
  const merchant = document.getElementById('qrisMerchant').value.trim();
  const amount = Number(document.getElementById('qrisAmount').value);

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(merchant, 'Bayar QRIS', amount, 'expense');
  e.target.reset();
  closeModal('qris');
  showToast(`Pembayaran ke ${merchant} berhasil!`);
});

// Reset Data Demo
function resetDemoData() {
  if (confirm('Reset saldo dan semua riwayat transaksi ke awal?')) {
    appData = structuredClone(defaultData);
    saveData();
    renderUI();
    showToast('Data berhasil direset!');
  }
}

// Tutup modal saat klik area luar
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('show');
  });
});

// Inisialisasi awal
renderUI();

/* Logo Badge pada Setiap Menu */
.action-icon {
  position: relative;
  width: 54px;
  height: 54px;
  border-radius: 18px;
  color: #ffffff;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.12);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.action-btn:hover .action-icon {
  transform: translateY(-3px);
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.18);
}

.action-icon svg {
  width: 24px;
  height: 24px;
  stroke-width: 2.2;
}

.mini-badge {
  position: absolute;
  bottom: -6px;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.56rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 99px;
  letter-spacing: 0.4px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16);
  border: 1px solid #e2e8f0;
}

/* Warna Gradasi Tiap Logo Menu */
.grad-blue   { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
.grad-green  { background: linear-gradient(135deg, #22c55e, #15803d); }
.grad-purple { background: linear-gradient(135deg, #a855f7, #6d28d9); }
.grad-orange { background: linear-gradient(135deg, #f97316, #c2410c); }
.grad-teal   { background: linear-gradient(135deg, #14b8a6, #0f766e); }
.grad-yellow { background: linear-gradient(135deg, #eab308, #a16207); }
.grad-pink   { background: linear-gradient(135deg, #ec4899, #be185d); }
.grad-indigo { background: linear-gradient(135deg, #6366f1, #3730a3); }

/* Jarak teks agar tidak bertumpuk dengan badge */
.action-btn {
  gap: 10px;
}
