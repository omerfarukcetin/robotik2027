/* Paneldeki uygulamalar ve seviyeleri. Portal ve öğretmen paneli bu listeyi kullanır. */
(function(){
  const seri = (bolumler) => {
    const out = []; let i = 0;
    bolumler.forEach(([grp, n]) => { for (let k = 0; k < n; k++, i++) out.push({ id: String(i), ad: String(i + 1), grp }); });
    return out;
  };
  window.UYGULAMALAR = [
    {
      key: 'fare', ad: 'Fare Macerası', yol: 'uygulamalar/fare-macerasi/index.html', renk: '#ff8a3d', ikon: '🖱️',
      seviyeler: [
        ['tanis', '🖱️', 'Farenle Tanış'], ['move', '🧀', 'Fareyi Gezdir'], ['path', '🏠', 'Yolu Takip Et'],
        ['pop', '🎈', 'Balon Patlat'], ['mole', '🐹', 'Çabuk Yakala'], ['lr', '🟧', 'Renge Göre Tıkla'],
        ['dbl', '🥚', 'Çift Tık'], ['dive', '🐠', 'Tekerlek'], ['feed', '🥕', 'Hayvanları Besle'],
        ['shadow', '🦒', 'Gölge Eşleştir'], ['puzzle', '🧩', 'Yapboz'], ['rmenu', '🎨', 'Sağ Tık Boyama'],
        ['chest', '🗝️', 'Hazine Sandığı']
      ].map(([id, ikon, ad]) => ({ id, ad, ikon, grp: 'Duraklar' }))
    },
    {
      key: 'kod', ad: 'Kod Macerası', yol: 'uygulamalar/kod-macerasi/index.html', renk: '#22c55e', ikon: '🧀',
      seviyeler: seri([['Tıkla', 6], ['Sürükle', 7], ['Engeller', 8], ['Topla', 7]])
    },
    {
      key: 'robot', ad: 'Robot Atölyesi', yol: 'uygulamalar/robot-atolyesi/index.html', renk: '#0e5a5f', ikon: '🤖',
      seviyeler: seri([['Git', 14], ['Taşı', 14]])
    },
    {
      key: 'dino', ad: 'Dino Taşıma', yol: 'uygulamalar/dino-tasima/index.html', renk: '#1d6a42', ikon: '🦕',
      seviyeler: ['İlk taşıma', 'Yukarıdaki yuva', 'Renkli yuvalar', 'Lav gölü', 'Kaya duvarı', 'Kayan yuva', 'Uçan sürüngenler', 'Dar mağara', 'Renkli kaydırak', 'Büyük macera']
        .map((ad, i) => ({ id: String(i), ad: (i + 1) + '. ' + ad, grp: 'Bölümler' }))
    }
  ];
  /* öğrenci simgeleri: her sınıfta her çocuğa farklı bir hayvan */
  window.HAYVANLAR = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐤','🦉','🐴','🦄','🐝','🐞','🦋','🐢','🐙','🐬','🐳','🦒','🐘','🦔','🐿️','🦓','🦩','🐊','🦀'];
})();
