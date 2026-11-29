// Herramientas de logos y stickers: fuentes pixel, texto con estilo, efectos, constructor de logos, sticker y ZIP.
// Colores en Uint32 little-endian (0xAABBGGRR), igual que el editor.
(function(){
const mkc=(r,g,b,a=255)=>((a<<24)|(b<<16)|(g<<8)|r)>>>0;
const hex=h=>{ const n=parseInt(h.slice(1),16); return mkc(n>>16&255,n>>8&255,n&255); };
const R=c=>c&255, G=c=>c>>8&255, B=c=>c>>16&255, A=c=>c>>>24;
const mix=(c,d,t)=>mkc(Math.round(R(c)+(R(d)-R(c))*t),Math.round(G(c)+(G(d)-G(c))*t),Math.round(B(c)+(B(d)-B(c))*t),A(c)||255);
const WHITE=mkc(255,255,255), BLACK=mkc(0,0,0);
const lighten=(c,t)=>mix(c,WHITE,t), darken=(c,t)=>mix(c,BLACK,t);
const lum=c=>.299*R(c)+.587*G(c)+.114*B(c);

// ------------------------------------------------------------------ fuentes
// "fila|fila|..." con # = píxel. Prefijo "n:" = fila donde empieza (0 = altura de mayúscula; negativo = acentos).
const CLASICA={
A:".###.|#...#|#...#|#####|#...#|#...#|#...#",B:"####.|#...#|#...#|####.|#...#|#...#|####.",C:".###.|#...#|#....|#....|#....|#...#|.###.",
D:"####.|#...#|#...#|#...#|#...#|#...#|####.",E:"#####|#....|#....|####.|#....|#....|#####",F:"#####|#....|#....|####.|#....|#....|#....",
G:".###.|#...#|#....|#.###|#...#|#...#|.####",H:"#...#|#...#|#...#|#####|#...#|#...#|#...#",I:"###|.#.|.#.|.#.|.#.|.#.|###",
J:"..###|...#.|...#.|...#.|...#.|#..#.|.##..",K:"#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",L:"#....|#....|#....|#....|#....|#....|#####",
M:"#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",N:"#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",O:".###.|#...#|#...#|#...#|#...#|#...#|.###.",
P:"####.|#...#|#...#|####.|#....|#....|#....",Q:".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",R:"####.|#...#|#...#|####.|#.#..|#..#.|#...#",
S:".####|#....|#....|.###.|....#|....#|####.",T:"#####|..#..|..#..|..#..|..#..|..#..|..#..",U:"#...#|#...#|#...#|#...#|#...#|#...#|.###.",
V:"#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",W:"#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",X:"#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
Y:"#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",Z:"#####|....#|...#.|..#..|.#...|#....|#####",
a:"2:.###.|....#|.####|#...#|.####",b:"#....|#....|####.|#...#|#...#|#...#|####.",c:"2:.###.|#....|#....|#...#|.###.",
d:"....#|....#|.####|#...#|#...#|#...#|.####",e:"2:.###.|#...#|#####|#....|.###.",f:"..##|.#..|.#..|###.|.#..|.#..|.#..",
g:"2:.####|#...#|#...#|.####|....#|.###.",h:"#....|#....|#.##.|##..#|#...#|#...#|#...#",i:".#.|...|##.|.#.|.#.|.#.|###",
j:"...#|....|..##|...#|...#|...#|#..#|.##.",k:"#...|#...|#..#|#.#.|##..|#.#.|#..#",l:"##.|.#.|.#.|.#.|.#.|.#.|###",
m:"2:##.#.|#.#.#|#.#.#|#...#|#...#",n:"2:#.##.|##..#|#...#|#...#|#...#",o:"2:.###.|#...#|#...#|#...#|.###.",
p:"2:####.|#...#|#...#|####.|#....|#....",q:"2:.####|#...#|#...#|.####|....#|....#",r:"2:#.##.|##..#|#....|#....|#....",
s:"2:.####|#....|.###.|....#|####.",t:"1:.#..|###.|.#..|.#..|.#.#|..#.",u:"2:#...#|#...#|#...#|#..##|.##.#",
v:"2:#...#|#...#|#...#|.#.#.|..#..",w:"2:#...#|#...#|#.#.#|#.#.#|.#.#.",x:"2:#...#|.#.#.|..#..|.#.#.|#...#",
y:"2:#...#|#...#|#...#|.####|....#|.###.",z:"2:#####|...#.|..#..|.#...|#####",
"0":".###.|#...#|#..##|#.#.#|##..#|#...#|.###.","1":"..#..|.##..|..#..|..#..|..#..|..#..|.###.","2":".###.|#...#|....#|...#.|..#..|.#...|#####",
"3":"####.|....#|....#|.###.|....#|....#|####.","4":"...#.|..##.|.#.#.|#..#.|#####|...#.|...#.","5":"#####|#....|####.|....#|....#|#...#|.###.",
"6":".###.|#....|#....|####.|#...#|#...#|.###.","7":"#####|....#|...#.|..#..|.#...|.#...|.#...","8":".###.|#...#|#...#|.###.|#...#|#...#|.###.",
"9":".###.|#...#|#...#|.####|....#|....#|.###.",
" ":"...|...|...|...|...|...|...",".":"6:#",",":"6:.#|#.","!":"#|#|#|#|#|.|#","¡":"#|.|#|#|#|#|#","?":".###.|#...#|....#|...#.|..#..|.....|..#..",
"¿":"..#..|.....|..#..|.#...|#....|#...#|.###.","-":"3:###",":":"1:#|.|.|.|#","'":"#|#","\"":"#.#|#.#","&":".##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#",
"+":"2:.#.|###|.#.","(":"..#|.#.|#..|#..|#..|.#.|..#",")":"#..|.#.|..#|..#|..#|.#.|#..","/":"....#|...#.|...#.|..#..|.#...|.#...|#....",
"#":".#.#.|#####|.#.#.|.#.#.|#####|.#.#.","*":"1:#.#|.#.|#.#","@":".###.|#...#|#.###|#.#.#|#.##.|#....|.###.","$":"..#..|.####|#.#..|.###.|..#.#|####.|..#..",
"%":"##..#|##..#|...#.|..#..|.#...|#..##|#..##","♥":"1:.#.#.|#####|#####|.###.|..#.."
};
const MINI={
A:".#.|#.#|###|#.#|#.#",B:"##.|#.#|##.|#.#|##.",C:".##|#..|#..|#..|.##",D:"##.|#.#|#.#|#.#|##.",E:"###|#..|##.|#..|###",F:"###|#..|##.|#..|#..",
G:".##|#..|#.#|#.#|.##",H:"#.#|#.#|###|#.#|#.#",I:"###|.#.|.#.|.#.|###",J:"..#|..#|..#|#.#|.#.",K:"#.#|#.#|##.|#.#|#.#",L:"#..|#..|#..|#..|###",
M:"#...#|##.##|#.#.#|#...#|#...#",N:"#..#|##.#|#.##|#..#|#..#",O:".#.|#.#|#.#|#.#|.#.",P:"##.|#.#|##.|#..|#..",Q:".#.|#.#|#.#|##.|.##",
R:"##.|#.#|##.|#.#|#.#",S:".##|#..|.#.|..#|##.",T:"###|.#.|.#.|.#.|.#.",U:"#.#|#.#|#.#|#.#|###",V:"#.#|#.#|#.#|#.#|.#.",
W:"#...#|#...#|#.#.#|##.##|#...#",X:"#.#|#.#|.#.|#.#|#.#",Y:"#.#|#.#|.#.|.#.|.#.",Z:"###|..#|.#.|#..|###",
"0":"###|#.#|#.#|#.#|###","1":".#.|##.|.#.|.#.|###","2":"##.|..#|.#.|#..|###","3":"##.|..#|.#.|..#|##.","4":"#.#|#.#|###|..#|..#",
"5":"###|#..|##.|..#|##.","6":".##|#..|###|#.#|###","7":"###|..#|.#.|.#.|.#.","8":"###|#.#|###|#.#|###","9":"###|#.#|###|..#|##.",
" ":"..|..|..|..|..",".":"4:#",",":"4:.#|#.","!":"#|#|#|.|#","¡":"#|.|#|#|#","?":"##.|..#|.#.|...|.#.","¿":".#.|...|.#.|#..|.##","-":"2:###",":":"1:#|.|#",
"'":"#|#","&":".#.|#.#|.#.|#.#|.##","+":"1:.#.|###|.#.","/":"..#|..#|.#.|#..|#..","#":"#.#|###|#.#|###|#.#","♥":"#.#|###|###|.#.","@":".#.|#.#|###|#..|.##"
};
const ACCENTS={á:["a","acute"],é:["e","acute"],í:["i","acute"],ó:["o","acute"],ú:["u","acute"],Á:["A","acute"],É:["E","acute"],Í:["I","acute"],Ó:["O","acute"],Ú:["U","acute"],
  à:["a","grave"],è:["e","grave"],ò:["o","grave"],À:["A","grave"],È:["E","grave"],ü:["u","diaer"],Ü:["U","diaer"],ñ:["n","tilde"],Ñ:["N","tilde"],ç:["c","cedil"],Ç:["C","cedil"]};

function parse(spec){ let top=0; const m=/^(-?\d+):/.exec(spec); if(m){ top=+m[1]; spec=spec.slice(m[0].length); }
  const rows=spec.split("|"); const w=Math.max(...rows.map(r=>r.length)); const px=[];
  rows.forEach((r,y)=>{ for(let x=0;x<r.length;x++) if(r[x]==="#") px.push([x,y+top]); }); return {w,px}; }
const cache={};
function glyphSet(name){ if(cache[name]) return cache[name]; const src=name==="mini"?MINI:CLASICA, out={};
  for(const k in src) out[k]=parse(src[k]);
  const capTop=0, lowerTop=name==="mini"?0:2;
  for(const [ch,[base,acc]] of Object.entries(ACCENTS)){
    const bk=name==="mini"?base.toUpperCase():base; const g=out[bk]; if(!g) continue; const px=g.px.slice(), w=g.w;
    const up=base===base.toUpperCase(); const y0=(name==="mini"||up)?capTop-2:lowerTop-2; const mid=Math.floor(w/2);
    if(acc==="acute"){ px.push([mid+1,y0],[mid,y0+1]); } else if(acc==="grave"){ px.push([mid-1,y0],[mid,y0+1]); }
    else if(acc==="diaer"){ px.push([mid-1,y0+1],[mid+1,y0+1]); } else if(acc==="tilde"){ px.push([0,y0+1],[1,y0],[2,y0+1],[3,y0]); }
    else if(acc==="cedil"){ const by=name==="mini"?5:7; px.push([mid,by]); }
    out[ch]={w,px}; }
  if(name==="mini"){ for(const k in CLASICA) if(/[a-z]/.test(k)&&!out[k]) out[k]=out[k.toUpperCase()]; for(const k in ACCENTS) if(!out[k]) out[k]=out[ACCENTS[k][0].toUpperCase()]; }
  return cache[name]=out; }

const FONTS={mini:"Mini",clasica:"Clásica",gruesa:"Gruesa",cursiva:"Cursiva"};
// Devuelve una máscara {w,h,m:Uint8Array} con el texto (varias líneas centradas)
function textMask(text,font="clasica",scale=1){
  const set=glyphSet(font==="mini"?"mini":"clasica"), bold=font==="gruesa", ital=font==="cursiva";
  const capH=font==="mini"?5:7, lines=String(text).split("\n"), gap=font==="mini"?1:1;
  const laid=lines.map(line=>{ const pts=[]; let x=0;
    for(const ch of line){ const g=set[ch]||set[ch.toUpperCase()]||set["?"]; for(const [px,py] of g.px){ pts.push([x+px,py]); if(bold) pts.push([x+px+1,py]); } x+=g.w+(bold?1:0)+1; }
    if(ital) for(const p of pts) p[0]+=Math.floor((capH-1-p[1])/3)+1;
    let minY=0,maxY=capH-1,maxX=0; for(const [px,py] of pts){ if(py<minY)minY=py; if(py>maxY)maxY=py; if(px>maxX)maxX=px; }
    return {pts,w:pts.length?maxX+1:0,minY,maxY}; });
  const W=Math.max(1,...laid.map(l=>l.w)); let H=0; const offs=laid.map(l=>{ const o=H-l.minY; H+=l.maxY-l.minY+1+gap+1; return o; }); H-=gap+1;
  const w=W*scale,h=Math.max(1,H)*scale, m=new Uint8Array(w*h);
  laid.forEach((l,i)=>{ const ox=Math.floor((W-l.w)/2); for(const [px,py] of l.pts){ const X=(px+ox)*scale, Y=(py+offs[i])*scale;
    for(let dy=0;dy<scale;dy++) for(let dx=0;dx<scale;dx++) m[(Y+dy)*w+X+dx]=1; } });
  return {w,h,m}; }

// ------------------------------------------------------------------ utilidades de máscara
function dilate(m,w,h,r,round=true){ const o=new Uint8Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(!m[y*w+x]) continue;
    for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ if(round&&dx*dx+dy*dy>r*r+r*.8) continue; const X=x+dx,Y=y+dy; if(X>=0&&Y>=0&&X<w&&Y<h) o[Y*w+X]=1; } }
  return o; }
function pad(px,w,h,p){ const W2=w+2*p,H2=h+2*p,o=new Uint32Array(W2*H2); for(let y=0;y<h;y++) o.set(px.subarray(y*w,y*w+w),(y+p)*W2+p); return {px:o,w:W2,h:H2}; }
function ramp(c){ return [darken(c,.78),darken(c,.5),darken(c,.25),c,lighten(c,.35),lighten(c,.7)]; }

// Capa de texto con estilo. style: {color, fill:"plano"|"degradado", outline:color|null, shadow:bool}
function styledText(text,font,scale,style){
  const t=textMask(text,font,scale); const p=(style.outline?scale:0)+(style.shadow?scale:0)+1;
  const w=t.w+2*p,h=t.h+2*p, m=new Uint8Array(w*h); for(let y=0;y<t.h;y++) for(let x=0;x<t.w;x++) if(t.m[y*t.w+x]) m[(y+p)*w+x+p]=1;
  const out=new Uint32Array(w*h); const r=ramp(style.color);
  let y0=h,y1=0; for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(m[y*w+x]){ if(y<y0)y0=y; if(y>y1)y1=y; }
  const fillAt=y=>{ if(style.fill!=="degradado") return style.color; const t=(y-y0)/Math.max(1,y1-y0); return t<.25?r[5]:t<.5?r[4]:t<.78?r[3]:r[2]; };
  let shape=m;
  if(style.outline){ const o=dilate(m,w,h,scale,false); for(let i=0;i<o.length;i++) if(o[i]) out[i]=style.outline; shape=o; }
  if(style.shadow){ const sc=style.outline?darken(style.outline,.35):darken(style.color,.6), s=scale; const sh=new Uint32Array(w*h);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(shape[y*w+x]){ for(let k=1;k<=s;k++){ const X=x+k,Y=y+k; if(X<w&&Y<h&&!shape[Y*w+X]) sh[Y*w+X]=sc; } }
    for(let i=0;i<sh.length;i++) if(sh[i]&&!out[i]&&!m[i]) out[i]=sh[i]; }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(m[y*w+x]) out[y*w+x]=fillAt(y);
  return trim({px:out,w,h}); }
function trim(L){ let x0=L.w,y0=L.h,x1=-1,y1=-1; for(let y=0;y<L.h;y++) for(let x=0;x<L.w;x++) if(L.px[y*L.w+x]>>>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  if(x1<0) return {px:new Uint32Array(1),w:1,h:1}; const w=x1-x0+1,h=y1-y0+1,o=new Uint32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) o[y*w+x]=L.px[(y+y0)*L.w+x+x0]; return {px:o,w,h}; }

// ------------------------------------------------------------------ efectos (devuelven un fotograma nuevo)
const op=(f,i)=>f[i]>>>24;
const FX={
  contorno(f,W,H,c){ const o=f.slice(); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(op(f,i)) continue;
      if((x>0&&op(f,i-1))||(x<W-1&&op(f,i+1))||(y>0&&op(f,i-W))||(y<H-1&&op(f,i+W))) o[i]=c; } return o; },
  sombra(f,W,H,c){ const o=f.slice(); for(let y=H-1;y>0;y--) for(let x=W-1;x>0;x--){ const i=y*W+x; if(!op(f,i)&&op(f,i-W-1)) o[i]=c; } return o; },
  relieve(f,W,H){ const o=f.slice(); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(!op(f,i)) continue;
      const up=y===0||!op(f,i-W), lf=x===0||!op(f,i-1), dn=y===H-1||!op(f,i+W), rt=x===W-1||!op(f,i+1);
      if(up||lf) o[i]=lighten(f[i],up&&lf?.5:.32); else if(dn||rt) o[i]=darken(f[i],dn&&rt?.42:.28); } return o; },
  brillo(f,W,H){ const o=f.slice(); let x0=W,y0=H,x1=-1,y1=-1; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(op(f,y*W+x)){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    if(x1<0) return o; const span=(x1-x0)+(y1-y0), a=span*.22, wd=Math.max(1,Math.round(span*.07)), b=a+wd+Math.max(1,Math.round(wd*.6));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const i=y*W+x; if(!op(f,i)) continue; const d=(x-x0)+(y-y0);
      if(d>=a&&d<a+wd) o[i]=lighten(f[i],.55); else if(d>=b&&d<b+Math.max(1,wd>>1)) o[i]=lighten(f[i],.4); } return o; },
  degradado(f,W,H){ const o=f.slice(); let y0=H,y1=-1; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(op(f,y*W+x)){ if(y<y0)y0=y; if(y>y1)y1=y; }
    for(let y=y0;y<=y1;y++){ const t=(y-y0)/Math.max(1,y1-y0), band=Math.min(3,Math.floor(t*4));
      for(let x=0;x<W;x++){ const i=y*W+x; if(!op(f,i)) continue; o[i]=band===0?lighten(f[i],.25):band===1?lighten(f[i],.08):band===2?darken(f[i],.08):darken(f[i],.22); } } return o; },
  quitarFondo(f,W,H){ const o=f.slice(), seen=new Uint8Array(W*H), st=[]; const near=(a,b)=>Math.abs(R(a)-R(b))+Math.abs(G(a)-G(b))+Math.abs(B(a)-B(b))<60;
    for(let x=0;x<W;x++){ st.push([x,0,f[x]],[x,H-1,f[(H-1)*W+x]]); } for(let y=0;y<H;y++){ st.push([0,y,f[y*W]],[W-1,y,f[y*W+W-1]]); }
    while(st.length){ const [x,y,ref]=st.pop(); if(x<0||y<0||x>=W||y>=H) continue; const i=y*W+x; if(seen[i]) continue; const c=f[i];
      if(op(f,i)&&(!(ref>>>24)||!near(c,ref))) continue; seen[i]=1; o[i]=0; st.push([x+1,y,ref],[x-1,y,ref],[x,y+1,ref],[x,y-1,ref]); } return o; },
  pocosColores(f,W,H,k=8){ const cols=[]; for(const c of f) if(c>>>24) cols.push(c); if(!cols.length) return f.slice();
    let cent=[]; const uniq=[...new Set(cols)]; if(uniq.length<=k) return f.slice();
    uniq.sort((a,b)=>lum(a)-lum(b)); for(let i=0;i<k;i++) cent.push(uniq[Math.floor((i+.5)*uniq.length/k)]);
    let cc=cent.map(c=>[R(c),G(c),B(c)]); const sample=cols.length>20000?cols.filter((_,i)=>i%Math.ceil(cols.length/20000)===0):cols;
    const nearest=c=>{ let bi=0,bd=1e9; for(let j=0;j<cc.length;j++){ const d=(R(c)-cc[j][0])**2+(G(c)-cc[j][1])**2+(B(c)-cc[j][2])**2; if(d<bd){bd=d;bi=j;} } return bi; };
    for(let it=0;it<10;it++){ const acc=cc.map(()=>[0,0,0,0]); for(const c of sample){ const j=nearest(c); acc[j][0]+=R(c); acc[j][1]+=G(c); acc[j][2]+=B(c); acc[j][3]++; }
      cc=cc.map((v,j)=>acc[j][3]?[acc[j][0]/acc[j][3],acc[j][1]/acc[j][3],acc[j][2]/acc[j][3]]:v); }
    const pal=cc.map(v=>mkc(Math.round(v[0]),Math.round(v[1]),Math.round(v[2]))); const memo=new Map();
    return f.map(c=>{ if(!(c>>>24)) return 0; let r=memo.get(c); if(r===undefined){ r=pal[nearest(c)]; memo.set(c,r); } return r; }); },
  espejo(f,W,H){ const o=new Uint32Array(W*H); for(let y=0;y<H;y++) for(let x=0;x<W;x++) o[y*W+x]=f[y*W+W-1-x]; return o; },
  // borde de pegatina dentro del lienzo (sin cambiar su tamaño)
  sticker(f,W,H,r=1){ const m=new Uint8Array(W*H); for(let i=0;i<m.length;i++) m[i]=op(f,i)?1:0; const d=dilate(m,W,H,r); const o=f.slice();
    for(let i=0;i<o.length;i++) if(d[i]&&!m[i]) o[i]=WHITE; return o; }
};

// ------------------------------------------------------------------ sticker para exportar (añade margen, borde blanco y sombra suave)
function stickerLayer(f,W,H,border){ const p=pad(f,W,H,border+1); return border?{px:FX.sticker(p.px,p.w,p.h,border),w:p.w,h:p.h}:p; }
function cropLayer(L,c){ const w=c.x1-c.x0+1,h=c.y1-c.y0+1,o=new Uint32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) o[y*w+x]=L.px[(y+c.y0)*L.w+x+c.x0]; return {px:o,w,h}; }
function unionCrop(frames,W,H,border){ let x0=1e9,y0=1e9,x1=-1,y1=-1; for(const f of frames){ const L=stickerLayer(f,W,H,border); for(let y=0;y<L.h;y++) for(let x=0;x<L.w;x++) if(L.px[y*L.w+x]>>>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
  return x1<0?null:{x0,y0,x1,y1}; }
function stickerCanvas(f,W,H,border,shadow,size=512,margin=16,crop){
  const base=stickerLayer(f,W,H,border); const L=crop?cropLayer(base,crop):trim(base);
  const c=document.createElement("canvas"); c.width=c.height=size; const x=c.getContext("2d");
  const room=size-2*margin-(shadow?Math.round(size/40):0), sc=room/Math.max(L.w,L.h), scale=sc>=1?Math.floor(sc):sc;
  x.imageSmoothingEnabled=scale<1; if(scale<1) x.imageSmoothingQuality="high";
  const o=document.createElement("canvas"); o.width=L.w; o.height=L.h; o.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(L.px.buffer.slice(0)),L.w,L.h),0,0);
  const dw=Math.round(L.w*scale), dh=Math.round(L.h*scale), dx=Math.round((size-dw)/2), dy=Math.round((size-dh)/2-(shadow?size/128:0));
  if(shadow){ x.shadowColor="rgba(0,0,0,.35)"; x.shadowBlur=Math.round(size/40); x.shadowOffsetY=Math.round(size/90); }
  x.drawImage(o,dx,dy,dw,dh); return c; }

// ------------------------------------------------------------------ constructor de logos
const PALETAS={Oro:"#e0a830",Plata:"#aab3c2",Bronce:"#c4824a",Rubí:"#d8394a",Zafiro:"#4078e0",Esmeralda:"#2eaa58",Amatista:"#9450cc",Chicle:"#ec6aaa",Carbón:"#4a4f5c"};
const ICONOS={
  Corona:"#...#...#|##.###.##|#########|#########|#########",
  Estrella:"....#....|...###...|#########|.#######.|..#####..|..##.##..|.##...##.",
  Corazón:".##...##.|####.####|#########|#########|.#######.|..#####..|...###...|....#....",
  Rayo:"...###|..###.|.###..|######|..###.|.###..|.##...|##....",
  Diamante:"..#####..|.#######.|#########|.#######.|..#####..|...###...|....#....",
  Trébol:".##...##.|####.####|####.####|.###.###.|....#....|.###.###.|####.####|####.####|.##...##."
};
function iconMask(name){ if(!ICONOS[name]) return null; const g=parse(ICONOS[name]); let h=0; for(const [,y] of g.px) h=Math.max(h,y+1);
  const m=new Uint8Array(g.w*h); for(const [x,y] of g.px) m[y*g.w+x]=1; return {w:g.w,h,m}; }

function distField(m,w,h){ const INF=1e6,d=new Float32Array(w*h); for(let i=0;i<d.length;i++) d[i]=m[i]?INF:0;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(!d[i]) continue; d[i]=Math.min(d[i],(x?d[i-1]:0)+1,(y?d[i-w]:0)+1); }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--){ const i=y*w+x; if(!d[i]) continue; d[i]=Math.min(d[i],(x<w-1?d[i+1]:0)+1,(y<h-1?d[i+w]:0)+1); }
  return d; }

function shapeMask(shape,w,h){ const m=new Uint8Array(w*h); const cx=w/2,cy=h/2;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const X=x+.5,Y=y+.5; let ins=false;
    if(shape==="Moneda") ins=((X-cx)/(w/2))**2+((Y-cy)/(h/2))**2<=1;
    else if(shape==="Placa"){ const r=Math.min(6,Math.floor(Math.min(w,h)/4)); const qx=Math.max(0,Math.abs(X-cx)-(w/2-r)), qy=Math.max(0,Math.abs(Y-cy)-(h/2-r)); ins=qx*qx+qy*qy<=r*r; }
    else if(shape==="Escudo"){ const top=h*.55; if(Y<=top){ const r=3; const qx=Math.max(0,Math.abs(X-cx)-(w/2-r)), qy=Math.max(0,r-Y); ins=qx*qx+qy*qy<=r*r; }
      else { const t=(Y-top)/(h-top); const half=(w/2)*Math.sqrt(Math.max(0,1-t*t)); ins=Math.abs(X-cx)<=half; } }
    else if(shape==="Hexágono"){ const ax=Math.abs(X-cx), ay=Math.abs(Y-cy); ins=ay<=h/2 && ax<=w/2-(ay/(h/2))*(w*.25); }
    m[y*w+x]=ins?1:0; }
  return m; }

// Pinta una forma con bisel tipo medalla: contorno, aro iluminado arriba-izquierda, ranura y cara hundida
function paintBevel(out,W,m,w,h,ox,oy,r,rim=3){ const d=distField(m,w,h);
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[y*w+x];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const v=d[y*w+x]; if(!v) continue;
    const gx=at(x+1,y)-at(x-1,y), gy=at(x,y+1)-at(x,y-1); const nx=-gx,ny=-gy, len=Math.hypot(nx,ny)||1, dot=(nx*-.7+ny*-.7)/len;
    let c;
    if(v<=1) c=r[0];
    else if(v<=rim) c=dot>.35?r[5]:dot>-.2?r[4]:dot>-.6?r[3]:r[2];
    else if(v<=rim+1) c=r[1];
    else if(v<=rim+2) c=dot>.3?r[2]:dot<-.3?r[4]:r[3];
    else c=r[3];
    out[(y+oy)*W+x+ox]=c; } }
function stamp(out,W,H,mask,ox,oy,fill,hi){ const inM=(x,y)=>x>=0&&y>=0&&x<mask.w&&y<mask.h&&mask.m[y*mask.w+x];
  for(let y=0;y<mask.h;y++) for(let x=0;x<mask.w;x++) if(mask.m[y*mask.w+x]){ const X=x+ox,Y=y+oy; if(X>=0&&Y>=0&&X<W&&Y<H) out[Y*W+X]=fill; }
  if(hi) for(let y=0;y<mask.h;y++) for(let x=0;x<mask.w;x++) if(mask.m[y*mask.w+x]&&!inM(x+1,y+1)){ const X=x+ox+1,Y=y+oy+1; if(X<W&&Y<H&&out[Y*W+X]>>>24) out[Y*W+X]=hi; } }

// opts: {name, sub, shape, icon, color, font}
function buildLogo(o){
  const r=ramp(hex(PALETAS[o.color]||o.color||"#e0a830")); const name=(o.name||"").trim()||"LOGO", sub=(o.sub||"").trim();
  let font=o.font||"gruesa"; let nm=textMask(name,font); if(nm.w>110&&font!=="mini"){ font=font==="gruesa"?"clasica":font; nm=textMask(name,font); if(nm.w>110){ font="mini"; nm=textMask(name,"mini"); } }
  const sm=sub?textMask(sub.toUpperCase(),"mini"):null; let ic=iconMask(o.icon);
  if(ic&&shape0(o.shape)&&nm.w<=96) ic=scaleMask(ic,2);
  if(shape0(o.shape)&&o.shape!=="Solo texto"&&font!=="mini"&&nm.w<=24) nm=textMask(name,font,2);
  const parts=[ic,nm,sm].filter(Boolean), gap=3; const cw=Math.max(...parts.map(p=>p.w)), ch=parts.reduce((a,p)=>a+p.h,0)+gap*(parts.length-1);
  let w,h,shape=o.shape;
  if(shape==="Moneda"){ let D=40; const fits=D=>{ const R=D/2-6; let y=-ch/2; for(const p of parts){ const yy=Math.max(Math.abs(y),Math.abs(y+p.h)); if((p.w/2+1)**2+yy*yy>R*R) return false; y+=p.h+gap; } return true; };
    while(!fits(D)&&D<200) D+=2; w=h=D; }
  else if(shape==="Escudo"){ w=Math.max(36,cw+16); w+=w%2; h=Math.max(Math.round(w*1.18),ch+Math.round(w*.5)); }
  else if(shape==="Placa"){ w=Math.max(32,cw+16); h=Math.max(28,ch+16); }
  else if(shape==="Hexágono"){ w=Math.max(44,Math.round(cw*1.45)+12); h=Math.max(36,ch+16); w+=w%2; }
  else if(shape==="Cinta"){ w=nm.w+18; h=nm.h+10; }
  else { w=cw+6; h=ch+6; }
  const M=2, extraTop=(shape==="Cinta"&&ic)?ic.h+3:0, tails=shape==="Cinta"?10:0;
  const W=w+2*M+2*tails, H=h+2*M+extraTop+(shape==="Cinta"?5:0); const out=new Uint32Array(W*H);
  if(shape==="Solo texto"||!shape){
    let y=M+1; const items=[];
    if(ic){ items.push(["icon",ic,y]); y+=ic.h+gap; }
    const L=styledText(name,font,1,{color:r[3],fill:"degradado",outline:r[0],shadow:true}); items.push(["layer",L,y]); y+=L.h+gap-2;
    if(sm){ const S=styledText(sub.toUpperCase(),"mini",1,{color:r[4],fill:"plano",outline:r[0],shadow:false}); items.push(["layer",S,y]); y+=S.h; }
    const TW=Math.max(...items.map(i=>i[1].w))+2*M+2, TH=y+M; const o2=new Uint32Array(TW*TH);
    for(const [k,L,yy] of items){ const ox=Math.floor((TW-L.w)/2);
      if(k==="icon"){ const big=dilate(padMask(L,1).m,L.w+2,L.h+2,1,false); for(let yy2=0;yy2<L.h+2;yy2++) for(let xx=0;xx<L.w+2;xx++) if(big[yy2*(L.w+2)+xx]) o2[(yy+yy2-1)*TW+ox+xx-1]=r[0];
        for(let y2=0;y2<L.h;y2++) for(let x2=0;x2<L.w;x2++) if(L.m[y2*L.w+x2]) o2[(yy+y2)*TW+ox+x2]=y2<L.h*.4?r[5]:y2<L.h*.7?r[4]:r[3]; }
      else for(let y2=0;y2<L.h;y2++) for(let x2=0;x2<L.w;x2++){ const c=L.px[y2*L.w+x2]; if(c>>>24) o2[(yy+y2)*TW+ox+x2]=c; } }
    return {px:o2,w:TW,h:TH}; }
  if(shape==="Cinta"){
    const by=M+extraTop, bx=M+tails; // cuerpo
    const tail=(x0,dir)=>{ const tw=tails+4, th=h-2, ty=by+5; const m=new Uint8Array(tw*th);
      for(let y=0;y<th;y++) for(let x=0;x<tw;x++){ const fromEnd=dir<0?x:tw-1-x; const notch=Math.abs(y-(th-1)/2); if(fromEnd>=Math.max(0,4-notch)) m[y*tw+x]=1; }
      paintBevel(out,W,m,tw,th,x0,ty,[r[0],r[0],r[1],r[2],r[3],r[4]],2); };
    tail(M,-1); tail(W-M-tails-4,1);
    const bm=new Uint8Array(w*h).fill(1); paintBevel(out,W,bm,w,h,bx,by,r,2);
    stamp(out,W,H,nm,bx+Math.floor((w-nm.w)/2),by+Math.floor((h-nm.h)/2),r[0],r[4]);
    if(ic){ const ox=Math.floor((W-ic.w)/2), oy=M; const big=dilate(padMask(ic,1).m,ic.w+2,ic.h+2,1,false);
      for(let y=0;y<ic.h+2;y++) for(let x=0;x<ic.w+2;x++) if(big[y*(ic.w+2)+x]) out[(oy+y-1+1)*W+ox+x-1]=r[0];
      for(let y=0;y<ic.h;y++) for(let x=0;x<ic.w;x++) if(ic.m[y*ic.w+x]) out[(oy+y+1)*W+ox+x]=y<ic.h*.4?r[5]:y<ic.h*.7?r[4]:r[3]; }
    return {px:out,w:W,h:H}; }
  const m=shapeMask(shape,w,h); paintBevel(out,W,m,w,h,M,M,r,shape==="Moneda"&&w>=56?4:3);
  // contenido centrado en la cara (el escudo lo sube un poco)
  let y=M+Math.floor((h-ch)/2)-(shape==="Escudo"?Math.round(h*.08):0);
  for(const p of parts){ const ox=M+Math.floor((w-p.w)/2); stamp(out,W,H,p,ox,y,p===sm?r[1]:r[0],r[4]); y+=p.h+gap; }
  return {px:out,w:W,h:H}; }
function shape0(s){ return s&&s!=="Cinta"; }
function scaleMask(t,k){ const w=t.w*k,h=t.h*k,m=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) m[y*w+x]=t.m[Math.floor(y/k)*t.w+Math.floor(x/k)]; return {w,h,m}; }
function padMask(t,p){ const w=t.w+2*p,h=t.h+2*p,m=new Uint8Array(w*h); for(let y=0;y<t.h;y++) for(let x=0;x<t.w;x++) m[(y+p)*w+x+p]=t.m[y*t.w+x]; return {w,h,m}; }

// ------------------------------------------------------------------ ZIP sin compresión (para el kit de emotes)
const CRC=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function crc32(b){ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
async function zip(files){ const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
  for(const f of files){ const data=new Uint8Array(await f.blob.arrayBuffer()), name=enc.encode(f.name), crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30)); h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(8,0,true); h.setUint32(14,crc,true); h.setUint32(18,data.length,true); h.setUint32(22,data.length,true); h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,data);
    const c=new DataView(new ArrayBuffer(46)); c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint32(16,crc,true); c.setUint32(20,data.length,true); c.setUint32(24,data.length,true); c.setUint16(28,name.length,true); c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),name); off+=30+name.length+data.length; }
  const cs=cen.reduce((a,b)=>a+b.length,0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true); e.setUint32(12,cs,true); e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:"application/zip"}); }


// ------------------------------------------------------------------ plantillas de partida
function rnd(i){ const s=Math.sin(i*91.7+17.3)*43758.5453; return s-Math.floor(s); }
function blank(shape,color,w,h,rim){ const r=Array.isArray(color)?color:ramp(hex(color)); const out=new Uint32Array(w*h); const m=shapeMask(shape,w-4,h-4); paintBevel(out,w,m,w-4,h-4,2,2,r,rim||(shape==="Moneda"&&w>=56?4:3)); return out; }
function maskPaint(mfn,w,h,r,rim=2){ const out=new Uint32Array(w*h), m=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) m[y*w+x]=mfn(x+.5,y+.5)?1:0; paintBevel(out,w,m,w,h,0,0,r,rim); return {out,m}; }
function tCookie(){ const w=48,h=48,c=24,R=21; const r=ramp(hex("#c98a4a"));
  const {out,m}=maskPaint((x,y)=>{ const a=Math.atan2(y-c,x-c), rr=R*(1+.018*Math.sin(5*a)+.012*Math.sin(9*a+1)); return (x-c)**2+(y-c)**2<=rr*rr; },w,h,r,3);
  const d=distField(m,w,h), chip=[hex("#3a2010"),hex("#5a3218"),hex("#7a4a26")];
  for(let i=0;i<60;i++){ const x=Math.floor(rnd(i)*w), y=Math.floor(rnd(i+99)*h); if(d[y*w+x]>5) out[y*w+x]=i%2?r[2]:r[4]; }
  const CH=["..##.",".####","#####",".###."], CH2=[".##.","####",".##."];
  for(let i=0,n=0;i<300&&n<9;i++){ const sh=i%2?CH:CH2, cw=sh[0].length, chh=sh.length; const x=3+Math.floor(rnd(i+300)*(w-6-cw)), y=3+Math.floor(rnd(i+500)*(h-6-chh)); let ok=true;
    for(let dy=-1;dy<=chh;dy++) for(let dx=-1;dx<=cw;dx++){ const k=(y+dy)*w+x+dx; if(d[k]<5||out[k]===chip[0]||out[k]===chip[1]) ok=false; } if(!ok) continue; n++;
    for(let dy=0;dy<chh;dy++) for(let dx=0;dx<cw;dx++) if(sh[dy][dx]==="#"){ const top=dy===0||sh[dy-1][dx]!=="#"; out[(y+dy)*w+x+dx]=top?chip[2]:dy===chh-1?chip[0]:chip[1]; } }
  return {w,h,frames:[out],pal:[...ramp(hex("#c98a4a")),...chip]}; }
function tCharacter(){ const w=32,h=32,o=new Uint32Array(w*h); const C=x=>hex(x), skin=C("#f2c29a"),hair=C("#5a3420"),shirt=C("#3f7fd9"),pants=C("#2d3550"),shoe=C("#1c1c24"),eye=C("#1c1424"),blush=C("#f09a8a");
  const set=(x,y,c)=>{ if(x>=0&&y>=0&&x<w&&y<h) o[y*w+x]=c; }, rect=(x0,y0,x1,y1,c)=>{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) set(x,y,c); };
  for(let y=2;y<17;y++) for(let x=8;x<24;x++){ const dx=x+.5-16, dy=y+.5-10; if(dx*dx/56+dy*dy/50<=1) set(x,y,(y<7||(y<10&&Math.abs(dx)>5.5))?hair:skin); }
  rect(13,11,13,12,eye); rect(18,11,18,12,eye); set(12,14,blush); set(19,14,blush); rect(15,15,16,15,C("#c0705a"));
  rect(15,17,16,17,skin); rect(11,18,20,24,shirt); rect(9,19,10,23,shirt); rect(21,19,22,23,shirt); rect(9,24,10,24,skin); rect(21,24,22,24,skin);
  rect(12,25,15,28,pants); rect(16,25,19,28,pants); rect(11,29,15,29,shoe); rect(16,29,20,29,shoe);
  let f=FX.relieve(o,w,h); f=FX.contorno(f,w,h,eye); return {w,h,frames:[f],pal:["#1c1424","#5a3420","#f2c29a","#f09a8a","#3f7fd9","#2d3550","#1c1c24","#ffffff"]}; }
function tHeart(){ const w=32,h=30; const r=ramp(hex("#d8394a")); const {out}=maskPaint((x,y)=>{ if((x-9.5)**2+(y-9.5)**2<=56||(x-22.5)**2+(y-9.5)**2<=56) return true; if(y<11||y>28.5) return false; const t=(y-11)/17.5; return Math.abs(x-16)<=14.6*(1-t); },w,h,r,3); return {w,h,frames:[out],pal:r}; }
function tBubble(){ const w=64,h=40, r=[hex("#1c2233"),hex("#5a6478"),hex("#a9b3c6"),hex("#f4f6fb"),hex("#ffffff"),hex("#ffffff")];
  const {out}=maskPaint((x,y)=>{ const rr=9; if(y<=31){ const qx=Math.max(0,Math.abs(x-32)-(32-rr)), qy=Math.max(0,Math.abs(y-16)-(16-rr)); return qx*qx+qy*qy<=rr*rr; } return y<=39&&x>=10+(y-31)*.2&&x<=24-(y-31)*1.4; },w,h,r,2); return {w,h,frames:[out],pal:r}; }
const TEMPLATES={
  moneda:{name:"Moneda dorada",make:()=>({w:64,h:64,frames:[blank("Moneda","#e0a830",64,64)],pal:ramp(hex("#e0a830"))})},
  escudo:{name:"Escudo de plata",make:()=>({w:48,h:58,frames:[blank("Escudo","#aab3c2",48,58)],pal:ramp(hex("#aab3c2"))})},
  galleta:{name:"Galleta",make:tCookie},
  personaje:{name:"Personaje",make:tCharacter},
  corazon:{name:"Corazón",make:tHeart},
  bocadillo:{name:"Bocadillo",make:tBubble},
  rotulo:{name:"Rótulo para directos",make:()=>({w:112,h:32,frames:[blank("Placa","#4078e0",112,32)],pal:ramp(hex("#4078e0"))})}
};

// ------------------------------------------------------------------ WebP animado (sticker de WhatsApp) a partir de WebP estáticos del navegador
function webpChunks(b){ const dv=new DataView(b.buffer,b.byteOffset,b.byteLength), out=[]; let p=12;
  while(p+8<=b.length){ const id=String.fromCharCode(b[p],b[p+1],b[p+2],b[p+3]), sz=dv.getUint32(p+4,true), end=p+8+sz+(sz&1);
    if(id==="ALPH"||id==="VP8 "||id==="VP8L") out.push(b.slice(p,Math.min(end,b.length))); p=end; } return out; }
function u24(a,v){ a.push(v&255,v>>8&255,v>>16&255); }
async function animWebp(canvases,ms,q=.8){ const w=canvases[0].width,h=canvases[0].height, parts=[];
  for(const c of canvases){ const bl=await new Promise(r=>c.toBlob(r,"image/webp",q)); if(!bl||bl.type!=="image/webp") throw new Error("webp"); const ch=webpChunks(new Uint8Array(await bl.arrayBuffer()));
    const len=ch.reduce((a,x)=>a+x.length,0), head=[]; head.push(..."ANMF".split("").map(x=>x.charCodeAt(0))); const sz=16+len; head.push(sz&255,sz>>8&255,sz>>16&255,sz>>>24&255);
    u24(head,0); u24(head,0); u24(head,w-1); u24(head,h-1); u24(head,Math.max(10,Math.round(ms))); head.push(3); parts.push(new Uint8Array(head),...ch); }
  const vp8x=[..."VP8X"].map(x=>x.charCodeAt(0)); vp8x.push(10,0,0,0, 0x12,0,0,0); u24(vp8x,w-1); u24(vp8x,h-1);
  const anim=[..."ANIM"].map(x=>x.charCodeAt(0)).concat([6,0,0,0, 0,0,0,0, 0,0]);
  const body=[new Uint8Array(vp8x),new Uint8Array(anim),...parts]; const total=4+body.reduce((a,x)=>a+x.length,0);
  const riff=new Uint8Array(12); riff.set([82,73,70,70, total&255,total>>8&255,total>>16&255,total>>>24&255, 87,69,66,80]);
  return new Blob([riff,...body],{type:"image/webp"}); }

// ------------------------------------------------------------------ kit de canal: perfil 800, banner 2560x1440, marca de agua 150
function layerCanvas(L){ const c=document.createElement("canvas"); c.width=L.w; c.height=L.h; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(L.px.buffer.slice(0)),L.w,L.h),0,0); return c; }
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
// Fondo pixelado: degradado (radial o vertical) en bandas con tramado, brillo opcional y patrón suave encima
function bgPaint(x,cw,ch,bg,o,block,glowAt){ const st=o.bgStyle||"radial", pat=o.pattern||"ninguno";
  const gw=Math.ceil(cw/block), gh=Math.ceil(ch/block), N=7, ramp=[];
  const light=lighten(bg,.22), dark=darken(bg,.42);
  for(let i=0;i<N;i++){ const t=i/(N-1); ramp.push(t<.45?mix(light,bg,t/.45):mix(bg,dark,(t-.45)/.55)); }
  const g=document.createElement("canvas"); g.width=gw; g.height=gh; const gx=g.getContext("2d"), id=gx.createImageData(gw,gh), d=new Uint32Array(id.data.buffer);
  for(let y=0;y<gh;y++) for(let X=0;X<gw;X++){ let t;
    if(st==="liso") t=.45; else if(st==="vertical") t=.12+.88*(y/(gh-1||1)); else { const dx=(X+.5)/gw-.5, dy=(y+.5)/gh-.5; t=Math.min(1,Math.hypot(dx,dy)*1.75); }
    if(o.glow&&glowAt&&st!=="liso"){ const dx=(X+.5)*block-glowAt.x, dy=(y+.5)*block-glowAt.y, r=glowAt.r; t-=.42*Math.exp(-(dx*dx+dy*dy)/(r*r)); }
    t=Math.max(0,Math.min(1,t)); const lv=Math.min(N-1,Math.floor(t*(N-1)+BAYER[(y&3)*4+(X&3)])); d[y*gw+X]=ramp[lv]; }
  gx.putImageData(id,0,0); x.imageSmoothingEnabled=false; x.drawImage(g,0,0,gw*block,gh*block);
  const a=pat==="puntos"?.12:.06; x.fillStyle=`rgba(255,255,255,${a})`;
  if(pat==="cuadros"){ const b2=block*4; for(let y=0;y*b2<ch;y++) for(let X=(y&1);X*b2<cw;X+=2) x.fillRect(X*b2,y*b2,b2,b2); }
  else if(pat==="puntos"){ const b2=block*4, p=block; for(let y=0;y*b2<ch;y++) for(let X=0;X*b2<cw;X++) if((X+y)%2===0) x.fillRect(X*b2+b2/2-p/2,y*b2+b2/2-p/2,p,p); }
  else if(pat==="rayas"){ const b2=block*3; for(let i=-ch;i<cw;i+=b2*2) for(let y=0;y<ch;y+=block) x.fillRect(i+y,y,b2,block); } }
function drawFit(x,src,cx,cy,maxW,maxH){ const s=Math.min(maxW/src.width,maxH/src.height); const k=s>=1?Math.floor(s):s; x.imageSmoothingEnabled=k<1;
  const w=Math.round(src.width*k),h=Math.round(src.height*k); x.drawImage(src,Math.round(cx-w/2),Math.round(cy-h/2),w,h); return {w,h}; }
function bannerCanvas(lc,o,cw,ch,SW,SH,block){ const c=document.createElement("canvas"); c.width=cw; c.height=ch; const x=c.getContext("2d");
  const cx=cw/2, cy=ch/2, hasName=o.name&&o.name.trim(); let lw=hasName?Math.min(SH*.9,SW*.32):SW*.9, lcx=hasName?cx-SW/2+lw/2+SW*.03:cx;
  const s0=Math.min(lw/lc.width,SH*.9/lc.height), k=s0>=1?Math.floor(s0):s0; const logoW=lc.width*k;
  bgPaint(x,cw,ch,o.bg,o,block,{x:lcx,y:cy,r:Math.max(logoW,SH*.5)*.9});
  const ls=drawFit(x,lc,lcx,cy,lw,SH*.9);
  if(hasName){ const T=styledText(o.name.trim(),o.font||"gruesa",1,{color:o.nameColor,fill:"degradado",outline:darken(o.bg,.6),shadow:true}); const tc=layerCanvas(T);
    const tx0=lcx+ls.w/2+SW*.04, tx1=cx+SW/2-SW*.02; drawFit(x,tc,(tx0+tx1)/2,cy,tx1-tx0,SH*.55); }
  return c; }
function channelKit(L,o){ // L: {px,w,h}; o: {bg, bgStyle, pattern, glow, name, nameColor, font}
  const lc=layerCanvas(trim(L)), res={};
  const pf=document.createElement("canvas"); pf.width=pf.height=800; const x=pf.getContext("2d"); bgPaint(x,800,800,o.bg,o,20,{x:400,y:400,r:330}); drawFit(x,lc,400,400,540,540); res.perfil=pf;
  res.banner=bannerCanvas(lc,o,2560,1440,1546,423,40);
  res.x=bannerCanvas(lc,o,1500,500,1100,330,20);
  res.twitch=bannerCanvas(lc,o,1200,480,1000,300,20);
  const wm=document.createElement("canvas"); wm.width=wm.height=150; drawFit(wm.getContext("2d"),lc,75,75,150,150); res.marca=wm;
  return res; }

window.LogoKit={unionCrop,TEMPLATES,animWebp,channelKit,layerCanvas,trim,FONTS,PALETAS,ICONOS,textMask,styledText,FX,stickerCanvas,buildLogo,zip,ramp,hex,lighten,darken};
})();
