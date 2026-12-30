/* Rozetler — öğrencinin kayıtlarından kendiliğinden hesaplanır, ayrıca yazma gerektirmez. */
(function () {
  const lv = (d, app) => (d && d.apps && d.apps[app] && d.apps[app].lv) || {};
  const bitti = (d, app, id) => { const l = lv(d, app)[id]; return !!(l && l.s); };
  const aralik = (d, app, a, b) => { for (let i = a; i <= b; i++) if (!bitti(d, app, String(i))) return false; return true; };
  const say = (d, app) => Object.values(lv(d, app)).filter(l => l && l.s).length;
  const yildiz = d => ['fare', 'kod', 'robot', 'dino'].reduce((t, a) => t + Object.values(lv(d, a)).reduce((u, l) => u + ((l && l.s) || 0), 0), 0);
  const uc = d => ['fare', 'kod', 'robot', 'dino'].reduce((t, a) => t + Object.values(lv(d, a)).filter(l => l && l.s === 3).length, 0);
  const sure = d => ['fare', 'kod', 'robot', 'dino'].reduce((t, a) => t + ((d && d.apps && d.apps[a] && d.apps[a].time) || 0), 0);
  const robot = d => (d && d.apps && d.apps.robot && d.apps.robot.extra && d.apps.robot.extra.robot) || null;
  const robotTam = d => { const r = robot(d); return !!(r && r.p && ['ant', 'head', 'body', 'armL', 'armR', 'legs'].every(k => r.p[k])); };
  const FARE = ['tanis', 'move', 'path', 'pop', 'mole', 'lr', 'dbl', 'dive', 'feed', 'shadow', 'puzzle', 'rmenu', 'chest'];

  window.ROZETLER = [
    { id: 'ilk', ad: 'İlk Adım', ikon: '👣', renk: '#60a5fa', ipucu: 'Herhangi bir seviyeyi bitir', k: d => say(d, 'fare') + say(d, 'kod') + say(d, 'robot') + say(d, 'dino') > 0 },
    { id: 'fare5', ad: 'Fare Kaşifi', ikon: '🖱️', renk: '#fb923c', ipucu: "Fare Macerası'nda 5 durak bitir", k: d => say(d, 'fare') >= 5 },
    { id: 'fareTam', ad: 'Fare Ustası', ikon: '🗝️', renk: '#f97316', ipucu: "Fare Macerası'nın bütün duraklarını bitir", k: d => FARE.every(id => bitti(d, 'fare', id)) },
    { id: 'kodTikla', ad: 'Tıklama Ustası', ikon: '👆', renk: '#ff8a3d', ipucu: "Kod Macerası'nda Tıkla bölümünü bitir", k: d => aralik(d, 'kod', 0, 5) },
    { id: 'kodSurukle', ad: 'Sürükleme Ustası', ikon: '➡️', renk: '#8b5cf6', ipucu: "Kod Macerası'nda Sürükle bölümünü bitir", k: d => aralik(d, 'kod', 6, 12) },
    { id: 'kodEngel', ad: 'Engel Aşan', ikon: '🪨', renk: '#64748b', ipucu: "Kod Macerası'nda Engeller bölümünü bitir", k: d => aralik(d, 'kod', 13, 20) },
    { id: 'kodTopla', ad: 'Toplayıcı', ikon: '🍓', renk: '#ef4444', ipucu: "Kod Macerası'nda Topla bölümünü bitir", k: d => aralik(d, 'kod', 21, 27) },
    { id: 'robotYap', ad: 'Robot Mühendisi', ikon: '🤖', renk: '#0e7490', ipucu: "Robot Atölyesi'nde robotunu tamamla", k: robotTam },
    { id: 'robotSus', ad: 'Süslü Robot', ikon: '🎨', renk: '#ec4899', ipucu: 'Robotuna isim ve en az 2 çıkartma ekle', k: d => { const r = robot(d); return !!(r && r.name && Array.isArray(r.st) && r.st.length >= 2); } },
    { id: 'robotGit', ad: 'Şarj Ustası', ikon: '🔋', renk: '#16a34a', ipucu: "Robot Atölyesi'nde Git bölümünü bitir", k: d => aralik(d, 'robot', 0, 13) },
    { id: 'robotTasi', ad: 'Taşıma Ustası', ikon: '📦', renk: '#a16207', ipucu: "Robot Atölyesi'nde Taşı bölümünü bitir", k: d => aralik(d, 'robot', 14, 27) },
    { id: 'dino5', ad: 'Dino Bakıcısı', ikon: '🦕', renk: '#1d6a42', ipucu: "Dino Taşıma'da 5 bölüm bitir", k: d => say(d, 'dino') >= 5 },
    { id: 'dinoTam', ad: 'Dino Kurtarıcı', ikon: '🌋', renk: '#ea580c', ipucu: "Dino Taşıma'nın bütün bölümlerini bitir", k: d => aralik(d, 'dino', 0, 9) },
    { id: 'yildiz10', ad: 'Yıldız Toplayıcı', ikon: '⭐', renk: '#eab308', ipucu: '10 yıldız topla', k: d => yildiz(d) >= 10 },
    { id: 'yildiz50', ad: 'Yıldız Avcısı', ikon: '🌟', renk: '#ca8a04', ipucu: '50 yıldız topla', k: d => yildiz(d) >= 50 },
    { id: 'yildiz100', ad: 'Süper Yıldız', ikon: '💫', renk: '#7c3aed', ipucu: '100 yıldız topla', k: d => yildiz(d) >= 100 },
    { id: 'tam10', ad: 'Mükemmel', ikon: '🏆', renk: '#f59e0b', ipucu: '10 seviyeyi 3 yıldızla bitir', k: d => uc(d) >= 10 },
    { id: 'sure', ad: 'Çalışkan', ikon: '⏱️', renk: '#0ea5e9', ipucu: 'Toplam 60 dakika çalış', k: d => sure(d) >= 3600 }
  ];
  window.ROZET_KAZANILAN = d => window.ROZETLER.filter(r => { try { return r.k(d || {}); } catch (e) { return false; } }).map(r => r.id);
  /* madalya çizimi */
  window.ROZET_SVG = (r, acik = true) => `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M20 2h10l6 20-10 4zM44 2H34l-6 20 10 4z" fill="${acik ? '#ef4444' : '#cbd5e1'}"/><path d="M26 2h4l6 20-4 2zM38 2h-4l-6 20 4 2z" fill="${acik ? '#2563eb' : '#e2e8f0'}"/><circle cx="32" cy="44" r="25" fill="${acik ? r.renk : '#e2e8f0'}" stroke="${acik ? 'rgba(0,0,0,.25)' : '#cbd5e1'}" stroke-width="3"/><circle cx="32" cy="44" r="19" fill="${acik ? 'rgba(255,255,255,.9)' : '#f1f5f9'}"/><text x="32" y="52" font-size="22" text-anchor="middle" ${acik ? '' : 'style="opacity:.3;filter:grayscale(1)"'}>${r.ikon}</text></svg>`;
})();
