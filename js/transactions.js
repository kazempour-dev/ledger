'use strict';

// Data rules for adding, editing, deleting and filtering transactions.
(function () {
  const { maxAmount, maxTransactions } = window.KL.config;
  const { parseAmount, sanitizeText, translate } = window.KL.formatters;

  function validateFormData(values) {
    const amount = parseAmount(values.amountText);
    const category = sanitizeText(values.category);
    const date = values.date;
    const note = sanitizeText(values.note);

    if (!Number.isFinite(amount) || amount <= 0) return { error: translate('invalidAmount') };
    if (amount > maxAmount * window.KL.formatters.currentLanguage().rateFromInput) {
      return { error: translate('amountTooLarge') };
    }
    if (!category || category.length < 2) return { error: translate('invalidCategory') };
    if (!date || Number.isNaN(new Date(`${date}T12:00:00`).getTime())) {
      return { error: translate('invalidDate') };
    }

    return {
      data: {
        type: values.type,
        amount,
        category,
        date,
        note,
      },
    };
  }

  function addTransaction(data) {
    if (window.KL.state.transactions.length >= maxTransactions) {
      return { error: translate('maxTransactions') };
    }

    window.KL.state.transactions.unshift({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
    });

    window.KL.storage.saveTransactions(window.KL.state.transactions);
    return { ok: true };
  }

  function updateTransaction(id, data) {
    const exists = window.KL.state.transactions.some((item) => item.id === id);
    if (!exists) return { error: translate('emptyValue') };

    window.KL.state.transactions = window.KL.state.transactions.map((item) => (
      item.id === id ? { ...item, ...data } : item
    ));

    window.KL.storage.saveTransactions(window.KL.state.transactions);
    return { ok: true };
  }

  function deleteTransaction(id) {
    window.KL.state.transactions = window.KL.state.transactions.filter((item) => item.id !== id);
    window.KL.storage.saveTransactions(window.KL.state.transactions);
  }

  function clearTransactions() {
    window.KL.state.transactions = [];
    window.KL.storage.saveTransactions(window.KL.state.transactions);
  }

  function getTransactionById(id) {
    return window.KL.state.transactions.find((item) => item.id === id) || null;
  }

  function getFilteredTransactions() {
    const search = window.KL.state.filters.search.toLowerCase();

    return window.KL.state.transactions.filter((item) => {
      const matchesSearch = !search ||
        item.category.toLowerCase().includes(search) ||
        (item.note || '').toLowerCase().includes(search);
      const matchesType = window.KL.state.filters.type === 'all' || item.type === window.KL.state.filters.type;
      const matchesMonth = !window.KL.state.filters.month || item.date.startsWith(window.KL.state.filters.month);

      return matchesSearch && matchesType && matchesMonth;
    });
  }

  function summarize(transactions) {
    return transactions.reduce((summary, item) => {
      if (item.type === 'income') summary.income += item.amount;
      if (item.type === 'expense') summary.expense += item.amount;
      return summary;
    }, { income: 0, expense: 0 });
  }

  function getExpenseGroups() {
    const groups = new Map();

    window.KL.state.transactions
      .filter((item) => item.type === 'expense')
      .forEach((item) => {
        groups.set(item.category, (groups.get(item.category) || 0) + item.amount);
      });

    return [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }

  window.KL.transactions = {
    validateFormData,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearTransactions,
    getTransactionById,
    getFilteredTransactions,
    summarize,
    getExpenseGroups,
  };
})();
