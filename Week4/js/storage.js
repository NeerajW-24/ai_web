// storage.js — DO NOT EDIT
// All reading/writing of transactions + settings lives here, backed by localStorage.

(function () {
  const TX_KEY = "financeTracker.transactions";
  const SETTINGS_KEY = "financeTracker.settings";

  const DEFAULT_SETTINGS = {
    budget: 0,
    currency: "₹",
    darkMode: false,
  };

  function readTx() {
    try {
      const raw = localStorage.getItem(TX_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Could not read transactions:", e);
      return [];
    }
  }

  function writeTx(list) {
    localStorage.setItem(TX_KEY, JSON.stringify(list));
  }

  function makeId() {
    return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }

  // ---- Transactions -------------------------------------------------

  function getTransactions() {
    return readTx().sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function addTransaction(tx) {
    const list = readTx();
    const entry = {
      id: makeId(),
      description: tx.description || "Untitled",
      amount: Math.abs(Number(tx.amount) || 0),
      type: tx.type === "income" ? "income" : "expense",
      category: tx.category || "Other",
      date: tx.date || new Date().toISOString().slice(0, 10),
    };
    list.push(entry);
    writeTx(list);
    return entry;
  }

  function deleteTransaction(id) {
    const list = readTx().filter((t) => t.id !== id);
    writeTx(list);
  }

  function clearTransactions() {
    writeTx([]);
  }

  function getBalance() {
    return getTotalIncome() - getTotalExpenses();
  }

  function getTotalIncome() {
    return readTx()
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  function getTotalExpenses() {
    return readTx()
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  function getCategoryTotals() {
    const totals = {};
    readTx()
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
      });
    return totals;
  }

  // ---- Settings -------------------------------------------------------

  function getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    } catch (e) {
      console.error("Could not read settings:", e);
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    const merged = { ...getSettings(), ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    applyTheme();
    return merged;
  }

  // Applies the saved dark-mode preference to the current page.
  function applyTheme() {
    const { darkMode } = getSettings();
    document.documentElement.classList.toggle("dark", !!darkMode);
  }

  // Expose everything on window so plain <script> pages can call it.
  window.getTransactions = getTransactions;
  window.addTransaction = addTransaction;
  window.deleteTransaction = deleteTransaction;
  window.clearTransactions = clearTransactions;
  window.getBalance = getBalance;
  window.getTotalIncome = getTotalIncome;
  window.getTotalExpenses = getTotalExpenses;
  window.getCategoryTotals = getCategoryTotals;
  window.getSettings = getSettings;
  window.saveSettings = saveSettings;
  window.applyTheme = applyTheme;

  applyTheme();
})();
