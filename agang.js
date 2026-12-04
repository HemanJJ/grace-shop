/*!
 * 阿光（問小禾）：這個站中間那顆大圓打開的對話框
 * 內容走真禾佳知識庫（經由我們的 Worker 代理，避免跨網域）
 * 不碰購物車。
 */
(function (global) {
  'use strict';

  var CFG = {
    api: 'https://grace-order-api.difly.workers.dev/api/xiaohe',
    site: 'https://zhenhejia.dearfly.com.tw/',
    fab: true
  };

  var el = {};
  var busy = false;

  var CHIPS = [
    '💰 500元打樣含什麼',
    '📦 打樣流程',
    '☕ 一磅多少錢',
    '🌾 豆單有哪些'
  ];

  var GREET = '您好，我是真禾佳的小幫手 🌾\n豆單、風味、打樣、客製、價格都可以問；\n要談合作或系統，說「找何總監」，想直接聊就說「找真人」。';

  function bubble(text, me) {
    var w = document.createElement('div');
    w.className = 'ag-msg' + (me ? ' me' : '');
    var b = document.createElement('div');
    b.className = 'ag-b';
    b.textContent = text;
    w.appendChild(b);
    el.body.appendChild(w);
    el.body.scrollTop = el.body.scrollHeight;
  }

  function setChips(list) {
    el.chips.innerHTML = '';
    list.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ag-chip';
      b.textContent = t;
      b.onclick = function () { ask(t.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').trim()); };
      el.chips.appendChild(b);
    });
  }

  async function ask(q) {
    q = String(q || '').trim();
    if (!q || busy) return;
    bubble(q, true);
    busy = true;
    var typing = document.createElement('div');
    typing.className = 'ag-msg';
    typing.innerHTML = '<div class="ag-b ag-typing">問小禾正在查知識庫…</div>';
    el.body.appendChild(typing);
    el.body.scrollTop = el.body.scrollHeight;

    try {
      var r = await fetch(CFG.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: q })
      });
      var d = await r.json();
      typing.remove();
      bubble(d.ok ? d.reply : (d.message || '問小禾目前連不上，請稍後再試。'));
      if (!d.ok || !d.hit) setChips(CHIPS.concat(['🙋 找真人']));
      else setChips(CHIPS);
    } catch (e) {
      typing.remove();
      bubble('連線不穩，請再試一次。');
    }
    busy = false;
  }

  function build() {
    var root = document.createElement('div');
    root.innerHTML =
      '<button class="ag-fab" type="button" aria-label="阿光"><span>光</span></button>' +
      '<div class="ag-panel" role="dialog" aria-label="問阿光">' +
        '<div class="ag-head">' +
          '<div class="ag-logo">禾</div>' +
          '<div class="ag-title"><b>真禾佳手作工坊・問小禾</b><small>68 類知識庫・AI 助理・LINE 真人</small></div>' +
          '<a class="ag-site" href="' + CFG.site + '" target="_blank" rel="noopener">專頁 ↗</a>' +
          '<button class="ag-close" type="button" aria-label="關閉">✕</button>' +
        '</div>' +
        '<div class="ag-body"></div>' +
        '<div class="ag-chips"></div>' +
        '<div class="ag-input">' +
          '<input type="text" placeholder="例如：500 元打樣含什麼？" aria-label="輸入問題">' +
          '<button type="button">送出</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    el = {
      fab: root.querySelector('.ag-fab'),
      panel: root.querySelector('.ag-panel'),
      body: root.querySelector('.ag-body'),
      chips: root.querySelector('.ag-chips'),
      close: root.querySelector('.ag-close'),
      input: root.querySelector('.ag-input input'),
      send: root.querySelector('.ag-input button')
    };

    el.fab.onclick = open;
    el.close.onclick = close;
    el.send.onclick = function () {
      var v = el.input.value.trim();
      if (!v) return;
      el.input.value = '';
      ask(v);
    };
    el.input.addEventListener('keydown', function (e) { if (e.key === 'Enter') el.send.click(); });

    if (CFG.fab === false) el.fab.style.display = 'none';
  }

  function open() {
    el.panel.classList.add('on');
    if (!el.opened) {
      el.opened = true;
      bubble(GREET);
      setChips(CHIPS);
    }
  }
  function close() { el.panel.classList.remove('on'); }

  function init(opts) {
    if (opts) Object.assign(CFG, opts);
    build();
  }

  global.Agang = { init: init, open: open, close: close, ask: ask };
})(window);
