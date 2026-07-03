'use strict';

// Rendering and form behavior live here. Data rules stay in transactions.js.
(function () {
  const elements = window.KL.elements;
  const formatters = window.KL.formatters;

  function getSelectedType() {
    const checked = [...elements.typeRadios].find((radio) => radio.checked);
    return checked ? checked.value : 'income';
  }

  function setSelectedType(type) {
    elements.typeRadios.forEach((radio) => {
      radio.checked = radio.value === type;
    });
    fillCategorySuggestions(type);
  }

  function fillCategorySuggestions(type) {
    const current = formatters.currentLanguage();
    elements.categorySuggestions.replaceChildren();

    current.categories[type].forEach((category) => {
      const option = document.createElement('option');
      option.value = category;
      elements.categorySuggestions.append(option);
    });
  }

  function setMessage(message, mode = 'neutral') {
    elements.formMessage.textContent = message;
    elements.formMessage.dataset.mode = mode;
  }

  function resetForm() {
    window.KL.state.editingId = null;
    elements.form.reset();
    elements.dateInput.valueAsDate = new Date();
    setSelectedType('income');
    elements.formTitle.textContent = formatters.translate('addNew');
    elements.submitButton.textContent = formatters.translate('submit');
    elements.cancelEditButton.classList.add('hidden');
    setMessage('');
  }

  function getFormValues() {
    return {
      type: getSelectedType(),
      amountText: elements.amountInput.value,
      category: elements.categoryInput.value,
      date: elements.dateInput.value,
      note: elements.noteInput.value,
    };
  }

  function startEditTransaction(id) {
    const item = window.KL.transactions.getTransactionById(id);
    if (!item) return;

    window.KL.state.editingId = id;
    setSelectedType(item.type);
    elements.amountInput.value = formatters.formatAmountForInput(item.amount);
    elements.categoryInput.value = item.category;
    elements.dateInput.value = item.date;
    elements.noteInput.value = item.note || '';
    elements.formTitle.textContent = formatters.translate('editTitle');
    elements.submitButton.textContent = formatters.translate('save');
    elements.cancelEditButton.classList.remove('hidden');
    setMessage(formatters.translate('editing'), 'neutral');
    elements.amountInput.focus();
  }

  function requestDeleteTransaction(id) {
    const item = window.KL.transactions.getTransactionById(id);
    if (!item) return;

    const confirmed = window.confirm(formatters.translate('confirmDelete', { category: item.category }));
    if (!confirmed) return;

    window.KL.transactions.deleteTransaction(id);

    if (window.KL.state.editingId === id) {
      resetForm();
    }

    setMessage(formatters.translate('deleted'), 'success');
    render();
  }

  function renderSummary() {
    const summary = window.KL.transactions.summarize(window.KL.state.transactions);
    const numberFormatter = formatters.getNumberFormatter();
    const balance = summary.income - summary.expense;
    const savingRate = summary.income > 0 ? Math.max((balance / summary.income) * 100, 0) : 0;

    elements.balanceValue.textContent = formatters.formatMoney(balance);
    elements.incomeValue.textContent = formatters.formatMoney(summary.income);
    elements.expenseValue.textContent = formatters.formatMoney(summary.expense);
    elements.savingRateValue.textContent = `${numberFormatter.format(Math.round(savingRate))}%`;
    elements.heroBalance.textContent = formatters.formatMoney(balance);
    elements.heroStatus.textContent = window.KL.state.transactions.length
      ? formatters.translate('heroSome', { count: numberFormatter.format(window.KL.state.transactions.length) })
      : formatters.translate('heroNone');
    elements.transactionCount.textContent = numberFormatter.format(window.KL.state.transactions.length);
  }

  function createActionButton(label, action, id, danger = false) {
    const button = document.createElement('button');
    button.className = danger ? 'row-button row-button--danger' : 'row-button';
    button.type = 'button';
    button.dataset.action = action;
    button.dataset.id = id;
    button.textContent = label;
    return button;
  }

  function renderTable() {
    const rows = window.KL.transactions.getFilteredTransactions();
    elements.tableBody.replaceChildren();
    elements.emptyState.classList.toggle('hidden', rows.length > 0);

    rows.forEach((item) => {
      const row = document.createElement('tr');

      const typeCell = document.createElement('td');
      typeCell.dataset.label = formatters.translate('type');
      const badge = document.createElement('span');
      badge.className = `type-badge type-badge--${item.type}`;
      badge.textContent = formatters.translate(item.type);
      typeCell.append(badge);

      const categoryCell = document.createElement('td');
      categoryCell.dataset.label = formatters.translate('category');
      categoryCell.textContent = item.category;

      const noteCell = document.createElement('td');
      noteCell.dataset.label = formatters.translate('noteColumn');
      noteCell.textContent = item.note || formatters.translate('noNote');

      const dateCell = document.createElement('td');
      dateCell.dataset.label = formatters.translate('date');
      dateCell.textContent = formatters.formatDate(item.date);

      const amountCell = document.createElement('td');
      amountCell.dataset.label = formatters.translate('amount');
      amountCell.className = item.type === 'income' ? 'amount-positive amount' : 'amount-negative amount';
      amountCell.textContent = `${item.type === 'income' ? '+' : '-'} ${formatters.formatMoney(item.amount)}`;

      const actionsCell = document.createElement('td');
      actionsCell.dataset.label = formatters.translate('actions');
      actionsCell.append(
        createActionButton(formatters.translate('edit'), 'edit', item.id),
        createActionButton(formatters.translate('delete'), 'delete', item.id, true),
      );

      row.append(typeCell, categoryCell, noteCell, dateCell, amountCell, actionsCell);
      elements.tableBody.append(row);
    });
  }

  function render() {
    renderSummary();
    renderTable();
    window.KL.chart.renderChart();
  }

  function applyLanguage() {
    const current = formatters.currentLanguage();
    formatters.setupFormatters();

    document.title = current.title;
    elements.root.lang = current.lang;
    elements.root.dir = current.dir;
    elements.languageSelect.value = window.KL.state.language;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = formatters.translate(node.dataset.i18n);
    });

    elements.formTitle.textContent = window.KL.state.editingId
      ? formatters.translate('editTitle')
      : formatters.translate('addNew');
    elements.submitButton.textContent = window.KL.state.editingId
      ? formatters.translate('save')
      : formatters.translate('submit');
    elements.categoryInput.placeholder = formatters.translate('categoryPlaceholder');
    elements.noteInput.placeholder = formatters.translate('notePlaceholder');
    elements.searchInput.placeholder = formatters.translate('searchPlaceholder');
    elements.typeFilter.options[0].textContent = formatters.translate('all');
    elements.typeFilter.options[1].textContent = formatters.translate('income');
    elements.typeFilter.options[2].textContent = formatters.translate('expense');

    fillCategorySuggestions(getSelectedType());
    render();
  }

  window.KL.ui = {
    getSelectedType,
    setSelectedType,
    fillCategorySuggestions,
    setMessage,
    resetForm,
    getFormValues,
    startEditTransaction,
    requestDeleteTransaction,
    render,
    renderTable,
    applyLanguage,
  };
})();
