/*!
 * 阿光：這個站的導購小助手（規則式，不接 AI、不讀故事資料）
 * 只用 products.json 的價格，避免自己編數字。
 */
(function (global) {
  'use strict';

  var CFG = {
    fab: true,
    productsUrl: './products.json',
    lineUrl: 'https://line.me/ti/p/6JEefKVPSw',
    apiBase: 'https://grace-order-api.difly.workers.dev',
    storageKey: 'ag_state_v1'
  };

  var products = [];
  var el = {};
  var last = null;

  function money(n) { return 'NT$' + Number(n || 0).toLocaleString('zh-TW'); }
  function find(id) { return products.filter(function (p) { return p.id === id; })[0]; }
  function active() { return products.filter(function (p) { return p.active !== false; }); }

  function say(text, me) {
    var w = document.createElement('div');
    w.className = 'ag-msg' + (me ? ' me' : '');
    w.innerHTML = '<div class="ag-b"></div>';
    w.firstChild.textContent = text;
    el.body.appendChild(w);
    el.body.scrollTop = el.body.scrollHeight;
  }

  function chips(list) {
    el.chips.innerHTML = '';
    list.forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'ag-chip'; b.type = 'button'; b.textContent = t;
      b.onclick = function () { say(t, true); setTimeout(function () { handle(t); }, 120); };
      el.chips.appendChild(b);
    });
  }

  /* ── 對話（全部寫死規則，不會亂編） ── */
  function handle(q) {
    var t = String(q || '');
    var c = find('P005');   // 咖啡
    var tea = find('P003');
    var honey = find('P012');

    if (/咖啡|拿鐵|濾掛/.test(t)) {
      say('今天想喝的，我推薦這支：\n\n' + (c ? c.title : '牧者的晨更陪伴') +
          '\n半低因濾掛，早上喝不心悸。' +
          (c ? '\n一盒 ' + money(c.priceNum) + '。' : ''));
      chips(['怎麼買', '送長輩', '我要團購']);
      return;
    }
    if (/送|長輩|禮/.test(t)) {
      var lines = ['送長輩我會挑這兩支：'];
      if (c) lines.push('・' + c.title.replace(/【.*?】/, '').slice(0, 18) + '… ' + money(c.priceNum));
      if (tea) lines.push('・' + tea.title.replace(/【.*?】/, '').slice(0, 18) + '… ' + money(tea.priceNum));
      lines.push('\n兩支都是零咖啡因或半低因，晚上喝也安心。');
      say(lines.join('\n'));
      chips(['怎麼買', '我要團購', '看購物車']);
      return;
    }
    if (/團購|批發|大量|便宜/.test(t)) {
      say('團購用「湊件數」算，同一樣商品自己湊：\n\n' +
          '・滿 50 件 9 折\n・滿 100 件 8 折\n・滿 200 件 7 折\n\n' +
          '不同商品不併計算，因為成本不一樣。滿 1,000 免運。');
      chips(['怎麼買', '加 LINE 好友']);
      return;
    }
    if (/怎麼買|付款|付錢|匯款|line pay/i.test(t)) {
      say('兩種方式：\n\n① 站上按「逛好物」→ 加入 → 結帳，會產生訂單編號，我這邊收得到。\n② 直接加我的 LINE，我用人工跟你對。\n\n匯款或 LINE Pay 都可以，出貨前會再跟你確認。');
      chips(['加 LINE 好友', '我要團購']);
      return;
    }
    if (/購物車|清單/.test(t)) { openCart(); return; }
    if (/加.*line|好友/.test(t)) {
      say('點下面這顆就加我 LINE 👇');
      var b = document.createElement('button');
      b.className = 'ag-chip'; b.type = 'button'; b.textContent = '➕ 加 LINE 好友';
      b.onclick = function () { location.href = CFG.lineUrl; };
      el.chips.innerHTML = ''; el.chips.appendChild(b);
      return;
    }
    if (/蜂蜜|龍眼|蜂王/.test(t) && honey) {
      say(honey.title + '\n' + money(honey.priceNum) + '／' + (honey.unit || '瓶') + '。\n\n' +
          (honey.desc || '').slice(0, 60));
      chips(['怎麼買', '我要團購']);
      return;
    }
    if (/你好|嗨|hi|在嗎/i.test(t) && t.length <= 8) {
      say('我在。想找咖啡、送長輩，還是問團購？');
      chips(['今天想喝咖啡', '送長輩', '我要團購', '怎麼買']);
      return;
    }
    say('這句我不確定。你可以問我：咖啡、送長輩、團購、怎麼付款。');
    chips(['今天想喝咖啡', '送長輩', '我要團購', '怎麼買']);
  }

  function build() {
    var root = document.createElement('div');
    root.innerHTML =
      '<button class="ag-fab" type="button" aria-label="阿光"><span>光</span></button>' +
      '<div class="ag-panel" role="dialog" aria-label="阿光">' +
        '<div class="ag-head"><div class="ag-ava">光</div><div><b>阿光</b><small>陪你挑一支咖啡</small></div>' +
          '<button class="ag-close" type="button" aria-label="關閉">✕</button></div>' +
        '<div class="ag-body"></div>' +
        '<div class="ag-chips"></div>' +
        '<div class="ag-input"><input type="text" placeholder="想找什麼？例如：送長輩"><button type="button">➤</button></div>' +
      '</div>';
    document.body.appendChild(root);
    if (CFG.fab === false) root.querySelector('.ag-fab').style.display = 'none';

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
      say(v, true);
      setTimeout(function () { handle(v); }, 150);
    };
    el.input.addEventListener('keydown', function (e) { if (e.key === 'Enter') el.send.click(); });
  }

  function open() {
    el.panel.classList.add('on');
    if (!el.opened) {
      el.opened = true;
      say('我是阿光，這個電台的店員。\n想找咖啡、送長輩，或問團購，直接跟我說。');
      chips(['今天想喝咖啡', '送長輩', '我要團購', '怎麼買', '購物車']);
    }
  }
  function openCart(){ if (global.Assistant && global.Assistant.open) { close(); global.Assistant.open(); } }
  function close() { el.panel.classList.remove('on'); }

  async function init(opts) {
    if (opts) Object.assign(CFG, opts);
    build();
    try {
      var r = await fetch(CFG.productsUrl, { cache: 'no-store' });
      var d = await r.json();
      products = Array.isArray(d) ? d : (d.products || []);
    } catch (e) { products = []; }
  }

  global.Agang = { init: init, open: open, close: close, ask: handle };
})(window);
