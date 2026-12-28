/*
  Kayıt modülü — öğrenci ilerlemesini Firebase'e (ya da yerel modda tarayıcıya) yazar.
  Uygulamalar şunları kullanır:
    Kayit.ogrenci            -> giriş yapan öğrenci {code, sid, name, animal, cls} ya da null
    Kayit.anahtar(k)         -> öğrenciye özel localStorage anahtarı
    Kayit.yukle(app)         -> Promise: o uygulamanın kayıtlı verisi {lv:{id:{s,t,h,ok,e}}, time, extra}
    Kayit.deneme(app, id)    -> bir deneme (çalıştırma) sayar
    Kayit.ipucu(app, id)     -> bir ipucu sayar
    Kayit.bitti(app, id, {yildiz, hata})
    Kayit.ekstra(app, nesne) -> uygulamaya özel veri (ör. robot tasarımı)
    Kayit.takip(app)         -> çalışma süresini sayar ve öğrenci rozetini gösterir
*/
(function () {
  const A0 = window.FIREBASE_AYAR;
  const AYAR = A0 && A0.apiKey && A0.projectId ? A0 : null;
  const CDN = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const KOK = new URL('../', document.currentScript ? document.currentScript.src : location.href).href;
  const YK = 'sinif-veri-v1', SK = 'sinif-ogrenci';
  const KOD_HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
  const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

  /* ---------- Firebase ---------- */
  let fbP = null;
  function fb() {
    if (!AYAR) return Promise.resolve(null);
    if (!fbP) fbP = (async () => {
      const [a, au, fs] = await Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
      const app = a.initializeApp(AYAR);
      return { app, auth: au.getAuth(app), db: fs.getFirestore(app), A: au, F: fs };
    })();
    return fbP;
  }
  const authHazir = f => new Promise(r => { const u = f.A.onAuthStateChanged(f.auth, x => { u(); r(x); }); });
  async function anonim() {
    const f = await fb(); if (!f) return null;
    const u = await authHazir(f);
    if (!u) await f.A.signInAnonymously(f.auth);
    return f;
  }

  /* ---------- yerel mod ---------- */
  const L = {
    al() { try { return JSON.parse(localStorage.getItem(YK)) || { classes: {}, progress: {} }; } catch (e) { return { classes: {}, progress: {} }; } },
    yaz(d) { try { localStorage.setItem(YK, JSON.stringify(d)); } catch (e) {} }
  };
  function yolaYaz(o, p, fn) {
    const k = p.split('.'); let c = o;
    for (let i = 0; i < k.length - 1; i++) { if (typeof c[k[i]] !== 'object' || c[k[i]] === null) c[k[i]] = {}; c = c[k[i]]; }
    const son = k[k.length - 1]; c[son] = fn(c[son]);
  }
  const uygula = (o, ops) => { ops.forEach(op => yolaYaz(o, op.p, v => op.inc != null ? (Number(v) || 0) + op.inc : op.v)); return o; };
  function birlestir(ops) {
    const m = new Map();
    ops.forEach(op => { const o = m.get(op.p); if (op.inc != null && o && o.inc != null) o.inc += op.inc; else m.set(op.p, { ...op }); });
    return [...m.values()];
  }

  /* ---------- depo ---------- */
  const depo = {
    async sinif(code) {
      code = norm(code); if (!code) return null;
      const f = await anonim();
      if (!f) { const d = L.al(); return d.classes[code] ? { code, ...d.classes[code] } : null; }
      const s = await f.F.getDoc(f.F.doc(f.db, 'classes', code));
      return s.exists() ? { code, ...s.data() } : null;
    },
    async ilerleme(code, sid) {
      const f = await anonim();
      if (!f) { const d = L.al(); return (d.progress[code] || {})[sid] || null; }
      const s = await f.F.getDoc(f.F.doc(f.db, 'classes', code, 'progress', sid));
      return s.exists() ? s.data() : null;
    },
    async hazirla(code, sid, veri) {
      const f = await anonim();
      if (!f) { const d = L.al(); d.progress[code] = d.progress[code] || {}; d.progress[code][sid] = { ...(d.progress[code][sid] || {}), ...veri, last: Date.now() }; L.yaz(d); return; }
      await f.F.setDoc(f.F.doc(f.db, 'classes', code, 'progress', sid), { ...veri, last: f.F.serverTimestamp() }, { merge: true });
    },
    async yama(code, sid, ops) {
      const f = await anonim();
      if (!f) { const d = L.al(); d.progress[code] = d.progress[code] || {}; const o = d.progress[code][sid] || {}; uygula(o, ops); o.last = Date.now(); d.progress[code][sid] = o; L.yaz(d); return; }
      const g = { last: f.F.serverTimestamp() };
      ops.forEach(op => { g[op.p] = op.inc != null ? f.F.increment(op.inc) : op.v; });
      await f.F.updateDoc(f.F.doc(f.db, 'classes', code, 'progress', sid), g);
    }
  };

  /* ---------- öğrenci oturumu ---------- */
  let ogr = null; try { ogr = JSON.parse(sessionStorage.getItem(SK)); } catch (e) {}
  let onbellek = null, kuyruk = [], zaman = null, sureApp = null, sureBek = 0;
  const izle = !!(ogr && ogr.preview);
  let rozetOnce = null;
  const hazir = ogr ? depo.ilerleme(ogr.code, ogr.sid).then(d => { onbellek = d || {}; if (window.ROZET_KAZANILAN) rozetOnce = new Set(window.ROZET_KAZANILAN(onbellek)); return onbellek; }).catch(e => { console.warn('Kayıt okunamadı', e); onbellek = {}; return onbellek; }) : Promise.resolve(null);

  function ekle(ops) {
    if (!ogr || izle) return;
    hazir.then(() => {
      const o = typeof ops === 'function' ? ops() : ops; if (!o || !o.length) return;
      uygula(onbellek, o); kuyruk.push(...o); rozetKontrol();
      clearTimeout(zaman); zaman = setTimeout(gonder, 5000);
    });
  }
  async function gonder() {
    clearTimeout(zaman);
    if (sureBek && sureApp && onbellek) { const o = [{ p: `apps.${sureApp}.time`, inc: sureBek }, { p: `apps.${sureApp}.last`, v: Date.now() }]; uygula(onbellek, o); kuyruk.push(...o); sureBek = 0; }
    if (!kuyruk.length || !ogr || izle) return;
    const ops = birlestir(kuyruk); kuyruk = [];
    try { await depo.yama(ogr.code, ogr.sid, ops); }
    catch (e) { console.warn('Kayıt gönderilemedi, tekrar denenecek', e); kuyruk = ops.concat(kuyruk); zaman = setTimeout(gonder, 8000); }
  }
  addEventListener('pagehide', gonder);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(); });
  const lv = (app, id, alan) => `apps.${app}.lv.${String(id).replace(/[.\s]/g, '_')}.${alan}`;

  /* ---------- rozet kutlaması ---------- */
  const gorulenK = () => `rozet-gorulen@${ogr.code}.${ogr.sid}`;
  function gorulenler() { try { return JSON.parse(localStorage.getItem(gorulenK())) || []; } catch (e) { return []; } }
  function goruldu(id) { if (!ogr || izle) return; const g = gorulenler(); if (!g.includes(id)) { g.push(id); try { localStorage.setItem(gorulenK(), JSON.stringify(g)); } catch (e) {} } }
  function rozetKontrol() {
    if (!window.ROZET_KAZANILAN || !rozetOnce) return;
    const yeni = window.ROZET_KAZANILAN(onbellek).filter(x => !rozetOnce.has(x));
    yeni.forEach((id, i) => { rozetOnce.add(id); setTimeout(() => rozetGoster(id), 1600 + i * 3800); });
  }
  function rozetGoster(id) {
    const r = (window.ROZETLER || []).find(x => x.id === id); if (!r) return;
    goruldu(id);
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:9600;display:grid;place-items:center;background:rgba(15,23,42,.45);cursor:pointer';
    o.innerHTML = `<div style="background:#fff;border-radius:32px;padding:26px 34px 22px;text-align:center;box-shadow:0 12px 0 rgba(0,0,0,.2);font:700 26px/1.2 Lexend,system-ui,sans-serif;color:#1f2937"><div style="width:170px;margin:0 auto 6px">${window.ROZET_SVG(r)}</div>${r.ad}</div>`;
    document.body.appendChild(o);
    const k = o.firstElementChild;
    k.animate([{ transform: 'scale(.3) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(4deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0)' }], { duration: 650, easing: 'ease-out' });
    k.firstElementChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 900, delay: 650, iterations: 2 });
    try { const a = new AudioContext(); [523, 659, 784, 1047, 1319].forEach((f, i) => { const os = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .1; os.type = 'triangle'; os.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); os.connect(g).connect(a.destination); os.start(t); os.stop(t + .3); }); } catch (e) {}
    const kapat = () => { o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).onfinish = () => o.remove(); };
    o.onclick = kapat; setTimeout(kapat, 3400);
  }

  /* ---------- ders modu ---------- */
  let sinifP = null;
  const sinifAl = force => { if (!ogr) return Promise.resolve(null); if (!sinifP || force) sinifP = depo.sinif(ogr.code).catch(() => null); return sinifP; };
  function dersHesapla(c, app) {
    const d = c && c.ders; if (!d || !d.aktif) return { acik: true, max: null };
    const a = (d.apps || {})[app] || {};
    return { acik: a.acik !== false, max: a.max ? Math.max(1, parseInt(a.max, 10) || 0) || null : null };
  }
  function kapaliEkran(goster) {
    let o = document.getElementById('dersKapali');
    if (!goster) { o && o.remove(); return; }
    if (o) return;
    o = document.createElement('div'); o.id = 'dersKapali';
    o.style.cssText = 'position:fixed;inset:0;z-index:9700;display:grid;place-items:center;background:rgba(15,23,42,.82)';
    o.innerHTML = `<div style="text-align:center"><svg viewBox="0 0 24 24" width="150" height="150"><rect x="4" y="10" width="16" height="12" rx="3" fill="#facc15"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#facc15" stroke-width="2.6" fill="none"/><circle cx="12" cy="15.5" r="1.8" fill="#713f12"/></svg><a href="${KOK}index.html#menu" aria-label="Uygulamalara dön" style="display:inline-grid;place-items:center;width:120px;height:120px;border-radius:50%;background:#22c55e;margin-top:24px;box-shadow:0 8px 0 rgba(0,0,0,.3)"><svg viewBox="0 0 24 24" width="60" height="60"><path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z" fill="#fff"/></svg></a></div>`;
    document.body.appendChild(o);
  }

  function rozet() {
    if (!ogr || document.getElementById('kayitRozet')) return;
    const r = document.createElement('a');
    r.id = 'kayitRozet'; r.href = KOK + 'index.html#menu'; r.title = 'Uygulamalara dön';
    r.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9000;display:flex;align-items:center;gap:8px;padding:6px 14px 6px 6px;border-radius:40px;background:#fff;color:#1f2937;font:600 18px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 0 rgba(0,0,0,.25),0 0 0 3px rgba(0,0,0,.08)';
    const ik = document.createElement('span'); ik.textContent = ogr.animal || '🙂'; ik.style.cssText = 'font-size:30px;width:42px;height:42px;display:grid;place-items:center;background:#fef3c7;border-radius:50%';
    const ad = document.createElement('span'); ad.textContent = ogr.name;
    const ev = document.createElement('span'); ev.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z" fill="#2563eb"/></svg>';
    r.append(ik, ad, ev);
    if (izle) { const z = document.createElement('span'); z.textContent = 'Önizleme · kaydedilmez'; z.style.cssText = 'font-size:13px;background:#fde68a;color:#713f12;padding:4px 8px;border-radius:12px'; r.insertBefore(z, ev); r.style.boxShadow = '0 4px 0 rgba(0,0,0,.25),0 0 0 3px #f59e0b'; }
    document.body.appendChild(r);
  }

  window.Kayit = {
    mod: AYAR ? 'bulut' : 'yerel',
    kok: KOK,
    ogrenci: ogr,
    hazir,
    onizleme: izle,
    anahtar: k => ogr ? `${k}@${izle ? 'onizle.' : ''}${ogr.code}.${ogr.sid}` : k,
    yukle: app => hazir.then(d => (d && d.apps && d.apps[app]) || {}),
    deneme: (app, id) => ekle([{ p: lv(app, id, 't'), inc: 1 }]),
    ipucu: (app, id) => ekle([{ p: lv(app, id, 'h'), inc: 1 }]),
    bitti: (app, id, { yildiz = 0, hata = 0 } = {}) => ekle(() => {
      const k = String(id).replace(/[.\s]/g, '_');
      const eski = (((onbellek.apps || {})[app] || {}).lv || {})[k] || {};
      const ops = [{ p: lv(app, id, 'ok'), inc: 1 }, { p: `apps.${app}.last`, v: Date.now() }];
      if (yildiz > (eski.s || 0)) ops.push({ p: lv(app, id, 's'), v: yildiz });
      if (hata) ops.push({ p: lv(app, id, 'e'), inc: hata });
      return ops;
    }),
    ekstra: (app, nesne) => ekle([{ p: `apps.${app}.extra`, v: JSON.parse(JSON.stringify(nesne)) }]),
    takip(app) {
      if (!ogr) return;
      const go = () => rozet();
      document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
      let son = Date.now();
      ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(t => addEventListener(t, () => { son = Date.now(); }, { passive: true, capture: true }));
      sureApp = app;
      /* süre yerelde biriktirilir, 2 dakikada bir (ve sayfa kapanırken) tek yazmayla gönderilir: Firebase ücretsiz kotası için */
      setInterval(() => { if (!document.hidden && Date.now() - son < 90000) sureBek += 15; }, 15000);
      setInterval(gonder, 120000);
    },
    gonder,
    rozetGorulenler: () => ogr ? gorulenler() : [],
    rozetGoruldu: goruldu,
    rozetGoster,
    sinifAl,
    dersHesapla,
    ders: app => sinifAl().then(c => dersHesapla(c, app)),
    /* ders modu değişikliklerini izler: kapalıysa kilit ekranı gösterir, seviye sınırını cb ile bildirir */
    dersIzle(app, cb) {
      if (!ogr) { cb && cb({ acik: true, max: null }); return; }
      let son = '';
      const bak = async f => { const d = dersHesapla(await sinifAl(f), app), s = JSON.stringify(d); if (s !== son) { son = s; const go = () => kapaliEkran(!d.acik); document.body ? go() : document.addEventListener('DOMContentLoaded', go); cb && cb(d); } };
      bak(false); setInterval(() => { if (!document.hidden) bak(true); }, 30000);
    },

    /* portal */
    sinifBul: depo.sinif,
    async giris(sinif, st) {
      const o = { code: sinif.code, sid: st.id, name: st.name, animal: st.animal, cls: sinif.name };
      await depo.hazirla(o.code, o.sid, { name: st.name, animal: st.animal });
      sessionStorage.setItem(SK, JSON.stringify(o));
      return o;
    },
    /* öğretmen önizlemesi: öğrencinin kayıtlarını okur, hiçbir şey yazmaz */
    onizle(sinif, st) { sessionStorage.setItem(SK, JSON.stringify({ code: sinif.code, sid: st.id, name: st.name, animal: st.animal, cls: sinif.name, preview: true })); },
    async cikis() { await gonder(); sessionStorage.removeItem(SK); if (izle) Object.keys(localStorage).filter(k => k.includes('@onizle.')).forEach(k => localStorage.removeItem(k)); },
    ozet: async () => ogr ? (await hazir) : null,

    /* öğretmen */
    ogretmen: {
      async kim() {
        const f = await fb(); if (!f) return { uid: 'yerel', email: 'Yerel mod' };
        const u = await authHazir(f);
        return u && !u.isAnonymous ? u : null;
      },
      async giris(e, s) { const f = await fb(); return (await f.A.signInWithEmailAndPassword(f.auth, e, s)).user; },
      async kayitOl(e, s) { const f = await fb(); return (await f.A.createUserWithEmailAndPassword(f.auth, e, s)).user; },
      async sifreUnuttum(e) { const f = await fb(); await f.A.sendPasswordResetEmail(f.auth, e); },
      async cikis() { const f = await fb(); if (f) await f.A.signOut(f.auth); },
      yeniKod() { let k = ''; const r = crypto.getRandomValues(new Uint32Array(6)); r.forEach(x => k += KOD_HARF[x % KOD_HARF.length]); return k; },
      async siniflar(uid) {
        const f = await fb();
        if (!f) { const d = L.al(); return Object.entries(d.classes).map(([code, v]) => ({ code, ...v })); }
        const q = f.F.query(f.F.collection(f.db, 'classes'), f.F.where('teacher', '==', uid));
        return (await f.F.getDocs(q)).docs.map(x => ({ code: x.id, ...x.data() }));
      },
      async sinifKaydet(code, veri, uid) {
        const f = await fb(); const v = { name: veri.name, students: veri.students, teacher: uid, ders: veri.ders || null };
        if (!f) { const d = L.al(); d.classes[code] = v; L.yaz(d); return; }
        await f.F.setDoc(f.F.doc(f.db, 'classes', code), v);
      },
      async ilerlemeler(code) {
        const f = await fb();
        if (!f) return L.al().progress[code] || {};
        const out = {}; (await f.F.getDocs(f.F.collection(f.db, 'classes', code, 'progress'))).forEach(x => out[x.id] = x.data());
        return out;
      },
      async ilerlemeSil(code, sid) {
        const f = await fb();
        if (!f) { const d = L.al(); if (d.progress[code]) delete d.progress[code][sid]; L.yaz(d); return; }
        await f.F.deleteDoc(f.F.doc(f.db, 'classes', code, 'progress', sid));
      },
      async sinifSil(code) {
        const f = await fb();
        if (!f) { const d = L.al(); delete d.classes[code]; delete d.progress[code]; L.yaz(d); return; }
        const p = await f.F.getDocs(f.F.collection(f.db, 'classes', code, 'progress'));
        await Promise.all(p.docs.map(x => f.F.deleteDoc(x.ref)));
        await f.F.deleteDoc(f.F.doc(f.db, 'classes', code));
      }
    }
  };
})();
