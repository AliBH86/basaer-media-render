// Design lab (Phase 2, isolated from production): shared helpers for the three candidate identities.
// Nothing here is used unless DESIGN_THEME is set or a design/ script is run directly.
const fs = require('fs');
const path = require('path');

const W = 1080, H = 1920;
const FONT_DIR = path.join(__dirname, 'fonts');                // filled by design/fetch_fonts.sh (OFL, Google Fonts repo)
const REPO_FONTS = path.join(__dirname, '..', 'assets', 'fonts'); // fonts already in the repo

// family -> list of [file, weight, style]. Q is the only face used for Quran text, in every direction.
const FACES = {
  'Q': [[path.join(REPO_FONTS, 'AmiriQuran.woff2'), '400 700', 'normal']],
  'Amiri': [[path.join(FONT_DIR, 'Amiri-Regular.ttf'), '400', 'normal'], [path.join(FONT_DIR, 'Amiri-Bold.ttf'), '700', 'normal']],
  'Ruqaa': [[path.join(FONT_DIR, 'ArefRuqaa-Regular.ttf'), '400', 'normal'], [path.join(REPO_FONTS, 'ArefRuqaa-Bold.ttf'), '700', 'normal']],
  'ReemKufi': [[path.join(FONT_DIR, 'ReemKufi.ttf'), '400 700', 'normal']],
  'NotoKufi': [[path.join(FONT_DIR, 'NotoKufiArabic.ttf'), '100 900', 'normal']],
  'PlexAr': [[path.join(FONT_DIR, 'IBMPlexSansArabic-Regular.ttf'), '400', 'normal'], [path.join(FONT_DIR, 'IBMPlexSansArabic-Medium.ttf'), '500 700', 'normal']],
  'Newsreader': [[path.join(FONT_DIR, 'Newsreader.ttf'), '200 800', 'normal'], [path.join(FONT_DIR, 'Newsreader-Italic.ttf'), '200 800', 'italic']],
  'Cormorant': [[path.join(FONT_DIR, 'CormorantGaramond.ttf'), '300 700', 'normal'], [path.join(FONT_DIR, 'CormorantGaramond-Italic.ttf'), '300 700', 'italic']],
  'Inter': [[path.join(FONT_DIR, 'Inter.ttf'), '100 900', 'normal']],
  'Scheherazade': [[path.join(FONT_DIR, 'ScheherazadeNew-Regular.ttf'), '400', 'normal'], [path.join(FONT_DIR, 'ScheherazadeNew-Bold.ttf'), '700', 'normal']],
};
const b64cache = {};
function fontCss(families) {
  return families.map((fam) => FACES[fam].map(([file, weight, style]) => {
    if (!b64cache[file]) b64cache[file] = fs.readFileSync(file).toString('base64');
    const fmt = file.endsWith('.woff2') ? 'woff2' : 'truetype';
    return `@font-face{font-family:'${fam}';src:url(data:font/${fmt};base64,${b64cache[file]}) format('${fmt}');font-weight:${weight};font-style:${style};}`;
  }).join('\n')).join('\n');
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = (n) => String(n).replace(/[0-9]/g, (d) => AR_DIGITS[d]);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Word spans exactly as verify_text.js reads them: <span ...>word</span>, nothing nested, NBSP inside a word.
function wordSpans(words, hi, styleFor) {
  return words.map((w, i) => `<span style="${styleFor(i === hi, i, hi)}">${String(w).replace(/ /g, ' ')}</span>`).join(' ');
}

// Line balance for the Arabic (Phase 2B refinement): after the fit, if the last line holds a single word (or is very short)
// while another arrangement with the SAME number of lines exists, narrow the block step by step and keep the most even
// arrangement. Font size, words and their order never change; only where the lines break. Same result for every highlight
// state of a screen because widths do not depend on the highlight colour.
const LINES_JS = `function __lines(el){ var sp=el.querySelectorAll('span'), rows=[], fs=parseFloat(getComputedStyle(el).fontSize)||40;
  for(var i=0;i<sp.length;i++){ var r=sp[i].getBoundingClientRect(); if(!r.width) continue; var row=null;
    for(var k=0;k<rows.length;k++){ if(Math.abs(rows[k].y-(r.top+r.bottom)/2)<fs*0.45){row=rows[k];break;} }
    if(!row){ row={y:(r.top+r.bottom)/2,n:0,l:1e9,r:-1e9}; rows.push(row);} row.n++; row.l=Math.min(row.l,r.left); row.r=Math.max(row.r,r.right); }
  rows.sort(function(a,b){return a.y-b.y;}); return rows.map(function(x){return {n:x.n,w:x.r-x.l};}); }`;
function balanceScript(arH) {
  return `
function __balance(){
  var ar=document.getElementById('arabic'); if(!ar) return;
  var L=__lines(ar); if(L.length<2) return;
  var bad=function(L){ var last=L[L.length-1], mx=Math.max.apply(null,L.map(function(x){return x.w;})); return last.n<2 || last.w<0.38*mx; };
  if(!bad(L)) return;
  var full=ar.getBoundingClientRect().width, best=null;
  for(var f=0.97; f>=0.62; f-=0.015){
    ar.style.maxWidth=Math.round(full*f)+'px'; void ar.offsetHeight;
    var M=__lines(ar); if(M.length!==L.length || ar.scrollHeight>${arH}) continue;
    var ws=M.map(function(x){return x.w;}), mean=ws.reduce(function(a,b){return a+b;},0)/ws.length;
    var score=ws.reduce(function(a,b){return a+(b-mean)*(b-mean);},0) + (bad(M)?1e9:0);
    if(!best||score<best.score) best={f:f,score:score};
  }
  if(best && best.score<1e9) ar.style.maxWidth=Math.round(full*best.f)+'px'; else ar.style.maxWidth='';
  void ar.offsetHeight;
}`;
}

// Fit Arabic + translation together (same method as production: binary search, one reflow per step).
function fitScript({ arMax, arMin, arW, arH, enMax, enMin, avail, gap, balance }) {
  return `${balance ? balanceScript(arH) : 'function __balance(){}'}
function __fit(){
  var ar=document.getElementById('arabic'), tr=document.getElementById('translation');
  if(!ar) return;
  var hasTr = tr && tr.textContent.trim() !== '';
  var g = hasTr ? ${gap} : 0;
  var total=function(){ return ar.offsetHeight + g + (hasTr ? tr.offsetHeight : 0); };
  var search=function(el,lo,hi,ok){ var best=lo; while(lo<=hi){ var m=Math.floor((lo+hi)/2); el.style.fontSize=m+'px'; void el.offsetHeight; if(ok()){best=m;lo=m+1;}else{hi=m-1;} } el.style.fontSize=best+'px'; void el.offsetHeight; return best; };
  search(ar, ${arMin}, ${arMax}, function(){ return ar.scrollWidth <= ${arW} && ar.scrollHeight <= ${arH}; });
  if (hasTr) { tr.style.fontSize='${enMax}px'; void tr.offsetHeight;
    if (total() > ${avail}) { search(tr, ${enMin}, ${enMax}, function(){ return total() <= ${avail}; });
      if (total() > ${avail}) search(ar, ${arMin}, parseInt(ar.style.fontSize,10), function(){ return total() <= ${avail}; }); } }
  document.body.setAttribute('data-fit', 'ar=' + ar.style.fontSize + (hasTr ? ' en=' + tr.style.fontSize : '') + ' total=' + total() + '/' + ${avail});
}`;
}

// In-page QA, run after fonts + fit. Writes JSON to body[data-qa]:
//  - fallback: any text whose glyphs do not all come from its own font (width differs between two fallback stacks)
//  - outside: text boxes leaving the canvas, or (safe = rect) leaving the safe area
//  - overflow: boxes whose content is wider/taller than the box
//  - boxes: rects of #arabic / #translation, used by the contrast check
const QA_SCRIPT = `
function __qa(safe){
  var CW=document.body.offsetWidth, CH=document.body.offsetHeight;
  var out={fallback:[],outside:[],overflow:[],boxes:{},fit:document.body.getAttribute('data-fit')||''};
  var probe=document.createElement('span'); probe.style.cssText='position:absolute;left:-9999px;top:0;white-space:pre;font-size:48px;visibility:hidden'; document.body.appendChild(probe);
  var walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var seen=new Set(), n;
  while((n=walker.nextNode())){
    var t=n.nodeValue; if(!t || !t.trim()) continue;
    var el=n.parentElement; if(!el || el.closest('script,style,[data-qa-ignore]')) continue;
    var cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none') continue;
    var fam=cs.fontFamily.split(',')[0].trim();
    var key=fam+'|'+cs.fontWeight+'|'+cs.fontStyle+'|'+t; if(seen.has(key)) continue; seen.add(key);
    probe.style.fontWeight=cs.fontWeight; probe.style.fontStyle=cs.fontStyle; probe.textContent=t.trim();
    probe.style.fontFamily=fam+', monospace'; var a=probe.getBoundingClientRect().width;
    probe.style.fontFamily=fam+', serif'; var b=probe.getBoundingClientRect().width;
    if(Math.abs(a-b)>0.5) out.fallback.push({font:fam, text:t.trim().slice(0,60)});
    var r=document.createRange(); r.selectNodeContents(n); var rc=r.getBoundingClientRect();
    if(rc.width===0) continue;
    if(rc.left<-0.5||rc.top<-0.5||rc.right>CW+0.5||rc.bottom>CH+0.5) out.outside.push({where:'canvas',text:t.trim().slice(0,40),rect:[rc.left,rc.top,rc.right,rc.bottom].map(Math.round)});
    else if(safe && !el.closest('[data-qa-free]') && (rc.left<safe[0]-0.5||rc.top<safe[1]-0.5||rc.right>safe[2]+0.5||rc.bottom>safe[3]+0.5)) out.outside.push({where:'safe',text:t.trim().slice(0,40),rect:[rc.left,rc.top,rc.right,rc.bottom].map(Math.round)});
  }
  probe.remove();
  document.querySelectorAll('[data-qa-box]').forEach(function(el){ if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1) out.overflow.push({box:el.getAttribute('data-qa-box'),scroll:[el.scrollWidth,el.scrollHeight],client:[el.clientWidth,el.clientHeight]}); });
  var arEl=document.getElementById('arabic'); if(arEl && typeof __lines==='function'){ var LL=__lines(arEl); out.arLines=LL.map(function(x){return x.n;}); out.widow=LL.length>1 && LL[LL.length-1].n<2; }
  ['arabic','translation'].forEach(function(id){ var el=document.getElementById(id); if(el&&el.textContent.trim()){ var r=el.getBoundingClientRect(); out.boxes[id]=[r.left,r.top,r.width,r.height].map(Math.round);} });
  document.body.setAttribute('data-qa', JSON.stringify(out));
}`;

// Page shell: fonts, css, body, then fit (optional) + QA once fonts are ready.
function page({ families, css, body, fit, safe, width = W, height = H, bodyClass = '' }) {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
${fontCss(families)}
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:${width}px;height:${height}px;overflow:hidden;}
body{position:relative;background:transparent;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;}
${css}
</style></head>
<body class="${bodyClass}">
${body}
<script>
${fit ? fitScript(fit) : 'function __fit(){}'}
${LINES_JS}
${QA_SCRIPT}
Promise.all(${JSON.stringify(families)}.map(function(f){ return document.fonts.load('400 40px "'+f+'"', 'بصائر Ab1'); })).then(function(){ return document.fonts.ready; }).then(function(){
  __fit(); if(typeof __balance==='function') __balance(); __qa(${JSON.stringify(safe || null)});
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ document.body.setAttribute('data-fonts-ready','1'); }); });
});
</script>
</body></html>`;
}

const REEL_SAFE = [65, 270, 1015, 1250]; // Meta Reels guidance: top 270, bottom 670, sides 65

module.exports = { W, H, fontCss, ar, esc, wordSpans, page, REEL_SAFE };
