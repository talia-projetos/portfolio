"use strict";
(()=>{const $=id=>document.getElementById(id),works=[
  {
    "title": "Confluência",
    "desc": "Na tríplice fronteira, o rio Iguaçu chega ao Paraná. A mudança de cor e textura ajuda a distinguir os dois cursos de água.",
    "method": "Composição em cor natural com as bandas 4, 3 e 2.",
    "src": "assets/portfolio-2026/foz/foz-1.webp"
  },
  {
    "title": "Área de estudo",
    "desc": "Três recortes da margem brasileira mostram contextos diferentes ao longo do Paraná. Norte, centro e sul indicam posições relativas, sem representar bairros.",
    "method": "Quadrados de 2 km de lado em projeção UTM 21S, dentro do limite municipal do IBGE.",
    "src": "assets/portfolio-2026/foz/foz-2.webp"
  },
  {
    "title": "Infravermelho",
    "desc": "No entorno de Itaipu, a vegetação aparece em tons de vermelho. A água absorve grande parte do infravermelho próximo e aparece escura.",
    "method": "Composição em falsa cor com as bandas 8, 4 e 3.",
    "src": "assets/portfolio-2026/foz/foz-3.webp"
  },
  {
    "title": "Recorte norte",
    "desc": "A área combina talhões e faixas de vegetação. A mediana de NDVI foi de 0,548, a maior entre as três amostras.",
    "method": "40.000 pixels terrestres de 10 m.",
    "src": "assets/portfolio-2026/foz/foz-4.webp"
  },
  {
    "title": "Recorte central",
    "desc": "A malha urbana se alterna com manchas de vegetação. Os pixels de água foram excluídos do cálculo. A mediana foi de 0,389.",
    "method": "39.472 pixels terrestres de 10 m.",
    "src": "assets/portfolio-2026/foz/foz-5.webp"
  },
  {
    "title": "Recorte sul",
    "desc": "As quadras construídas ocupam boa parte da imagem. A mediana de 0,363 indica um sinal de vegetação menor nesta cena.",
    "method": "39.964 pixels terrestres de 10 m.",
    "src": "assets/portfolio-2026/foz/foz-6.webp"
  },
  {
    "title": "Síntese",
    "desc": "Na mesma escala de cores, o recorte norte concentra mais tons de verde. Os recortes central e sul têm medianas próximas.",
    "method": "Comparação das medianas de NDVI nos três recortes.",
    "src": "assets/portfolio-2026/foz/foz-7.webp"
  }
],fmt=i=>String(i+1).padStart(2,"0");const scene=$("profile-scene"),visuals=$("profile-visuals"),targets=$("profile-targets"),index=$("profile-index");let active=-1, pinned=-1, touch=false;
function paint(){const n=works.length;const cards=[...visuals.children];cards.forEach((card,i)=>{let x=(i+.5)*100/n,angle=-60,scale=.80,shade=.86,z=i+1;if(active>=0){if(i===active){x=50;angle=0;scale=1;shade=1;z=30}else{const before=i<active;const count=before?active:n-active-1;const rank=before?i:i-active-1;x=before?5+(rank+.5)*20/Math.max(1,count):75+(rank+.5)*20/Math.max(1,count);angle=before?-67:67;scale=.71;shade=.63;z=before?i+1:n-i}}card.style.setProperty("--x",x+"%");card.style.setProperty("--ry",angle+"deg");card.style.setProperty("--scale",String(scale));card.style.setProperty("--shade",String(shade));card.style.setProperty("--z",String(z));card.classList.toggle("active",i===active)});[...targets.children].forEach((t,i)=>t.setAttribute("aria-pressed",String(i===active)));[...index.children].forEach((t,i)=>t.setAttribute("aria-current",String(i===active)));index.style.setProperty("--count",n);targets.style.setProperty("--count",n);$("profile-total").textContent=String(n).padStart(2,"0")+" PRANCHAS";$("map-count").textContent=active<0?String(n).padStart(2,"0")+" PRANCHAS":fmt(active)+" / "+String(n).padStart(2,"0");$("profile-method").hidden=active<0;if(active<0){$("work-num").textContent="FOZ DO IGUAÇU / PR";$("work-title").textContent="À margem do Paraná.";$("work-desc").textContent="Selecione uma prancha para ver a leitura da imagem e o método usado."}else{const w=works[active];$("work-num").textContent=fmt(active);$("work-title").textContent=w.title;$("work-desc").textContent=w.desc;$("work-method").textContent=w.method}}
let previewTimer;
function select(i){clearTimeout(previewTimer);if(i===active)return;active=i;paint()}function bind(t,i){
 t.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){touch=false;clearTimeout(previewTimer);previewTimer=setTimeout(()=>select(i),70)}});
 t.addEventListener('pointerleave',()=>clearTimeout(previewTimer));
 t.addEventListener('focus',()=>select(i));
 t.addEventListener('click',()=>{pinned=pinned===i?-1:i;select(pinned)});
 t.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
}
[...targets.children].forEach(bind);
[...index.children].forEach(bind);
scene.parentElement.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse'&&!touch)select(pinned)
});
function keyboard(e){if(e.key==="Escape"){pinned=-1;select(-1);return}if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();const next=active<0?0:(active+(e.key==="ArrowRight"?1:-1)+works.length)%works.length;pinned=next;select(next);const holder=e.currentTarget===index?index:targets;holder.children[next]?.focus({preventScroll:true});if(holder===index) holder.children[next]?.scrollIntoView({inline:"nearest",block:"nearest"})}targets.addEventListener("keydown",keyboard);index.addEventListener("keydown",keyboard);
// All seven original map plates are part of the page markup.
paint()})();
