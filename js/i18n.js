// ESP / ENG: traduce la interfaz en vivo. El español es el texto original del HTML y del código.
(function(){
const EN=window.__EN||{}, PAT=window.__PAT||[];
let lang; try{ lang=localStorage.getItem("pixeles-idioma"); }catch(e){}
if(lang!=="es"&&lang!=="en") lang=(navigator.language||"es").toLowerCase().startsWith("es")?"es":"en";
const ATTRS=["aria-label","placeholder","title"], orig=new WeakMap(), last=new WeakMap();
function tr(s){ if(s==null) return s; const k=s.trim(); if(!k) return s; let v=EN[k];
  if(v===undefined) for(const [re,rep] of PAT){ if(re.test(k)){ v=k.replace(re,rep); break; } }
  if(v===undefined) return s; const lead=s.slice(0,s.indexOf(k)), trail=s.slice(s.indexOf(k)+k.length); return lead+v+trail; }
const skip=n=>{ const p=n.nodeType===3?n.parentElement:n; return !p||!!p.closest("script,style,textarea,[data-noi18n]"); };
function doText(n){ if(skip(n)) return; const cur=n.nodeValue; if(last.get(n)!==cur) orig.set(n,cur); const es=orig.get(n), want=lang==="en"?tr(es):es; if(cur!==want) n.nodeValue=want; last.set(n,want); }
function doEl(el){ if(skip(el)) return; for(const a of ATTRS){ if(!el.hasAttribute(a)) continue; const cur=el.getAttribute(a); if(el.getAttribute("data-tr-"+a)!==cur) el.setAttribute("data-es-"+a,cur);
  const es=el.getAttribute("data-es-"+a), want=lang==="en"?tr(es):es; if(cur!==want) el.setAttribute(a,want); el.setAttribute("data-tr-"+a,want); } }
function walk(root){ if(!root) return; if(root.nodeType===3){ doText(root); return; } if(root.nodeType!==1) return; doEl(root);
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT); let n; while((n=tw.nextNode())) n.nodeType===3?doText(n):doEl(n); }
const mo=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==="childList") m.addedNodes.forEach(walk); else if(m.type==="characterData") doText(m.target); else doEl(m.target); } });
function apply(){ document.documentElement.lang=lang; walk(document.body); const t=document.querySelector("title"); if(t) walk(t);
  document.querySelectorAll("[data-lang-switch] button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang)); }
function set(l){ lang=l; try{ localStorage.setItem("pixeles-idioma",l); }catch(e){} apply(); window.dispatchEvent(new CustomEvent("langchange",{detail:l})); }
document.addEventListener("click",e=>{ const b=e.target.closest("[data-lang-switch] button"); if(b) set(b.dataset.lang); });
function start(){ apply(); mo.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS}); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else setTimeout(start,0);
window.I18N={get lang(){ return lang; },set,tr};
})();
