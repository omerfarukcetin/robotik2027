/* Robot çizimi — Robot Atölyesi'ndeki kodun aynısı (öğretmen panelindeki galeri için). */
(function(){
const $=id=>document.getElementById(id);
const K='stroke="rgba(0,0,0,.3)" stroke-width="3"';
/* robot parçaları (200x240 alanında) */
const REG={ant:[70,0,60,32],head:[48,26,104,74],body:[54,92,92,90],armL:[14,104,46,84],armR:[140,104,46,84],legs:[48,180,104,60]};
const SLOT_TYPE={ant:'ant',head:'head',body:'body',armL:'arm',armR:'arm',legs:'legs'};
const FACE=(cy,w,m=true)=>`<circle class="eye" cx="${100-w}" cy="${cy}" r="7"/><circle class="eye" cx="${100+w}" cy="${cy}" r="7"/><g class="hp" stroke="#5eead4" stroke-width="4" fill="none" stroke-linecap="round"><path d="M${93-w} ${cy+2}q7-9 14 0M${93+w} ${cy+2}q7-9 14 0"/></g>${m?`<path d="M90 ${cy+14}q10 7 20 0" stroke="#5eead4" stroke-width="4" fill="none" stroke-linecap="round"/>`:''}`;
const P={
 ant:{
  top:c=>`<line x1="100" y1="32" x2="100" y2="12" stroke="#94a3b8" stroke-width="6"/><circle cx="100" cy="10" r="9" fill="${c}" ${K}/>`,
  yildiz:c=>`<line x1="100" y1="32" x2="100" y2="16" stroke="#94a3b8" stroke-width="6"/><path d="M100 0l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="${c}" ${K}/>`,
  cift:c=>`<path d="M88 32 78 10M112 32l10-22" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/><circle cx="78" cy="9" r="7" fill="${c}" ${K}/><circle cx="122" cy="9" r="7" fill="${c}" ${K}/>`},
 head:{
  kare:c=>`<rect x="52" y="30" width="96" height="66" rx="16" fill="${c}" ${K}/><rect x="64" y="42" width="72" height="44" rx="11" fill="#1e293b"/>${FACE(58,15)}`,
  yuvarlak:c=>`<circle cx="100" cy="62" r="36" fill="${c}" ${K}/><ellipse cx="100" cy="62" rx="27" ry="21" fill="#1e293b"/>${FACE(56,11)}`,
  kubbe:c=>`<path d="M54 96V66a46 40 0 0 1 92 0v30z" fill="${c}" ${K}/><rect x="66" y="54" width="68" height="34" rx="10" fill="#1e293b"/><circle cx="62" cy="76" r="6" fill="#facc15"/><circle cx="138" cy="76" r="6" fill="#facc15"/>${FACE(66,15,false)}`},
 body:{
  kutu:c=>`<rect x="90" y="92" width="20" height="12" fill="#94a3b8"/><rect x="56" y="100" width="88" height="80" rx="14" fill="${c}" ${K}/><rect x="72" y="114" width="56" height="28" rx="7" fill="#1e293b"/><circle class="lt1" cx="86" cy="128" r="6" fill="#64748b"/><circle class="lt2" cx="100" cy="128" r="6" fill="#64748b"/><circle class="lt3" cx="114" cy="128" r="6" fill="#64748b"/><g fill="rgba(0,0,0,.25)"><circle cx="66" cy="110" r="3"/><circle cx="134" cy="110" r="3"/><circle cx="66" cy="170" r="3"/><circle cx="134" cy="170" r="3"/></g>`,
  yuvarlak:c=>`<rect x="90" y="92" width="20" height="12" fill="#94a3b8"/><rect x="56" y="100" width="88" height="80" rx="40" fill="${c}" ${K}/><circle cx="100" cy="140" r="18" fill="#fff"/><circle class="lt1" cx="100" cy="140" r="10" fill="#64748b"/>`},
 arm:{
  el:c=>`<circle cx="56" cy="114" r="9" fill="#94a3b8"/><rect x="34" y="108" width="18" height="58" rx="9" fill="${c}" ${K} transform="rotate(12 52 112)"/><circle cx="36" cy="172" r="13" fill="#e2e8f0" ${K}/>`,
  pense:c=>`<circle cx="56" cy="114" r="9" fill="#94a3b8"/><rect x="34" y="108" width="18" height="56" rx="9" fill="${c}" ${K} transform="rotate(12 52 112)"/><circle cx="37" cy="166" r="8" fill="#64748b"/><path d="M33 170q-12 8-4 18M41 170q12 8 4 18" stroke="#64748b" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 legs:{
  bacak:c=>`<rect x="70" y="178" width="20" height="44" rx="9" fill="#94a3b8"/><rect x="110" y="178" width="20" height="44" rx="9" fill="#94a3b8"/><ellipse cx="78" cy="228" rx="20" ry="10" fill="${c}" ${K}/><ellipse cx="122" cy="228" rx="20" ry="10" fill="${c}" ${K}/>`,
  teker:c=>`<rect x="68" y="178" width="64" height="16" rx="6" fill="#94a3b8"/><circle cx="76" cy="214" r="22" fill="#334155"/><circle cx="124" cy="214" r="22" fill="#334155"/><circle cx="76" cy="214" r="10" fill="${c}"/><circle cx="124" cy="214" r="10" fill="${c}"/>`,
  palet:c=>`<rect x="88" y="178" width="24" height="14" fill="#94a3b8"/><rect x="52" y="188" width="96" height="46" rx="23" fill="#334155"/><g fill="${c}"><circle cx="76" cy="211" r="12"/><circle cx="100" cy="211" r="12"/><circle cx="124" cy="211" r="12"/></g>`}
};
/* desenler */
const PAT={
 puantiye:(id,c)=>`<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${c}"/><circle cx="4" cy="4" r="3" fill="rgba(255,255,255,.65)"/><circle cx="12" cy="12" r="3" fill="rgba(255,255,255,.65)"/></pattern>`,
 cizgi:(id,c)=>`<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${c}"/><rect width="6" height="14" fill="rgba(255,255,255,.5)"/></pattern>`,
 kareli:(id,c)=>`<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${c}"/><rect width="8" height="8" fill="rgba(255,255,255,.45)"/><rect x="8" y="8" width="8" height="8" fill="rgba(255,255,255,.45)"/></pattern>`,
 zigzag:(id,c)=>`<pattern id="${id}" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="${c}"/><path d="M0 10 5 3l5 7 5-7 5 7" stroke="rgba(255,255,255,.65)" stroke-width="3" fill="none"/></pattern>`
};
function patFill(d,c){if(!d||d==='duz'||!PAT[d])return c;const id='pt-'+d+'-'+c.replace('#','');if(!document.getElementById(id))$('pdefs').insertAdjacentHTML('beforeend',PAT[d](id,c));return `url(#${id})`}
/* çıkartmalar (0,0 merkezli) */
const STK={
 yildiz:`<path d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#facc15" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/>`,
 kalp:`<path d="M0 12C-14 2-14-10-6-12c3-1 5 1 6 3 1-2 3-4 6-3 8 2 8 14-6 24z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>`,
 simsek:`<path d="M3-15-9 2h7L-4 15 9-3H2z" fill="#fde047" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/>`,
 cicek:`<g fill="#f472b6"><circle cx="0" cy="-8" r="6"/><circle cx="8" cy="-2" r="6"/><circle cx="5" cy="8" r="6"/><circle cx="-5" cy="8" r="6"/><circle cx="-8" cy="-2" r="6"/></g><circle r="5" fill="#facc15"/>`,
 gulen:`<circle r="13" fill="#facc15" stroke="#a16207" stroke-width="2"/><circle cx="-5" cy="-3" r="2" fill="#1f2937"/><circle cx="5" cy="-3" r="2" fill="#1f2937"/><path d="M-6 4q6 6 12 0" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round"/>`,
 ay:`<path d="M4-13A13 13 0 1 0 12 7 10 10 0 1 1 4-13z" fill="#fde68a" stroke="#a16207" stroke-width="2"/>`,
 elmas:`<path d="M-12-5-6-12H6l6 7L0 13z" fill="#67e8f9" stroke="#0e7490" stroke-width="2" stroke-linejoin="round"/><path d="M-12-5h24M-6-12 0 13 6-12" stroke="#0e7490" stroke-width="1.5" fill="none"/>`,
 tik:`<circle r="13" fill="#22c55e" stroke="#14532d" stroke-width="2"/><path d="M-6 0l4 4 8-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
};
const MIR=s=>`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const OUT={ant:P.ant.top,head:P.head.kare,body:P.body.kutu,armL:P.arm.el,armR:P.arm.el,legs:P.legs.bacak};
const ORDER=['legs','armL','armR','body','head','ant'];
function partSVG(slot,type,f){const s=P[SLOT_TYPE[slot]][type](f);return slot==='armR'?MIR(s):s}
function robotSVG(r,cls='',outline=false){
 const parts=ORDER.map(s=>{
  if(r.p[s])return `<g data-part="${s}">${partSVG(s,r.p[s],patFill(r.d?.[s],r.c[s]||'#94a3b8'))}</g>`;
  if(!outline)return '';
  const o=OUT[s]('none').replace(/fill="(?!none)[^"]*"/g,'fill="none"').replace(/class="[^"]*"/g,'').replace(/stroke="[^"]*"/g,'').replace(/stroke-width="[^"]*"/g,'').replace(/<(rect|circle|ellipse|path|line)/g,'<$1 stroke="#5f7178" stroke-width="3" stroke-dasharray="7 6"');
  return `<g opacity=".7" style="pointer-events:none">${s==='armR'?MIR(o):o}</g>`;
 }).join('');
 const st=(r.st||[]).map((t,i)=>STK[t.k]?`<g data-st="${i}" transform="translate(${t.x} ${t.y})">${STK[t.k]}</g>`:'').join('');
 return `<svg viewBox="0 0 200 240" class="rbot ${cls}">${parts}${st}</svg>`;
}
window.RobotCizim={robotSVG,STK,P,PAT};
})();
