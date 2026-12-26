/* ÉCLAT COFFEE 共通スクリプト(ハンバーガーメニュー / 画像の代替表示 / カート) */
(() => {
   const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

   /* ---------- 商品データ ---------- */
   const P = {
      ethiopia: { name: 'ETHIOPIA YIRGACHEFFE', roast: 'LIGHT ROAST', notes: 'ジャスミン、レモン、ピーチ', price: 1480, img: 'e.png', desc: 'エチオピア南部の高地で育った豆。花のような香りと、紅茶を思わせる軽やかな酸味が特徴です。ハンドドリップで丁寧に淹れると、香りがいっそう広がります。' },
      colombia: { name: 'COLOMBIA HUILA', roast: 'MEDIUM ROAST', notes: 'キャラメル、オレンジ、ナッツ', price: 1380, img: 'f.png', desc: 'コロンビア南部ウイラ県の豆。甘みと酸味のバランスがよく、毎日飲んでも飽きのこない味わいです。ミルクとの相性も良好です。' },
      guatemala: { name: 'GUATEMALA ANTIGUA', roast: 'MEDIUM-DARK ROAST', notes: 'ダークチョコレート、ココア、スパイス', price: 1380, img: 'g.png', desc: '火山に囲まれたアンティグア地区の豆。深いコクとチョコレートのような余韻があり、ゆったり過ごす夜におすすめです。' }
   };
   const G = { bean: '豆のまま', coarse: '粗挽き（プレス向け）', medium: '中挽き（ドリッパー向け）', fine: '細挽き（エスプレッソ向け）' };
   const MAX = 20, KEY = 'eclat_cart', GKEY = 'eclat_gift';

   /* ---------- 店舗情報・料金(ここを書き換えると全ページに反映されます) ----------
      ★ 店舗情報はダミー値です。公開前に必ず実際の情報へ書き換えてください。 */
   const SHOP = {
      seller: 'ÉCLAT COFFEE',
      manager: '〇〇 〇〇',
      address: '〒000-0000 〇〇県〇〇市〇〇町0-0-0',
      tel: '000-0000-0000',
      email: 'info@example.com',
      hours: '平日 10:00〜17:00（土日祝・年末年始を除く）'
   };
   /* 料金(すべて税込・円): 送料 / 送料無料になる商品小計 / ギフト包装料(1回のご注文につき) */
   const FEE = { ship: 660, freeFrom: 5000, gift: 330 };

   /* ---------- 画像が無い場合の仮画像 ---------- */
   const ph = img => {
      if (img.dataset.ph) return; img.dataset.ph = 1;
      const t = (img.alt || 'IMAGE').slice(0, 18).replace(/[<&>]/g, '');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b4630"/><stop offset="1" stop-color="#2b1b12"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="310" fill="#c9a46a" font-size="28" text-anchor="middle" font-family="serif">${t}</text></svg>`;
      img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
   };
   document.addEventListener('error', e => { if (e.target.tagName === 'IMG') ph(e.target) }, true);
   $$('img').forEach(i => { if (i.complete && !i.naturalWidth && i.getAttribute('src')) ph(i) });

   /* ---------- ハンバーガーメニュー ---------- */
   const burger = $('#burger'), nav = $('#nav');
   const setNav = o => {
      if (nav.classList.contains('open') === o) return;
      nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
      burger.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く'); document.body.classList.toggle('lock', o);
   };
   burger.onclick = () => setNav(!nav.classList.contains('open'));
   $$('a', nav).forEach(a => a.addEventListener('click', () => setNav(false)));
   addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false) });
   matchMedia('(min-width:1041px)').addEventListener('change', e => { if (e.matches) setNav(false) });

   /* ---------- カート(localStorage) ---------- */
   const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
   const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } };
   const cart = () => rd(KEY, []);
   const sync = () => {
      const n = count();
      $$('.cnt').forEach(b => { b.textContent = n; b.hidden = !n });
   };
   const save = c => { wr(KEY, c); sync() };
   const count = () => cart().reduce((s, l) => s + (P[l.id] ? l.qty : 0), 0);
   const items = () => cart().map((l, i) => ({ ...l, i, p: P[l.id] })).filter(l => l.p);
   const total = () => items().reduce((s, l) => s + l.p.price * l.qty, 0);
   const add = (id, grind = 'bean', qty = 1) => {
      if (!P[id]) return; const c = cart(), f = c.find(l => l.id === id && l.grind === grind);
      if (f) f.qty = Math.min(MAX, f.qty + qty); else c.push({ id, grind, qty: Math.min(MAX, qty) });
      save(c);
   };
   const setQty = (i, q) => { const c = cart(); if (c[i]) { c[i].qty = Math.max(1, Math.min(MAX, q)); save(c) } };
   const remove = i => { const c = cart(); c.splice(i, 1); save(c) };
   const gift = () => rd(GKEY, { on: false, msg: '' });
   const setGift = g => wr(GKEY, g);
   const yen = n => '¥' + n.toLocaleString('ja-JP');
   addEventListener('storage', sync); sync();

   const shipFee = sub => (sub <= 0 || sub >= FEE.freeFrom) ? 0 : FEE.ship;

   /* ---------- data属性への差し込み(店舗情報・料金を各ページに表示) ---------- */
   const bind = () => {
      $$('[data-shop]').forEach(e => e.textContent = SHOP[e.dataset.shop]);
      $$('[data-fee]').forEach(e => { const k = e.dataset.fee; e.textContent = k === 'max' ? MAX + '点' : yen(k === 'free' ? FEE.freeFrom : FEE[k]) });
      $$('[data-mail]').forEach(e => e.href = 'mailto:' + SHOP.email);
      $$('[data-tel]').forEach(e => e.href = 'tel:' + SHOP.tel.replace(/[^0-9+]/g, ''));
   };
   bind();

   window.ECLAT = { P, G, MAX, SHOP, FEE, shipFee, bind, yen, cart, items, count, total, add, setQty, remove, gift, setGift, setNav };
})();
