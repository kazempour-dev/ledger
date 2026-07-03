'use strict';

// All important DOM nodes are collected in one place.
(function () {
  window.KL.elements = {
    root: document.documentElement,
    languageSelect: document.querySelector('#languageSelect'),
    form: document.querySelector('#transactionForm'),
    formTitle: document.querySelector('#formTitle'),
    submitButton: document.querySelector('#submitButton'),
    cancelEditButton: document.querySelector('#cancelEditButton'),
    formMessage: document.querySelector('#formMessage'),
    amountInput: document.querySelector('#amountInput'),
    categoryInput: document.querySelector('#categoryInput'),
    categorySuggestions: document.querySelector('#categorySuggestions'),
    dateInput: document.querySelector('#dateInput'),
    noteInput: document.querySelector('#noteInput'),
    typeRadios: document.querySelectorAll('input[name="type"]'),
    searchInput: document.querySelector('#searchInput'),
    typeFilter: document.querySelector('#typeFilter'),
    monthFilter: document.querySelector('#monthFilter'),
    tableBody: document.querySelector('#transactionTableBody'),
    emptyState: document.querySelector('#emptyState'),
    categoryChart: document.querySelector('#categoryChart'),
    categoryChartEmpty: document.querySelector('#categoryChartEmpty'),
    balanceValue: document.querySelector('#balanceValue'),
    incomeValue: document.querySelector('#incomeValue'),
    expenseValue: document.querySelector('#expenseValue'),
    savingRateValue: document.querySelector('#savingRateValue'),
    heroBalance: document.querySelector('#heroBalance'),
    heroStatus: document.querySelector('#heroStatus'),
    topExpenseCategory: document.querySelector('#topExpenseCategory'),
    transactionCount: document.querySelector('#transactionCount'),
    themeButton: document.querySelector('#themeButton'),
    themeIcon: document.querySelector('#themeIcon'),
    clearButton: document.querySelector('#clearButton'),
  };
})();
