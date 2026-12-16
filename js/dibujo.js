/* Taller de píxeles · dibujo con el puntero */
// ---------------------------------------------------------------- drawing
function cell(e){ const r=view.getBoundingClientRect(); const {z,ox,oy}=origin(); return [Math.floor(((e.clientX-r.left)*dpr()-ox)/z), Math.floor(((e.clientY-r.top)*dpr()-oy)/z)]; }
function inb(x,y){ return x>=0&&y>=0&&x<W&&y<H; }
function plot(buf,x,y,c,pattern){ const pts=[[x,y]]; if($("mirror").checked) pts.push([W-1-x,y]); const h=Math.floor((size-1)/2);
  for(const [px,py] of pts) for(let dy=0;dy<size;dy++) for(let dx=0;dx<size;dx++){ const X=px-h+dx, Y=py-h+dy; if(!inb(X,Y)) continue; if(pattern&&((X+Y)&1)) continue;
    buf[Y*W+X]= c==="shade"?shadeOf(frames[cur][Y*W+X]):c; } }
function shadeOf(c){ if(!(c>>>24)) return c; const dark=$("shadeDark").checked; const pal=palColors().map(hexToU32); const i=pal.indexOf(c);
  if(i>=0){ const j=i+(dark?-1:1); if(j>=0&&j<pal.length) return pal[j]; }
  const [r,g,b]=rgb(c); const cl=v=>Math.max(0,Math.min(255,Math.round(dark?v*.82:v+(255-v)*.18))); return mk(cl(r),cl(g),cl(b)); }
function lineCells(x0,y0,x1,y1,cb){ let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
  for(;;){ cb(x0,y0); if(x0===x1&&y0===y1) break; const e2=2*err; if(e2>=dy){err+=dy;x0+=sx;} if(e2<=dx){err+=dx;y0+=sy;} } }
function rectCells(x0,y0,x1,y1,f,cb){ const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(y0,y1),d=Math.max(y0,y1);
  for(let y=c;y<=d;y++) for(let x=a;x<=b;x++) if(f||x===a||x===b||y===c||y===d) cb(x,y); }
function ellipseCells(x0,y0,x1,y1,f,cb){ const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(y0,y1),d=Math.max(y0,y1);
  const cx=(a+b)/2,cy=(c+d)/2,rx=(b-a)/2+.5,ry=(d-c)/2+.5,ins=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  for(let y=c;y<=d;y++) for(let x=a;x<=b;x++) if(ins(x,y)&&(f||!ins(x-1,y)||!ins(x+1,y)||!ins(x,y-1)||!ins(x,y+1))) cb(x,y); }
function flood(x,y,c){ const f=frame(), t=f[y*W+x]; if(t===c) return; const st=[[x,y]];
  while(st.length){ const [px,py]=st.pop(); if(!inb(px,py)||f[py*W+px]!==t) continue; f[py*W+px]=c; st.push([px+1,py],[px-1,py],[px,py+1],[px,py-1]); } }
function shapeCells(t,x0,y0,x1,y1,cb){ const f=$("fillShapes").checked; if(t==="line") lineCells(x0,y0,x1,y1,cb); else if(t==="rect") rectCells(x0,y0,x1,y1,f,cb); else ellipseCells(x0,y0,x1,y1,f,cb); }

// pointers: one finger/mouse draws, two fingers pan + pinch
const pts=new Map(); let drag=null, pinch=null, hintShown=false;
view.addEventListener("contextmenu",e=>e.preventDefault());
view.addEventListener("pointerdown",e=>{
  view.setPointerCapture(e.pointerId); pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(playing) stop();
  if(pts.size===2){ // switch to pinch: undo the stroke the first finger started
    if(drag&&!drag.pan&&!drag.float&&!drag.sel){ frames[cur]=drag.orig; if(drag.snap) undoStack.pop(); updUndo(); preview=null; draw(); }
    drag=null; const [a,b]=[...pts.values()];
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y), mx:(a.x+b.x)/2, my:(a.y+b.y)/2, zoom, panX, panY}; return; }
  if(pts.size>2) return;
  if(e.button===1||(e.pointerType==="mouse"&&e.button===0&&e.getModifierState("Space"))){ drag={pan:true,sx:e.clientX,sy:e.clientY,px:panX,py:panY}; return; }
  if(floatL){ const [x,y]=cell(e); drag={float:true,x0:x,y0:y,fx:floatL.x,fy:floatL.y}; return; }
  if(tool==="select"&&e.button!==2){ const [x,y]=cell(e); sel={x0:x,y0:y,x1:x,y1:y}; drag={sel:true}; $("selBar").hidden=true; draw(); return; }
  const [x,y]=cell(e); const t=e.button===2?"eraser":(e.altKey?"picker":tool);
  if(t==="picker"){ if(inb(x,y)){ const c=comp(cur)[y*W+x]; if(c>>>24){ setColor(c); setTool("pencil"); toast("Color cogido"); } else toast("Ese píxel está vacío"); } return; }
  if(t==="fill"){ if(inb(x,y)){ snapshot("px"); flood(x,y,color); draw(); thumbs(); save(); } return; }
  snapshot("px"); drag={t,x0:x,y0:y,lx:x,ly:y,orig:frame().slice(),snap:true};
  if(["pencil","eraser","dither","shade"].includes(t)) stroke(x,y,x,y);
  if(e.pointerType==="touch"&&!hintShown){ hintShown=true; const h=$("hint"); h.classList.add("show"); setTimeout(()=>h.classList.remove("show"),2200); }
});
view.addEventListener("pointermove",e=>{
  if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size>=2){ const [a,b]=[...pts.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y), mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    const r=view.getBoundingClientRect(); const nz=Math.max(1,Math.min(80,pinch.zoom*d/pinch.d));
    const cx0=pinch.mx-r.left-r.width/2, cy0=pinch.my-r.top-r.height/2;
    panX=(mx-r.left-r.width/2)-(cx0-pinch.panX)*nz/pinch.zoom; panY=(my-r.top-r.height/2)-(cy0-pinch.panY)*nz/pinch.zoom; zoom=nz; updZoom(); draw(); return; }
  if(!drag) return;
  if(drag.pan){ panX=drag.px+(e.clientX-drag.sx); panY=drag.py+(e.clientY-drag.sy); draw(); return; }
  if(drag.sel){ const [x,y]=cell(e); sel.x1=x; sel.y1=y; draw(); return; }
  if(drag.float){ const [x,y]=cell(e); floatL.x=drag.fx+x-drag.x0; floatL.y=drag.fy+y-drag.y0; draw(); return; }
  const [x,y]=cell(e), t=drag.t;
  if(["pencil","eraser","dither","shade"].includes(t)){ stroke(drag.lx,drag.ly,x,y); drag.lx=x; drag.ly=y; }
  else if(t==="move"){ const dx=x-drag.x0, dy=y-drag.y0, f=frame(), o=drag.orig; f.fill(0);
    for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++){ const sx=xx-dx, sy=yy-dy; if(inb(sx,sy)) f[yy*W+xx]=o[sy*W+sx]; } draw(); }
  else { preview=new Uint32Array(W*H); const p=preview; shapeCells(t,drag.x0,drag.y0,x,y,(cx,cy)=>plot(p,cx,cy,color)); drag.ex=x; drag.ey=y; draw(); }
});
function up(e){
  pts.delete(e.pointerId);
  if(pinch){ if(pts.size<2) pinch=null; return; }
  if(!drag) return;
  if(drag.float){ drag=null; return; }
  if(drag.sel){ drag=null; const r=selRect(); if(!r||(r.w===1&&r.h===1&&sel.x0===sel.x1&&sel.y0===sel.y1)) sel=null; updSelBar(); draw(); return; }
  if(!drag.pan){ const t=drag.t; if(["line","rect","ellipse"].includes(t)){ const [x,y]=cell(e); const f=frame(); shapeCells(t,drag.x0,drag.y0,x,y,(cx,cy)=>plot(f,cx,cy,color)); }
    const changed=frame().some((v,i)=>v!==drag.orig[i]); if(!changed&&drag.snap){ undoStack.pop(); updUndo(); }
    thumbs(); save(); }
  drag=null; preview=null; draw();
}
view.addEventListener("pointerup",up); view.addEventListener("pointercancel",up);
function stroke(x0,y0,x1,y1){ const f=frame(), t=drag.t; const c=t==="eraser"?0:t==="shade"?"shade":color; lineCells(x0,y0,x1,y1,(x,y)=>plot(f,x,y,c,t==="dither")); draw(); }

// keyboard (desktop)
document.addEventListener("keydown",e=>{
  if(e.target.closest("input,select,textarea")) return;
  if(e.key==="Escape"){ closeSheet(); return; }
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==="z"){ e.preventDefault(); e.shiftKey?restore(redoStack,undoStack):restore(undoStack,redoStack); return; }
  if((e.ctrlKey||e.metaKey)&&k==="y"){ e.preventDefault(); restore(redoStack,undoStack); return; }
  if(k==="t"&&!e.ctrlKey&&!e.metaKey){ openText(); return; }
  const map={b:"pencil",e:"eraser",g:"fill",i:"picker",l:"line",r:"rect",o:"ellipse",d:"dither",s:"shade",m:"move"};
  if(map[k]&&!e.ctrlKey&&!e.metaKey) setTool(map[k]);
  if(k===" "){ e.preventDefault(); playing?stop():play(); }
  if(k==="arrowleft"){ stop(); cur=(cur-1+frames.length)%frames.length; renderFrames(); draw(); }
  if(k==="arrowright"){ stop(); cur=(cur+1)%frames.length; renderFrames(); draw(); }
});

