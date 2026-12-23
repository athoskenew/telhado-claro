(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function renderTelhado(svg, data) {
    if (!svg || !data) return;
    var W = 520, H = 196;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var baseY = 148;
    var leftX = 76;
    var rightX = W - 76;
    var spanW = rightX - leftX;
    var midX = (leftX + rightX) / 2;

    var inc = Math.max(5, Math.min(70, data.inc || 30));
    var risePx = data.aguas === 2
      ? Math.max(24, Math.min(92, (spanW / 2) * (inc / 100) * 1.45))
      : Math.max(24, Math.min(92, spanW * (inc / 100) * 0.85));
    var topY = baseY - risePx;

    var parts = [];
    parts.push('<text x="16" y="20" font-size="13" font-weight="600" fill="currentColor" opacity="0.78">Corte lateral — ' + (data.aguas === 2 ? '2 águas' : '1 água') + ' · Caimento ' + esc(dec(data.inc, 0)) + '% (' + esc(dec(data.ang, 1)) + '°)</text>');

    // Wall base
    parts.push('<rect x="' + (leftX + 18) + '" y="' + baseY + '" width="' + (spanW - 36) + '" height="18" rx="3" fill="currentColor" opacity="0.10"/>');

    if (data.aguas === 2) {
      // Filled roof triangle
      parts.push('<polygon points="' + leftX + ',' + baseY + ' ' + midX + ',' + topY.toFixed(1) + ' ' + rightX + ',' + baseY + '" fill="#C2410C" opacity="0.14"/>');
      // Roof slopes
      parts.push('<polyline points="' + leftX + ',' + baseY + ' ' + midX + ',' + topY.toFixed(1) + ' ' + rightX + ',' + baseY + '" fill="none" stroke="#C2410C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
      // Ridge height dashed line
      parts.push('<line x1="' + midX + '" y1="' + topY.toFixed(1) + '" x2="' + midX + '" y2="' + baseY + '" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 4"/>');
      parts.push('<text x="' + (midX + 8) + '" y="' + ((topY + baseY) / 2 + 4).toFixed(1) + '" font-size="12.5" font-weight="700" fill="#0F766E">h = ' + esc(dec(data.h, 2)) + ' m</text>');
      // Slope length label
      parts.push('<text x="' + (leftX + spanW * 0.22).toFixed(1) + '" y="' + (topY + risePx * 0.42 - 8).toFixed(1) + '" font-size="12" font-weight="600" fill="#C2410C" text-anchor="middle">água ' + esc(dec(data.caibro, 2)) + ' m</text>');
    } else {
      // 1 água: high on left, slopes down to right
      parts.push('<polygon points="' + leftX + ',' + topY.toFixed(1) + ' ' + rightX + ',' + baseY + ' ' + leftX + ',' + baseY + '" fill="#C2410C" opacity="0.14"/>');
      parts.push('<line x1="' + leftX + '" y1="' + topY.toFixed(1) + '" x2="' + rightX + '" y2="' + baseY + '" stroke="#C2410C" stroke-width="5" stroke-linecap="round"/>');
      parts.push('<line x1="' + leftX + '" y1="' + topY.toFixed(1) + '" x2="' + leftX + '" y2="' + baseY + '" stroke="#0F766E" stroke-width="2.5" stroke-dasharray="5 4"/>');
      parts.push('<text x="' + (leftX + 10) + '" y="' + ((topY + baseY) / 2 + 4).toFixed(1) + '" font-size="12.5" font-weight="700" fill="#0F766E">h = ' + esc(dec(data.h, 2)) + ' m</text>');
      parts.push('<text x="' + (midX + 20) + '" y="' + ((topY + baseY) / 2 - 10).toFixed(1) + '" font-size="12" font-weight="600" fill="#C2410C" text-anchor="middle">caibro ' + esc(dec(data.caibro, 2)) + ' m</text>');
    }

    // Bottom span dimension
    parts.push('<line x1="' + leftX + '" y1="178" x2="' + rightX + '" y2="178" stroke="currentColor" opacity="0.35" stroke-width="1.5"/>');
    parts.push('<text x="' + midX + '" y="192" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.82">Vão: ' + esc(dec(data.larg, 2)) + ' m' + (data.beiral > 0 ? (' · Beiral: ' + esc(dec(data.beiral, 2)) + ' m') : '') + ' · Fator: ×' + esc(dec(data.fator, 3)) + '</text>');

    svg.innerHTML = parts.join('');
  }

  window.TelhadoVisual = { render: renderTelhado };
})();
