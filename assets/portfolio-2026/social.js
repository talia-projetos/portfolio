(() => {
  const drawings = [
    ['Uma folha de papel apoiada entre dois livros.', 'Apoie uma folha entre dois livros da mesma altura. O que acontece se você colocar uma moeda no centro?'],
    ['Uma ponte com duas dobras nas bordas da folha.', 'Dobre as duas bordas compridas da folha para baixo, formando abas. Mantenha a distância entre os livros.'],
    ['Uma moeda sobre a ponte de papel dobrado.', 'Coloque as moedas uma a uma no centro. Compare quantas cada versão sustenta antes de ceder. Que diferença as dobras fizeram?']
  ];
  const sketch = document.querySelector('.sketch');
  const controls = [...document.querySelectorAll('.phases button')];
  controls.forEach((button,i) => button.addEventListener('click', () => {
    controls.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    sketch.dataset.phase = i;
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
      for (const feature of map.querySelectorAll('[data-area],[data-dot]'))
        feature.classList.toggle('selected', active &&
          (feature.dataset.area || feature.dataset.dot) === place.dataset.uf);
    };
  }
})();
