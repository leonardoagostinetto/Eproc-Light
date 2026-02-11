(function() {
  'use strict';

  var scriptTag = document.currentScript;
  var orgId = scriptTag.getAttribute('data-org-id');
  var containerId = scriptTag.getAttribute('data-container') || 'ahlex-widget';
  var primaryColor = scriptTag.getAttribute('data-primary-color') || '#003467';
  var accentColor = scriptTag.getAttribute('data-accent-color') || '#3DDE59';
  var maxItems = parseInt(scriptTag.getAttribute('data-max-items') || '10', 10);
  var showDeadline = scriptTag.getAttribute('data-show-deadline') !== 'false';
  var showValue = scriptTag.getAttribute('data-show-value') === 'true';
  var refreshInterval = parseInt(scriptTag.getAttribute('data-refresh') || '60', 10);

  var baseUrl = scriptTag.src.replace(/\/embed\.js.*$/, '');

  if (!orgId) {
    console.error('[Ahlex Widget] data-org-id é obrigatório');
    return;
  }

  function createWidget() {
    var container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      scriptTag.parentNode.insertBefore(container, scriptTag.nextSibling);
    }

    var shadow = container.attachShadow({ mode: 'open' });

    var style = document.createElement('style');
    style.textContent =
      ':host { display: block; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }' +
      '.ahlex-widget { border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #fff; max-width: 480px; }' +
      '.ahlex-header { background: ' + primaryColor + '; color: white; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; }' +
      '.ahlex-header h3 { margin: 0; font-size: 16px; font-weight: 600; }' +
      '.ahlex-header .ahlex-badge { background: ' + accentColor + '; color: ' + primaryColor + '; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 12px; }' +
      '.ahlex-body { padding: 0; max-height: 420px; overflow-y: auto; }' +
      '.ahlex-item { padding: 14px 20px; border-bottom: 1px solid #f1f5f9; cursor: pointer; transition: background 0.15s; }' +
      '.ahlex-item:hover { background: #f8fafc; }' +
      '.ahlex-item:last-child { border-bottom: none; }' +
      '.ahlex-item-title { font-size: 14px; font-weight: 500; color: #1e293b; margin: 0 0 4px 0; }' +
      '.ahlex-item-code { font-size: 11px; color: #94a3b8; margin: 0 0 6px 0; }' +
      '.ahlex-item-meta { display: flex; gap: 12px; flex-wrap: wrap; }' +
      '.ahlex-meta-tag { font-size: 11px; color: #64748b; display: flex; align-items: center; gap: 4px; }' +
      '.ahlex-meta-tag svg { width: 12px; height: 12px; }' +
      '.ahlex-type { background: #eff6ff; color: #2563eb; font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; }' +
      '.ahlex-empty { padding: 32px 20px; text-align: center; color: #94a3b8; font-size: 13px; }' +
      '.ahlex-footer { padding: 10px 20px; border-top: 1px solid #f1f5f9; text-align: center; }' +
      '.ahlex-footer a { color: #94a3b8; text-decoration: none; font-size: 11px; }' +
      '.ahlex-footer a:hover { color: ' + primaryColor + '; }' +
      '.ahlex-loading { padding: 32px 20px; text-align: center; color: #94a3b8; }' +
      '.ahlex-deadline-warn { color: #f59e0b; }' +
      '.ahlex-deadline-urgent { color: #ef4444; }';
    shadow.appendChild(style);

    var widget = document.createElement('div');
    widget.className = 'ahlex-widget';
    widget.innerHTML = '<div class="ahlex-loading">Carregando concorrências...</div>';
    shadow.appendChild(widget);

    function formatDate(dateStr) {
      if (!dateStr) return '';
      var d = new Date(dateStr);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function getDeadlineClass(dateStr) {
      if (!dateStr) return '';
      var diff = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24);
      if (diff < 3) return 'ahlex-deadline-urgent';
      if (diff < 7) return 'ahlex-deadline-warn';
      return '';
    }

    function formatCurrency(value, currency) {
      if (!value || value === '0') return '';
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency || 'BRL' }).format(Number(value));
    }

    function renderTenders(data) {
      var tenders = data.tenders.slice(0, maxItems);
      var html =
        '<div class="ahlex-header">' +
        '<h3>Concorrências Abertas</h3>' +
        '<span class="ahlex-badge">' + data.total + '</span>' +
        '</div>' +
        '<div class="ahlex-body">';

      if (tenders.length === 0) {
        html += '<div class="ahlex-empty">Nenhuma concorrência aberta no momento.</div>';
      } else {
        var typeLabels = { rfp: 'RFP', rfq: 'RFQ', rfi: 'RFI', quotation: 'Cotação' };
        tenders.forEach(function(t) {
          html += '<div class="ahlex-item" data-id="' + t.id + '">';
          html += '<p class="ahlex-item-title">' + (t.title || '') + '</p>';
          html += '<p class="ahlex-item-code">' + (t.code || '') + '</p>';
          html += '<div class="ahlex-item-meta">';
          if (showDeadline && t.deadline) {
            html += '<span class="ahlex-meta-tag ' + getDeadlineClass(t.deadline) + '">';
            html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
            html += formatDate(t.deadline) + '</span>';
          }
          if (t.type) {
            html += '<span class="ahlex-type">' + (typeLabels[t.type] || t.type) + '</span>';
          }
          if (showValue && t.estimatedValue && t.estimatedValue !== '0') {
            html += '<span class="ahlex-meta-tag">' + formatCurrency(t.estimatedValue, t.currency) + '</span>';
          }
          html += '</div></div>';
        });
      }

      html += '</div>';
      html += '<div class="ahlex-footer"><a href="' + baseUrl + '" target="_blank" rel="noopener">Powered by Ahlex E-proc</a></div>';

      widget.innerHTML = html;
    }

    function fetchTenders() {
      fetch(baseUrl + '/api/widget/tenders/' + orgId)
        .then(function(r) { return r.json(); })
        .then(function(data) { renderTenders(data); })
        .catch(function(err) {
          console.error('[Ahlex Widget] Erro ao carregar:', err);
          widget.innerHTML = '<div class="ahlex-empty">Erro ao carregar concorrências.</div>';
        });
    }

    fetchTenders();
    if (refreshInterval > 0) {
      setInterval(fetchTenders, refreshInterval * 1000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
