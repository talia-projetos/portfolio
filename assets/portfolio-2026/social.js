(() => {
  const drawings = [
    ['Uma folha de papel apoiada entre dois livros.', 'Apoie uma folha entre dois livros da mesma altura. O que acontece se você colocar uma moeda no centro?'],
    ['Uma folha dobrada em U invertido, com duas abas finas e espaço aberto por baixo.', 'Dobre as duas bordas compridas para baixo, formando um U invertido. Apoie as abas nos livros, sem mudar a distância entre eles.'],
    ['Uma moeda sobre a ponte de papel dobrado.', 'Coloque as moedas uma a uma no centro. Compare quantas cada versão sustenta antes de ceder. Que diferença as dobras fizeram?']
  ];
  const sketch = document.querySelector('.sketch');
  const controls = [...document.querySelectorAll('.phases button')];
  // Projeção oblíqua da folha. As abas giram em torno dos dois vincos.
  const part = id => sketch.querySelector('#'+id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let fold=0, load=0, frame;
  function drawPaper(){
    const angle=fold*1.36;
    const reach=18*Math.cos(angle), drop=18*Math.sin(angle);
    const bend=22*(1-fold)**2+5*load;
    const points=[
      [77-.62*reach,136+.36*reach+drop],
      [77,136],
      [131,105],
      [131+.62*reach,105-.36*reach+drop]
    ].map(([x,y])=>[x,y-drop]);
    const right=([x,y])=>[x+268,y];
    function line(a,b){
      return 'Q'+((a[0]+b[0])/2)+' '+(a[1]+bend)+' '+b.join(' ');
    }
    function panel(id,a,b){
      part(id).setAttribute('d','M'+a.join(' ')+line(a,right(a))+'L'+right(b).join(' ')+line(right(b),b)+'Z');
    }
    const [near,front,back,far]=points;
    panel('rear8',back,far);
    panel('deck8',front,back);
    panel('front8',near,front);
    part('front8').setAttribute('fill',fold<.05?'#fffdf7':'url(#lip8)');
    part('rear8').setAttribute('fill',fold<.05?'#fffdf7':'#90b2a6');
    for(const id of ["deck8","front8","rear8"])part(id).setAttribute("stroke-width",.6+fold*.9);
    part('edge8').setAttribute('d','M'+points.map(p=>right(p).join(' ')).join('L'));
    part('creases8').setAttribute('d',[front,back].map(p=>'M'+p.join(' ')+line(p,right(p))).join(''));
    part('creases8').setAttribute('opacity',1-fold);
    part('cross8').setAttribute('d','M'+(198-reach*1.4)+' '+(47+drop*1.42)+'L198 47H278L'+(278+reach*1.4)+' '+(47+drop*1.42));
    part('arrows8').setAttribute('opacity',fold);
    for(const id of ['profile8','legend8'])part(id).setAttribute('opacity',1-load);
    part('load8').setAttribute('opacity',load);
    part('load8').setAttribute('transform','translate(0 '+(120.5-drop+bend/2-33*(1-load))+')');
  }
  function animatePaper(i){
    cancelAnimationFrame(frame);
    const a=fold,b=load,target=i?1:0,weight=i===2?1:0;
    const start=performance.now();
    function animate(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/950);
      const ease=x=>x*x*(3-2*x);
      fold=a+(target-a)*ease(t);
      load=b+(weight-b)*ease(weight?Math.max(0,2*t-1):Math.min(1,2*t));
      drawPaper();
      if(t<1)frame=requestAnimationFrame(animate);
    }
    animate(start);
  }
  drawPaper();
  controls.forEach((button,i) => button.addEventListener('click', () => {
    controls.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    sketch.dataset.phase = i;
    animatePaper(i);
    sketch.querySelector('svg').setAttribute('aria-label',drawings[i][0]);
    document.querySelector('#challenge-tip').textContent = drawings[i][1];
  }));
  for (const gallery of document.querySelectorAll('.folio')) {
    const frames = [...gallery.querySelectorAll('figure')];
    const pager = gallery.querySelector('.pager');
    if (frames.length < 2) continue;
    pager.hidden = false;
    let index=0,origin;
    function move(delta) {
      index=(index+delta+frames.length)%frames.length;
      frames.forEach((photo,i)=>photo.hidden=i!==index);
      pager.querySelector('output').textContent=(index+1)+' / '+frames.length;
    }
    pager.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
    gallery.addEventListener('keydown',e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    });
    gallery.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
    gallery.addEventListener('touchend',e=>{
      if(!origin)return;
      const dx=e.changedTouches[0].clientX-origin.clientX;
      const dy=e.changedTouches[0].clientY-origin.clientY;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx<0?1:-1);
      origin=null;
    },{passive:true});
  }
})();

(() => {
  const map = document.querySelector('.fll-locator');
  if (!map) return;
  const places = map.querySelectorAll('[data-uf]');
  for (const place of places) {
    place.onclick = () => {
      const active = place.getAttribute('aria-pressed') !== 'true';
      for (const item of places)
        item.setAttribute('aria-pressed', String(active && item === place));
      for (const feature of map.querySelectorAll('[data-area]'))
        feature.classList.toggle('selected', active &&
          feature.dataset.area === place.dataset.uf);
    };
  }
})();
