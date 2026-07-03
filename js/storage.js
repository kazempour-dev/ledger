'use strict';

// LocalStorage is used because the project has no server or database.
(function () {
  const { storageKey, maxTransactions } = window.KL.config;

  function isValidTransaction(item) {
    return item &&
      typeof item.id === 'string' &&
      ['income', 'expense'].includes(item.type) &&
      typeof item.amount === 'number' &&
      Number.isFinite(item.amount) &&
      typeof item.category === 'string' &&
      typeof item.date === 'string';
  }

  function loadTransactions() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(stored)) return [];
      return stored.filter(isValidTransaction).slice(0, maxTransactions);
    } catch {
      return [];
    }
  }

  function saveTransactions(transactions) {
    localStorage.setItem(storageKey, JSON.stringify(transactions));
  }

  window.KL.storage = {
    loadTransactions,
    saveTransactions,
  };
})();
