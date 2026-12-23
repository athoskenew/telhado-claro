(function () {
  'use strict';

  var TELHAS = {
    romana: { nome: 'Cerâmica Romana / Portuguesa', un: 'telhas', porM2: 16.0, pesoUn: 2.6, minInc: 30 },
    colonial: { nome: 'Cerâmica Colonial / Paulista', un: 'telhas', porM2: 24.0, pesoUn: 2.2, minInc: 30 },
    americana: { nome: 'Cerâmica Americana', un: 'telhas', porM2: 12.0, pesoUn: 3.1, minInc: 30 },
    concreto: { nome: 'Telha de Concreto', un: 'telhas', porM2: 10.5, pesoUn: 4.6, minInc: 30 },
    fibro: { nome: 'Fibrocimento 6mm (2,44×1,10 m)', un: 'chapas', porM2: 1 / 2.20, pesoUn: 38.0, minInc: 15 },
    sanduiche: { nome: 'Metálica / Termoacústica (Sanduíche)', un: 'm² de telha', porM2: 1.0, pesoUn: 11.0, minInc: 5 }
  };

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function inteiro(v) {
    return Math.round(Number(v || 0)).toLocaleString('pt-BR');
  }

  function setModo(modo) {
    var pT = $('panel-telhas');
    var pI = $('panel-inclinacao');
    if (pT) pT.hidden = (modo !== 'telhas');
    if (pI) pI.hidden = (modo !== 'inclinacao');
    calcular();
  }

  function calcular() {
    var seg = $('modo-seg');
    var modo = seg ? (seg.value || 'telhas') : 'telhas';

    if (modo === 'telhas') {
      var larg = Math.max(1, num($('t-larg'), 8));
      var comp = Math.max(1, num($('t-comp'), 10));
      var aguas = ($('t-aguas') && $('t-aguas').value === '1') ? 1 : 2;
      var inc = Math.max(5, Math.min(80, num($('t-inc'), 30)));
      var beiral = Math.max(0, Math.min(3, num($('t-beiral'), 0.6)));
      var tipoKey = ($('t-tipo') && TELHAS[$('t-tipo').value]) ? $('t-tipo').value : 'romana';
      var perda = Math.max(0, Math.min(30, num($('t-perda'), 5)));
      var telha = TELHAS[tipoKey];

      var fator = Math.sqrt(1 + Math.pow(inc / 100, 2));
      var ang = Math.atan(inc / 100) * (180 / Math.PI);
      var compTot = comp + 2 * beiral;
      var h, caibro, area, cumeeiras;

      if (aguas === 2) {
        var meia = larg / 2;
        h = meia * (inc / 100);
        caibro = (meia + beiral) * fator;
        area = 2 * caibro * compTot;
        cumeeiras = Math.ceil(compTot * 3);
      } else {
        h = larg * (inc / 100);
        caibro = (larg + 2 * beiral) * fator;
        area = caibro * compTot;
        cumeeiras = 0;
      }

      var qtdTotal = Math.ceil(area * telha.porM2 * (1 + perda / 100));
      var pesoTotal = qtdTotal * telha.pesoUn;

      $('res-label').textContent = 'Quantidade estimada (' + telha.nome + ')';
      $('res-valor').textContent = inteiro(qtdTotal) + ' ' + telha.un;
      $('res-sub').textContent = 'Área inclinada ' + dec(area, 2) + ' m² · já inclui ' + dec(perda, 0) + '% de margem';

      $('card-1-lbl').textContent = 'Altura da cumeeira';
      $('card-1-val').textContent = dec(h, 2) + ' m';
      $('card-1-sub').textContent = inteiro(h * 100) + ' cm (' + dec(inc, 0) + '% · ' + dec(ang, 1) + '°)';

      $('card-2-lbl').textContent = aguas === 2 ? 'Cumeeiras (3/m)' : 'Cumeeira / Rufo';
      $('card-2-val').textContent = aguas === 2 ? (inteiro(cumeeiras) + ' peças') : (dec(compTot, 2) + ' m rufo');
      $('card-2-sub').textContent = aguas === 2 ? ('Comprimento ' + dec(compTot, 2) + ' m') : 'Telhado 1 água usa rufo na parede';

      $('det-area').textContent = dec(area, 2) + ' m² (fator ×' + dec(fator, 3) + ')';
      $('det-caibro').textContent = dec(caibro, 2) + ' m por água';
      $('det-peso').textContent = inteiro(pesoTotal) + ' kg (~' + dec(pesoTotal / area, 1) + ' kg/m²)';
      $('det-comp').textContent = inc >= telha.minInc
        ? ('Adequada (mín. recomendado ' + telha.minInc + '%)')
        : ('Atenção: abaixo do mínimo de ' + telha.minInc + '% para esta telha');

      $('res-note').textContent = 'Estimativa para ' + (aguas === 2 ? 'telhado de 2 águas' : 'telhado de 1 água') +
        ' de ' + dec(larg, 2) + ' × ' + dec(comp, 2) + ' m com beiral de ' + dec(beiral, 2) + ' m. Confira sempre a galga e o catálogo do fabricante antes da compra.';

      if (window.TelhadoVisual) {
        window.TelhadoVisual.render($('fig'), {
          larg: larg, beiral: beiral, aguas: aguas, inc: inc, ang: ang, h: h, caibro: caibro, fator: fator
        });
      }
    } else {
      var larg2 = Math.max(1, num($('i-larg'), 8));
      var aguas2 = ($('i-aguas') && $('i-aguas').value === '1') ? 1 : 2;
      var inc2 = Math.max(5, Math.min(80, num($('i-inc'), 30)));
      var fator2 = Math.sqrt(1 + Math.pow(inc2 / 100, 2));
      var ang2 = Math.atan(inc2 / 100) * (180 / Math.PI);
      var baseH = aguas2 === 2 ? (larg2 / 2) : larg2;
      var h2 = baseH * (inc2 / 100);
      var caibro2 = baseH * fator2;

      var compat = inc2 >= 30
        ? 'Cerâmica, Concreto, Fibrocimento e Metálica'
        : (inc2 >= 15 ? 'Fibrocimento e Metálica / Sanduíche' : 'Apenas Metálica / Sanduíche (inclinação baixa)');

      $('res-label').textContent = 'Altura do pontalete / cumeeira (h)';
      $('res-valor').textContent = dec(h2, 2) + ' m';
      $('res-sub').textContent = inteiro(h2 * 100) + ' cm de altura · caimento ' + dec(inc2, 0) + '% (' + dec(ang2, 1) + '°)';

      $('card-1-lbl').textContent = 'Comprimento do caibro';
      $('card-1-val').textContent = dec(caibro2, 2) + ' m';
      $('card-1-sub').textContent = 'Sem beiral (some o beiral ao cortar)';

      $('card-2-lbl').textContent = 'Fator de inclinação';
      $('card-2-val').textContent = '×' + dec(fator2, 3);
      $('card-2-sub').textContent = '+' + dec((fator2 - 1) * 100, 1) + '% sobre a área plana';

      $('det-area').textContent = 'Base de cálculo: ' + dec(baseH, 2) + ' m (' + (aguas2 === 2 ? 'meio vão' : 'vão total') + ')';
      $('det-caibro').textContent = dec(caibro2, 2) + ' m (ângulo ' + dec(ang2, 1) + '°)';
      $('det-peso').textContent = 'Sobe ' + dec(inc2, 0) + ' cm a cada 1 metro horizontal';
      $('det-comp').textContent = compat;

      $('res-note').textContent = 'A inclinação em % indica quantos centímetros o telhado sobe a cada 1 metro na horizontal. Em telhados de 2 águas, a altura da cumeeira usa metade do vão total.';

      if (window.TelhadoVisual) {
        window.TelhadoVisual.render($('fig'), {
          larg: larg2, beiral: 0, aguas: aguas2, inc: inc2, ang: ang2, h: h2, caibro: caibro2, fator: fator2
        });
      }
    }
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setModo(seg.value); });
      seg.addEventListener('input', function () { setModo(seg.value); });
    }

    var ids = ['t-larg', 't-comp', 't-aguas', 't-inc', 't-beiral', 't-tipo', 't-perda', 'i-larg', 'i-aguas', 'i-inc'];
    ids.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calcular);
      el.addEventListener('change', calcular);
    });

    document.querySelectorAll('.quick-btn[data-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-target') || 't-inc';
        var el = $(targetId);
        if (el) {
          el.value = btn.getAttribute('data-inc');
          calcular();
        }
      });
    });

    calcular();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
