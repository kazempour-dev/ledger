'use strict';

// Small application state. Keeping it here makes the rest of the files easier to read.
(function () {
  const { languageKey, languages } = window.KL.config;

  function detectLanguage() {
    const saved = localStorage.getItem(languageKey);
    if (saved && languages[saved]) return saved;

    const browserLanguages = navigator.languages || [navigator.language || 'en'];
    const found = browserLanguages.find((item) => {
      const code = item.toLowerCase();
      return code.startsWith('fa') || code.startsWith('fr') || code.startsWith('en');
    });

    if (!found) return 'en';
    if (found.toLowerCase().startsWith('fa')) return 'fa';
    if (found.toLowerCase().startsWith('fr')) return 'fr-CH';
    return 'en';
  }

  window.KL.state = {
    language: detectLanguage(),
    transactions: [],
    editingId: null,
    filters: {
      search: '',
      type: 'all',
      month: '',
    },
  };
})();
