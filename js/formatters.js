'use strict';

// Formatting, translations and safe text helpers.
(function () {
  let moneyFormatter = null;
  let numberFormatter = null;

  function currentLanguage() {
    return window.KL.config.languages[window.KL.state.language];
  }

  function translate(key, replacements = {}) {
    let value = currentLanguage().text[key] || key;
    Object.entries(replacements).forEach(([name, replacement]) => {
      value = value.replace(`{${name}}`, String(replacement));
    });
    return value;
  }

  function setupFormatters() {
    const current = currentLanguage();
    numberFormatter = new Intl.NumberFormat(current.locale);

    if (current.currency === 'IRR') {
      moneyFormatter = new Intl.NumberFormat(current.locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
      return;
    }

    moneyFormatter = new Intl.NumberFormat(current.locale, {
      style: 'currency',
      currency: current.currency,
      currencyDisplay: 'code',
    });
  }

  function getNumberFormatter() {
    if (!numberFormatter) setupFormatters();
    return numberFormatter;
  }

  function formatMoney(value) {
    const current = currentLanguage();
    const displayValue = value / current.rateFromInput;

    if (!moneyFormatter) setupFormatters();

    if (current.currency === 'IRR') {
      return `${moneyFormatter.format(displayValue)} ${current.currencyLabel}`;
    }

    return moneyFormatter.format(displayValue);
  }

  function formatDate(dateText) {
    const date = new Date(`${dateText}T12:00:00`);
    if (Number.isNaN(date.getTime())) return dateText;

    return new Intl.DateTimeFormat(currentLanguage().locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  }

  function sanitizeText(value) {
    return String(value).replace(/\s+/g, ' ').trim();
  }

  function normalizeDigits(value) {
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';

    return String(value).replace(/[۰-۹٠-٩]/g, (digit) => {
      const persianIndex = persianDigits.indexOf(digit);
      if (persianIndex > -1) return String(persianIndex);

      const arabicIndex = arabicDigits.indexOf(digit);
      return arabicIndex > -1 ? String(arabicIndex) : digit;
    });
  }

  function parseAmount(value) {
    let cleaned = normalizeDigits(value)
      .trim()
      .replace(/[’'\s\u00A0\u202F]/g, '');

    if (!cleaned) return NaN;

    const lastDot = cleaned.lastIndexOf('.');
    const lastComma = cleaned.lastIndexOf(',');

    if (lastDot > -1 && lastComma > -1) {
      const decimalSeparator = lastDot > lastComma ? '.' : ',';
      const groupSeparator = decimalSeparator === '.' ? ',' : '.';
      cleaned = cleaned.replace(new RegExp(`\\${groupSeparator}`, 'g'), '');
      cleaned = cleaned.replace(decimalSeparator, '.');
    } else if (lastDot > -1 || lastComma > -1) {
      const separator = lastDot > -1 ? '.' : ',';
      const parts = cleaned.split(separator);

      if (parts.length !== 2) return NaN;

      const [wholePart, fractionPart] = parts;
      if (fractionPart.length === 3 && wholePart.length > 0) {
        cleaned = `${wholePart}${fractionPart}`;
      } else {
        cleaned = `${wholePart || '0'}.${fractionPart}`;
      }
    }

    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;

    const number = Number(cleaned);
    if (!Number.isFinite(number)) return NaN;

    return Math.round(number * currentLanguage().rateFromInput * 100) / 100;
  }

  function formatAmountForInput(value) {
    const displayValue = value / currentLanguage().rateFromInput;
    return Number.isInteger(displayValue)
      ? String(displayValue)
      : displayValue.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }

  window.KL.formatters = {
    currentLanguage,
    translate,
    setupFormatters,
    getNumberFormatter,
    formatMoney,
    formatDate,
    sanitizeText,
    parseAmount,
    formatAmountForInput,
  };
})();
