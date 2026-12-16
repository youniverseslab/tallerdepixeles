/* Taller de píxeles · tema (Claro, Oscuro, Pixel) y paletas */
const $ = id => document.getElementById(id);
// remembered edition: open Pixel Edition directly if that was the last choice
try{ if(localStorage.getItem("pixeles-edicion")==="pixel"){ localStorage.setItem("pixeles-tema","pixel"); localStorage.removeItem("pixeles-edicion"); } }catch(e){}
let CHK=["#ffffff","#e6e9ef"], SHADOW="#0000001a";
function applyTheme(t){ if(t===true) t="dark"; if(t===false) t="light"; document.documentElement.dataset.theme=t; const cs=getComputedStyle(document.documentElement);
  CHK=[cs.getPropertyValue("--chk1").trim(),cs.getPropertyValue("--chk2").trim()]; SHADOW=cs.getPropertyValue("--shadow").trim();
  document.querySelector('meta[name=theme-color]').setAttribute("content",cs.getPropertyValue("--panel").trim());
  try{ localStorage.setItem("pixeles-tema",t); }catch(e){} }
let themePref="light"; try{ const t=localStorage.getItem("pixeles-tema"); themePref=["light","dark","pixel"].includes(t)?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"); }catch(e){}
applyTheme(themePref);
const PALETTES = {
  "Básica": ["#000000","#3b3b4f","#7c7c94","#c8c8d8","#ffffff","#8a2b2b","#e0483e","#f39a3c","#f5d547","#6bbe3a","#2a8a5c","#2bb6c8","#2f5fd0","#6a3fb8","#d65ca8","#8a5a2e"],
  "Oro": ["#260e02","#522a06","#804808","#ac6a12","#d28c1a","#ecac26","#fac838","#ffe05c","#fff296","#fffee0"],
  "Plata": ["#101218","#282c36","#444a58","#626a7a","#828a9a","#a0a8b8","#bcc4d2","#d4dae6","#eaeef6","#fcfdff"],
  "Donut": [],
  "Galleta": ["#4e2810","#7a461c","#a6682c","#cc8c42","#e4ac60","#f4cc8a","#fce4b4","#1c0c08","#341810","#502818","#704026","#aa7860","#f0dcd2"],
  "Verde": ["#03160e","#062216","#082e1e","#0e3c26","#144a2e","#1e5c38","#2e120a","#683012","#a0562a","#dead40","#ffefb0"],
  "Pastel": ["#968cd2","#b6ace8","#c6bef0","#ecbe68","#ffde8a","#ffecac","#fffce6","#f080aa","#9fdcc8","#a8d0f0"],
  "Mis colores": []
};

