'use strict';

// Application start-up and event binding.
(function () {
  const { languageKey, themeKey, languages } = window.KL.config;
  const elements = window.KL.elements;

  function setTheme(theme) {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = nextTheme;
    elements.themeIcon.textContent = nextTheme === 'dark' ? '🌙' : '☀️';
    localStorage.setItem(themeKey, nextTheme);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const result = window.KL.transactions.validateFormData(window.KL.ui.getFormValues());
    if (result.error) {
      window.KL.ui.setMessage(result.error, 'error');
      return;
    }

    if (window.KL.state.editingId) {
      const updateResult = window.KL.transactions.updateTransaction(window.KL.state.editingId, result.data);
      if (updateResult.error) {
        window.KL.ui.setMessage(updateResult.error, 'error');
        return;
      }

      window.KL.ui.resetForm();
      window.KL.ui.setMessage(window.KL.formatters.translate('edited'), 'success');
    } else {
      const addResult = window.KL.transactions.addTransaction(result.data);
      if (addResult.error) {
        window.KL.ui.setMessage(addResult.error, 'error');
        return;
      }

      window.KL.ui.resetForm();
      window.KL.ui.setMessage(window.KL.formatters.translate('added'), 'success');
    }

    window.KL.ui.render();
  }

  function handleTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;

    if (action === 'edit') {
      window.KL.ui.startEditTransaction(id);
      return;
    }

    if (action === 'delete') {
      window.KL.ui.requestDeleteTransaction(id);
    }
  }

  function clearTransactions() {
    if (window.KL.state.transactions.length === 0) return;

    const confirmed = window.confirm(window.KL.formatters.translate('confirmClear'));
    if (!confirmed) return;

    window.KL.transactions.clearTransactions();
    window.KL.ui.resetForm();
    window.KL.ui.render();
  }

  function bindEvents() {
    elements.form.addEventListener('submit', handleSubmit);
    elements.tableBody.addEventListener('click', handleTableClick);
    elements.cancelEditButton.addEventListener('click', window.KL.ui.resetForm);
    elements.clearButton.addEventListener('click', clearTransactions);

    elements.typeRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        window.KL.ui.fillCategorySuggestions(window.KL.ui.getSelectedType());
      });
    });

    elements.searchInput.addEventListener('input', (event) => {
      window.KL.state.filters.search = event.target.value.trim();
      window.KL.ui.renderTable();
    });

    elements.typeFilter.addEventListener('change', (event) => {
      window.KL.state.filters.type = event.target.value;
      window.KL.ui.renderTable();
    });

    elements.monthFilter.addEventListener('change', (event) => {
      window.KL.state.filters.month = event.target.value;
      window.KL.ui.renderTable();
    });

    elements.languageSelect.addEventListener('change', (event) => {
      const nextLanguage = event.target.value;
      if (!languages[nextLanguage]) return;

      window.KL.state.language = nextLanguage;
      localStorage.setItem(languageKey, nextLanguage);
      window.KL.ui.applyLanguage();
    });

    elements.themeButton.addEventListener('click', () => {
      const currentTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(currentTheme);
    });
  }

  function init() {
    window.KL.state.transactions = window.KL.storage.loadTransactions();
    elements.dateInput.valueAsDate = new Date();
    bindEvents();
    setTheme(localStorage.getItem(themeKey) || 'dark');
    window.KL.ui.applyLanguage();
  }

  init();
})();
