'use strict';

// The chart is drawn with Canvas to keep the project light and dependency-free.
(function () {
  function renderChart() {
    const elements = window.KL.elements;
    const current = window.KL.formatters.currentLanguage();
    const { translate } = window.KL.formatters;
    const groups = window.KL.transactions.getExpenseGroups();
    const hasData = groups.length > 0;
    const canvas = elements.categoryChart;
    const ctx = canvas.getContext('2d');

    elements.categoryChartEmpty.classList.toggle('hidden', hasData);
    elements.topExpenseCategory.textContent = hasData ? groups[0][0] : translate('emptyValue');

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!hasData) return;

    const total = groups.reduce((sum, [, value]) => sum + value, 0);
    const barAreaWidth = canvas.width - 150;
    const barHeight = 22;
    const gap = 16;
    const startX = current.dir === 'rtl' ? 28 : 122;
    const labelX = current.dir === 'rtl' ? canvas.width - 18 : 18;

    ctx.font = `13px ${current.chartFont}`;
    ctx.textBaseline = 'middle';
    ctx.direction = current.dir;

    groups.forEach(([label, value], index) => {
      const y = 34 + index * (barHeight + gap);
      const width = Math.max((value / total) * barAreaWidth, 8);
      const percent = Math.round((value / total) * 100);

      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fillRect(startX, y, barAreaWidth, barHeight);

      ctx.fillStyle = index === 0 ? 'rgba(125, 211, 252, 0.95)' : 'rgba(167, 139, 250, 0.85)';
      ctx.fillRect(startX, y, width, barHeight);

      ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text').trim() || '#fff';
      ctx.textAlign = current.dir === 'rtl' ? 'right' : 'left';
      ctx.fillText(label, labelX, y + barHeight / 2);

      ctx.textAlign = current.dir === 'rtl' ? 'left' : 'right';
      ctx.fillText(`${percent}%`, startX + barAreaWidth, y + barHeight / 2);
    });
  }

  window.KL.chart = {
    renderChart,
  };
})();
