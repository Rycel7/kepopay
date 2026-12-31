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
// Form Pulsa & Data
document.getElementById('formPulsa').addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = document.getElementById('pulsaPhone').value.trim();
  const select = document.getElementById('pulsaNominal');
  const amount = Number(select.value);
  const label = select.options[select.selectedIndex].text.split(' (')[0];

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(`${label} - ${phone}`, 'Pulsa & Data', amount, 'expense');
  e.target.reset();
  closeModal('pulsa');
  showToast(`${label} berhasil dibeli!`);
});

// Form Token Listrik (PLN)
document.getElementById('formPln').addEventListener('submit', (e) => {
  e.preventDefault();
  const plnId = document.getElementById('plnId').value.trim();
  const amount = Number(document.getElementById('plnNominal').value);

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(`Token PLN (${plnId})`, 'Listrik', amount, 'expense');
  e.target.reset();
  closeModal('pln');
  showToast(`Token listrik ${formatRupiah(amount)} berhasil!`);
});

// Form Voucher & Game
document.getElementById('formVoucher').addEventListener('submit', (e) => {
  e.preventDefault();
  const type = document.getElementById('voucherType').value;
  const account = document.getElementById('voucherAccount').value.trim();
  const amount = Number(document.getElementById('voucherNominal').value);

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(`${type} (${account})`, 'Voucher', amount, 'expense');
  e.target.reset();
  closeModal('voucher');
  showToast(`Pembelian ${type} berhasil!`);
});

// Form Celengan
document.getElementById('formCelengan').addEventListener('submit', (e) => {
  e.preventDefault();
  const goal = document.getElementById('celenganGoal').value.trim();
  const amount = Number(document.getElementById('celenganAmount').value);

  if (amount > appData.balance) return showToast('Saldo tidak mencukupi!');

  addTransaction(`Celengan: ${goal}`, 'Tabungan', amount, 'expense');
  e.target.reset();
  closeModal('celengan');
  showToast(`Berhasil menyisihkan ${formatRupiah(amount)}!`);
});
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
