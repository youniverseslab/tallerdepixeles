// Animación automática: genera fotogramas a partir de un dibujo (Uint32Array RGBA, little-endian ABGR)
(function(){
const TAU=Math.PI*2;

const EFFECTS={
  rodar:    {name:"Rodar",     fps:12, desc:"Da vueltas como el donut"},
  moneda:   {name:"Moneda",    fps:12, desc:"Gira sobre sí mismo como una moneda"},
  botar:    {name:"Botar",     fps:14, desc:"Salta y se aplasta al caer"},
  flotar:   {name:"Flotar",    fps:10, desc:"Sube y baja suavemente"},
  latir:    {name:"Latir",     fps:12, desc:"Late como un corazón"},
  balancear:{name:"Balancear", fps:12, desc:"Se mece de lado a lado"},
  temblar:  {name:"Temblar",   fps:15, desc:"Tiembla de nervios o de frío"},
  cruzar:   {name:"Cruzar",    fps:12, desc:"Atraviesa el lienzo y vuelve a entrar"},
  brillo:   {name:"Brillo",    fps:14, desc:"Un destello recorre el dibujo"},
  colores:  {name:"Colores",   fps:12, desc:"Cambia de color en bucle"}
};

function bbox(src,W,H){ let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(src[y*W+x]>>>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  return x1<0?null:{x0,y0,x1,y1}; }

function shade(c,k){ const r=c&255,g=c>>8&255,b=c>>16&255;
  return ((c>>>24)<<24|Math.min(255,Math.round(b*k))<<16|Math.min(255,Math.round(g*k))<<8|Math.min(255,Math.round(r*k)))>>>0; }
function toward(c,w,amt){ const r=c&255,g=c>>8&255,b=c>>16&255;
  const R=Math.round(r+(w[0]-r)*amt),G=Math.round(g+(w[1]-g)*amt),B=Math.round(b+(w[2]-b)*amt);
  return ((c>>>24)<<24|B<<16|G<<8|R)>>>0; }
function hueShift(c,deg){ let r=(c&255)/255,g=(c>>8&255)/255,b=(c>>16&255)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn; if(d<1e-6) return c;
  const s=d/(1-Math.abs(2*l-1)); let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+deg+720)%360;
  const C=(1-Math.abs(2*l-1))*s,X=C*(1-Math.abs((h/60)%2-1)),m=l-C/2; let rr,gg,bb;
  [rr,gg,bb]=h<60?[C,X,0]:h<120?[X,C,0]:h<180?[0,C,X]:h<240?[0,X,C]:h<300?[X,0,C]:[C,0,X];
  const R=Math.round((rr+m)*255),G=Math.round((gg+m)*255),B=Math.round((bb+m)*255);
  return ((c>>>24)<<24|B<<16|G<<8|R)>>>0; }

// Transformación afín inversa, muestreo al vecino más cercano (mantiene los píxeles nítidos)
function transform(src,W,H,o){ const out=new Uint32Array(W*H);
  const ca=Math.cos(-(o.ang||0)), sa=Math.sin(-(o.ang||0)), sx=o.sx??1, sy=o.sy??1, px=o.px, py=o.py, tx=o.tx||0, ty=o.ty||0;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const dx=x+.5-px-tx, dy=y+.5-py-ty;
    let u=(dx*ca-dy*sa)/sx+px, v=(dx*sa+dy*ca)/sy+py;
    let X=Math.floor(u+1e-6), Y=Math.floor(v+1e-6);
    if(o.wrap){ X=((X%W)+W)%W; }
    if(X<0||Y<0||X>=W||Y>=H) continue;
    let c=src[Y*W+X]; if(!(c>>>24)) continue;
    if(o.k&&o.k!==1) c=shade(c,o.k);
    out[y*W+x]=c; }
  return out; }

function rand(i){ const s=Math.sin(i*127.1+311.7)*43758.5453; return s-Math.floor(s); }

function autoAnimate(src,W,H,effect,n){
  const b=bbox(src,W,H); if(!b) return null;
  const cx=(b.x0+b.x1+1)/2, cy=(b.y0+b.y1+1)/2, bottom=b.y1+1, bh=b.y1-b.y0+1, bw=b.x1-b.x0+1;
  const out=[];
  for(let i=0;i<n;i++){ const t=i/n; let f;
    switch(effect){
      case "rodar": f=transform(src,W,H,{ang:TAU*t,px:cx,py:cy}); break;
      case "moneda": { let c=Math.cos(TAU*t); if(Math.abs(c)<.06) c=c<0?-.06:.06;
        f=transform(src,W,H,{sx:c,px:cx,py:cy,k:c<0?.78:1}); break; }
      case "botar": { const A=b.y0>=3?Math.min(b.y0,Math.round(H*.3)):Math.max(2,Math.round(H*.2));
        const u=4*t*(1-t); let sx=1,sy=1;
        if(i===0){ sx=1.18; sy=.82; } else { sy=1+.12*(1-u); sx=1/sy; }
        f=transform(src,W,H,{sx,sy,px:cx,py:bottom,ty:-Math.round(A*u)}); break; }
      case "flotar": { const A=Math.max(1,Math.round(H*.05)); f=transform(src,W,H,{px:cx,py:cy,ty:Math.round(A*Math.sin(TAU*t))}); break; }
      case "latir": { const p=Math.exp(-(((t-.12)/.07)**2))+.65*Math.exp(-(((t-.36)/.07)**2)); const s=1+.14*p;
        f=transform(src,W,H,{sx:s,sy:s,px:cx,py:cy}); break; }
      case "balancear": f=transform(src,W,H,{ang:.26*Math.sin(TAU*t),px:cx,py:bottom}); break;
      case "temblar": { const a=Math.max(1,Math.round(Math.min(W,H)/48));
        f=transform(src,W,H,{px:cx,py:cy,tx:Math.round((rand(i)*2-1)*a),ty:Math.round((rand(i+50)*2-1)*a),ang:(rand(i+90)*2-1)*.05}); break; }
      case "cruzar": f=transform(src,W,H,{px:cx,py:cy,tx:Math.round(t*W),wrap:true}); break;
      case "brillo": { f=src.slice(); const span=bw+bh, wB=Math.max(2,Math.round(span*.12));
        const pos=-wB+(span+2*wB)*Math.min(1,t/.6);
        if(t<.6) for(let y=b.y0;y<=b.y1;y++) for(let x=b.x0;x<=b.x1;x++){ const k=y*W+x; if(!(f[k]>>>24)) continue;
          const d=Math.abs((x-b.x0)+(y-b.y0)-pos); if(d<wB) f[k]=toward(f[k],[255,255,255],d<wB*.45?.7:.38); }
        break; }
      case "colores": { f=src.slice(); const deg=360*t; for(let k=0;k<f.length;k++) if(f[k]>>>24) f[k]=hueShift(f[k],deg); break; }
      default: f=src.slice();
    }
    out.push(f); }
  return out; }

window.AutoAnim={EFFECTS,autoAnimate,bbox};
})();
