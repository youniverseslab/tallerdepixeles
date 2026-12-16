/* Taller de píxeles · vista: zoom, desplazamiento y dibujo en pantalla */
// ---------------------------------------------------------------- view
const off=document.createElement("canvas"), octx=off.getContext("2d");
let preview=null;
function dpr(){ return window.devicePixelRatio||1; }
function resize(){ const r=view.getBoundingClientRect(); view.width=Math.round(r.width*dpr()); view.height=Math.round(r.height*dpr()); draw(); }
function fit(){ const r=view.getBoundingClientRect(); zoom=Math.max(1,Math.min((r.width-24)/W,(r.height-24)/H)); if(zoom>=2) zoom=Math.floor(zoom); panX=0; panY=0; updZoom(); draw(); }
function updZoom(){ $("zoomChip").textContent="×"+(zoom>=10?Math.round(zoom):Math.round(zoom*10)/10); }
function origin(){ const z=zoom*dpr(); return {z, ox:Math.round(view.width/2-W*z/2+panX*dpr()), oy:Math.round(view.height/2-H*z/2+panY*dpr())}; }
function draw(idx){
  const i=idx??cur; const {z,ox,oy}=origin(); const w=W*z, h=H*z;
  vctx.clearRect(0,0,view.width,view.height);
  vctx.fillStyle=SHADOW; vctx.fillRect(ox+3,oy+4,w,h);
  const bg=bgColor();
  if(bg){ const [r,g,b]=rgb(bg); vctx.fillStyle=`rgb(${r},${g},${b})`; vctx.fillRect(ox,oy,w,h); }
  else { const cs=Math.max(8,Math.round(z)); vctx.save(); vctx.beginPath(); vctx.rect(ox,oy,w,h); vctx.clip();
    vctx.fillStyle=CHK[0]; vctx.fillRect(ox,oy,w,h); vctx.fillStyle=CHK[1];
    for(let y=0;y<h;y+=cs) for(let x=((y/cs)&1)*cs;x<w;x+=cs*2) vctx.fillRect(ox+x,oy+y,cs,cs); vctx.restore(); }
  off.width=W; off.height=H; vctx.imageSmoothingEnabled=false;
  if(!playing && $("onion").checked && i>0){ octx.putImageData(frameImage(comp(i-1)),0,0); vctx.globalAlpha=.25; vctx.drawImage(off,ox,oy,w,h); vctx.globalAlpha=1; }
  let f=frames[i]; if(preview&&i===cur){ f=f.slice(); for(let k=0;k<f.length;k++) if(preview[k]) f[k]=preview[k]; }
  if(floatL&&i===cur){ f=f.slice(); pasteLayer(f,floatL); }
  f=(layers.length>1||(layers[0]&&!layers[0].vis))?comp(i,f):f;
  octx.putImageData(frameImage(f),0,0); vctx.drawImage(off,ox,oy,w,h);
  if(sel&&!floatL&&i===cur){ const r=selRect(); if(r){ vctx.save(); vctx.lineWidth=2; vctx.setLineDash([6,4]); vctx.strokeStyle="#ffffff"; vctx.strokeRect(ox+r.x0*z,oy+r.y0*z,r.w*z,r.h*z); vctx.lineDashOffset=5; vctx.strokeStyle="#1b2130"; vctx.strokeRect(ox+r.x0*z,oy+r.y0*z,r.w*z,r.h*z); vctx.restore(); } }
  if(floatL&&i===cur){ vctx.save(); vctx.setLineDash([6,4]); vctx.lineWidth=2; vctx.strokeStyle="#3f5bd9"; vctx.strokeRect(ox+floatL.x*z-1,oy+floatL.y*z-1,floatL.w*z+2,floatL.h*z+2); vctx.restore(); }
  if($("grid").checked && z>=8){ vctx.strokeStyle="rgba(30,40,60,.12)"; vctx.lineWidth=1; vctx.beginPath();
    for(let x=0;x<=W;x++){ const X=Math.round(ox+x*z)+.5; vctx.moveTo(X,oy); vctx.lineTo(X,oy+h); }
    for(let y=0;y<=H;y++){ const Y=Math.round(oy+y*z)+.5; vctx.moveTo(ox,Y); vctx.lineTo(ox+w,Y); } vctx.stroke(); }
}
$("zoomChip").onclick=fit; $("centerBtn").onclick=fit;
view.addEventListener("wheel",e=>{ e.preventDefault(); zoomAt(e.clientX,e.clientY,zoom*(e.deltaY<0?1.15:1/1.15)); },{passive:false});
function zoomAt(cx,cy,nz){ nz=Math.max(1,Math.min(80,nz)); const r=view.getBoundingClientRect(); const mx=cx-r.left-r.width/2, my=cy-r.top-r.height/2;
  panX=mx-(mx-panX)*nz/zoom; panY=my-(my-panY)*nz/zoom; zoom=nz; updZoom(); draw(); }

