/* 灰燼村 線上連線層
 * - 有填 firebase-config.js → 使用 Firebase Realtime Database（匿名登入取得寫入權限）
 * - 沒填 → 本機測試模式（localStorage + BroadcastChannel，同一瀏覽器的分頁之間同步）
 */
(function () {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const cfg = window.FB_CONFIG || {};
  const useFB = !!(cfg.apiKey && cfg.databaseURL);
  const keyOf = a => encodeURIComponent(String(a).trim().toLowerCase()).replace(/\./g, '%2E');
  const NET = { mode: useFB ? 'firebase' : 'local', me: null, acc: null, hero: null, ready: false, keyOf };
  const presCbs = [], chatCbs = [], annCbs = [];
  /* 事件訂閱：公告、其他玩家位置、聊天 */
  NET.onAnnounce = cb => annCbs.push(cb);
  const annNorm = v => { if (!v) return ['', '']; if (typeof v === 'object') return [String(v.m || ''), String(v.m || '') + '|' + (v.t || '')]; return [String(v), String(v)]; };
  const annFire = v => { const [m, k] = annNorm(v); annCbs.forEach(cb => cb(m, k)); };
  NET.onPresence = cb => presCbs.push(cb);
  NET.onChat = cb => chatCbs.push(cb);
  /* 帳號與英雄名稱格式檢查 */
  NET.validAcc = a => {
    a = String(a || '').trim();
    if (a.length < 2 || a.length > 16) return '帳號需 2～16 個字';
    if (/[.#$\[\]\/\\\s]/.test(a)) return '帳號不能有空白或 . # $ [ ] / 符號';
    return '';
  };
  NET.validHero = n => {
    n = String(n || '').trim();
    if (n.length < 1 || n.length > 8) return '名字需 1～8 個字';
    if (/[<>&"'`]/.test(n)) return '名字不能有 < > & 引號 等符號';
    return '';
  };

  /* ---------- Firebase ---------- */
  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('無法載入 ' + src)); document.head.appendChild(s); });
  }
  let db = null, presRef = null;
  /* ===== Firebase 後端：帳號、存檔、排行榜、在線狀態、聊天、公告、通用 kv（交易用） ===== */
  const FB = {
    async init() {
      await loadScript(SDK + 'firebase-app-compat.js');
      await loadScript(SDK + 'firebase-auth-compat.js');
      await loadScript(SDK + 'firebase-database-compat.js');
      firebase.initializeApp(cfg);
      await firebase.auth().signInAnonymously();
      db = firebase.database();
    },
    async account(k) { const s = await db.ref('accounts/' + k).get(); return s.exists() ? s.val() : null; },
    async register(acc) {
      const k = keyOf(acc);
      const r = await db.ref('accounts/' + k).transaction(cur => cur ? undefined : { acc: acc.trim(), created: Date.now(), hero: '' });
      if (!r.committed) throw new Error('這個帳號已經有人註冊了，請直接登入');
      return k;
    },
    async loadSave(k) { const s = await db.ref('saves/' + k).get(); if (!s.exists()) { NET.rev = 0; return null; } const v = s.val(); NET.rev = v.rev || 0; try { return JSON.parse(v.d); } catch (e) { return null; } },
    async setHero(k, n) { await db.ref('accounts/' + k + '/hero').set(n); },
    /* 存檔版本 rev 每次 +1；資料庫規則只接受比雲端更新的 rev（舊裝置的舊進度會被拒絕，不會蓋回去） */
    async save(k, snap, board, rev) {
      await db.ref().update({ ['saves/' + k]: { d: JSON.stringify(snap), at: Date.now(), rev, lv: snap.lv || 0 }, ['board/' + k]: board });
    },
    backup(k, slot, o) { return db.ref('backups/' + k + '/' + slot).set(o); },
    async backups(k) { const s = await db.ref('backups/' + k).get(); return s.exists() ? s.val() : {}; },
    presence(k, d) {
      if (!presRef) { presRef = db.ref('presence/' + k); presRef.onDisconnect().remove(); }
      if (d) presRef.set(d); else presRef.remove();
    },
    listen() {
      const pr = db.ref('presence');
      pr.on('child_added', s => presCbs.forEach(cb => cb(s.key, s.val())));
      pr.on('child_changed', s => presCbs.forEach(cb => cb(s.key, s.val())));
      pr.on('child_removed', s => presCbs.forEach(cb => cb(s.key, null)));
      db.ref('chat').orderByChild('t').limitToLast(30).on('child_added', s => chatCbs.forEach(cb => cb(s.val())));
      db.ref('announce').on('value', s => annFire(s.exists() ? s.val() : null), () => {});
    },
    chat(m) { return db.ref('chat').push({ k: NET.me, n: NET.hero, m, t: firebase.database.ServerValue.TIMESTAMP }); },
    async board() { const s = await db.ref('board').get(); return s.exists() ? Object.entries(s.val()).map(([k, v]) => Object.assign({ k }, v)) : []; },
    kvSet(p, v) { return db.ref(p).set(v); },
    kvUpd(p, o) { return db.ref(p).update(o); },
    kvOn(p, cb) { const r = db.ref(p), f = s => cb(s.exists() ? s.val() : null); r.on('value', f, () => {}); return () => r.off('value', f); },
    async kvTx(p, fn) { const r = await db.ref(p).transaction(fn); return { committed: r.committed, v: r.snapshot.val() }; }
  };

  /* ---------- 本機測試模式 ---------- */
  const LP = 'axnet-';
  const lget = k => { try { return JSON.parse(localStorage.getItem(LP + k) || 'null'); } catch (e) { return null; } };
  const lset = (k, v) => { try { localStorage.setItem(LP + k, JSON.stringify(v)); } catch (e) { } };
  let bc = null; const peers = {};
  /* ===== 本機測試後端：localStorage 存資料，BroadcastChannel 讓同瀏覽器的分頁互相同步 ===== */
  const LOC = {
    async init() {
      try { bc = new BroadcastChannel('axnet'); } catch (e) { bc = null; }
      if (bc) bc.onmessage = e => {
        const d = e.data || {};
        if (d.type === 'pres') { peers[d.k] = d.d; presCbs.forEach(cb => cb(d.k, d.d)); }
        else if (d.type === 'chat') chatCbs.forEach(cb => cb(d.msg));
        else if (d.type === 'ann') annFire(d.m);
        else if (d.type === 'kv') { kvPut(d.p, d.v, true); }
        else if (d.type === 'hello' && NET.me && LOC._last) bc.postMessage({ type: 'pres', k: NET.me, d: LOC._last });
      };
      addEventListener('pagehide', () => { if (bc && NET.me) bc.postMessage({ type: 'pres', k: NET.me, d: null }); });
    },
    async account(k) { return (lget('accounts') || {})[k] || null; },
    async register(acc) {
      const k = keyOf(acc), A = lget('accounts') || {};
      if (A[k]) throw new Error('這個帳號已經有人註冊了，請直接登入');
      A[k] = { acc: acc.trim(), created: Date.now(), hero: '' }; lset('accounts', A); return k;
    },
    async loadSave(k) { NET.rev = lget('rev-' + k) || 0; return lget('save-' + k); },
    async setHero(k, n) { const A = lget('accounts') || {}; if (A[k]) { A[k].hero = n; lset('accounts', A); } },
    async save(k, snap, board, rev) { const cur = lget('rev-' + k) || 0; if (rev <= cur) throw new Error('PERMISSION_DENIED: 雲端有更新的存檔（rev ' + cur + '）'); lset('save-' + k, snap); lset('rev-' + k, rev); const B = lget('board') || {}; B[k] = board; lset('board', B); },
    backup(k, slot, o) { const A = lget('bk-' + k) || {}; A[slot] = o; lset('bk-' + k, A); return Promise.resolve(); },
    async backups(k) { return lget('bk-' + k) || {}; },
    presence(k, d) { LOC._last = d; if (bc) bc.postMessage({ type: 'pres', k, d }); },
    listen() { if (bc) bc.postMessage({ type: 'hello' }); const an = lget('announce'); if (an) setTimeout(() => annFire(an), 0); (lget('chat') || []).slice(-30).forEach(m => chatCbs.forEach(cb => cb(m))); },
    chat(m) {
      const msg = { k: NET.me, n: NET.hero, m, t: Date.now() };
      const C = lget('chat') || []; C.push(msg); lset('chat', C.slice(-60));
      chatCbs.forEach(cb => cb(msg)); if (bc) bc.postMessage({ type: 'chat', msg });
    },
    async board() { return Object.entries(lget('board') || {}).map(([k, v]) => Object.assign({ k }, v)); },
    kvSet(p, v) { kvPut(p, v); return Promise.resolve(); },
    kvUpd(p, o) { for (const [k, v] of Object.entries(o)) kvPut(p + '/' + k, v); return Promise.resolve(); },
    kvOn(p, cb) { const L = kvL[p] = kvL[p] || []; L.push(cb); setTimeout(() => cb(kvGet(p)), 0); return () => { const i = L.indexOf(cb); if (i >= 0) L.splice(i, 1); }; },
    kvTx(p, fn) { const v = fn(kvGet(p)); if (v !== undefined) kvPut(p, v); return Promise.resolve({ committed: v !== undefined, v: kvGet(p) }); }
  };
  /* 本機模式 kv 的訂閱者與記憶體快取（廣播訊息直接帶值，避免分頁間 localStorage 延遲） */
  /* 資料以一棵樹存在 kvroot，路徑用 / 分隔；任何路徑變動會通知上下層的訂閱者 */
  const kvL = {};let kvRoot = null;
  const kvR = () => kvRoot || (kvRoot = lget('kvroot') || {});
  const kvClone = v => v === undefined || v === null ? null : JSON.parse(JSON.stringify(v));
  function kvGet(p) { let t = kvR(); for (const k of p.split('/')) { if (t === null || typeof t !== 'object' || !(k in t)) return null; t = t[k]; } return kvClone(t); }
  function kvPut(p, v, remote) { const ks = p.split('/'); let t = kvR(); for (let i = 0; i < ks.length - 1; i++) { if (typeof t[ks[i]] !== 'object' || !t[ks[i]]) t[ks[i]] = {}; t = t[ks[i]]; } const last = ks[ks.length - 1]; if (v === null || v === undefined) delete t[last]; else t[last] = kvClone(v);
    if (!remote) { lset('kvroot', kvRoot); if (bc) bc.postMessage({ type: 'kv', p, v: kvClone(v) }); } kvFire(p); }
  function kvFire(p) { for (const L of Object.keys(kvL)) { if (L === p || L.startsWith(p + '/') || p.startsWith(L + '/')) { const v = kvGet(L); kvL[L].slice().forEach(cb => { try { cb(v); } catch (e) { console.error(e); } }); } } }

  /* ===== 對外 API：遊戲只透過 NET.* 呼叫，不直接接觸後端 ===== */
  const B = useFB ? FB : LOC;
  let initP = null;
  NET.init = () => initP || (initP = B.init().then(() => { NET.ready = true; }));
  NET.register = async acc => { await NET.init(); const e = NET.validAcc(acc); if (e) throw new Error(e); await B.register(acc); return NET.login(acc); };
  NET.login = async acc => {
    await NET.init(); const e = NET.validAcc(acc); if (e) throw new Error(e);
    const k = keyOf(acc), a = await B.account(k);
    if (!a) throw new Error('找不到這個帳號，請先註冊');
    NET.me = k; NET.acc = a.acc; NET.hero = a.hero || '';
    try { localStorage.setItem('axnet-last', a.acc); } catch (e) { }
    const save = await B.loadSave(k);
    return { acc: a.acc, hero: NET.hero, save };
  };
  NET.setHero = async n => { const e = NET.validHero(n); if (e) throw new Error(e); n = n.trim(); await B.setHero(NET.me, n); NET.hero = n; };
  NET.start = () => B.listen();
  NET.save = (snap, board) => { if (!NET.me) return Promise.resolve(); const rev = (NET.rev || 0) + 1; return B.save(NET.me, snap, board, rev).then(() => { NET.rev = rev; }); };
  /* 雲端備份：每小時一格、共 5 格（保留最近 5 小時） */
  NET.backup = (slot, o) => NET.me ? B.backup(NET.me, slot, o) : Promise.resolve();
  NET.backups = () => NET.me ? B.backups(NET.me) : Promise.resolve({});
  NET.presence = d => { if (NET.me) B.presence(NET.me, d); };
  NET.chat = m => { m = String(m || '').trim().slice(0, 100); if (m && NET.me) return B.chat(m); };
  NET.board = () => B.board();
  // 本機測試模式用：在瀏覽器主控台輸入 NET.announce('內容') 模擬公告
  NET.announce = m => { if (useFB) return; lset('announce', m); annFire(m); if (bc) bc.postMessage({ type: 'ann', m }); };
  NET.uid = () => (useFB && window.firebase && firebase.auth().currentUser) ? firebase.auth().currentUser.uid : '';
  NET.sendAnnounce = async m => {
    const v = m ? { m: String(m).slice(0, 120), t: useFB ? firebase.database.ServerValue.TIMESTAMP : Date.now(), by: NET.hero || '' } : null;
    if (useFB) return db.ref('announce').set(v);
    NET.announce(v);
  };
  NET.kvSet = (p, v) => B.kvSet(p, v);
  NET.kvUpd = (p, o) => B.kvUpd(p, o);
  NET.kvOn = (p, cb) => B.kvOn(p, cb);
  NET.kvTx = (p, fn) => B.kvTx(p, fn);
  NET.lastAcc = () => { try { return localStorage.getItem('axnet-last') || ''; } catch (e) { return ''; } };
  window.NET = NET;
})();
