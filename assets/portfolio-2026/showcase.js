(() => {
  const $ = id => document.getElementById(id);
  const choices = document.querySelectorAll('.showcase button');
  for (const button of choices) {
    button.onclick = () => {
      for (const tab of choices) {
        tab.setAttribute('aria-pressed', String(tab === button));
        $(tab.getAttribute('aria-controls')).hidden = tab !== button;
      }
    };
  }

  const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const percent = ratio => (100*ratio).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
  const plan = [
    ['Repique','mudas',2000,2.50,1350],
    ['Beneficiamento','kg',100,30,50],
    ['Organização','bandejas',400,5,210]
  ];
  const goal = plan.reduce((sum,[,,qty,price])=>sum+qty*price,0);
  const cases=[
    [17,23,'Captação','Solicitar documentação'],
    [44,60,'Margem do rio','Programar nova vistoria'],
    [67,17,'Cobertura vegetal','Enviar para análise técnica'],
    [76,74,'Recuperação','Registrar conferência']
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const players = [];
  let visible = false;
  function createReel(key, logo, title, body) {
    const panel = $('sample-' + key);
    const reel = document.createElement('div');
    reel.className = 'reel8';
    reel.innerHTML = `<div class="screen8">
      <div class="brand8"><img src="assets/portfolio-2026/media-${logo}.svg" alt=""><span>SIMULAÇÃO · DADOS FICTÍCIOS</span></div>
      <div class="line8"><span>${title}</span><span class="count8"></span></div><div class="stage11">${body}</div></div>
      `;
    panel.append(reel);
    const controls=document.createElement('div');
    controls.className='controls8';
    controls.innerHTML='<div class="steps11"></div><button class="play12" type="button"></button>';
    panel.firstElementChild.append(controls);
    return {panel, toggle:controls.lastElementChild, reel};
  }
  function player(view, size, delay, draw) {
    let index=0, playing=!motion.matches, timer;
    const steps=view.panel.querySelector('.steps11');
    for(let n=0;n<size;n++){
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent='0'+(n+1);
      btn.setAttribute('aria-label','Mostrar etapa '+(n+1));
      btn.onclick=()=>{seconds=150;index=n;playing=false;update();syncPlayer()};
      steps.append(btn);
    }
    const update = () => {
      [...steps.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      draw(index);
      const count = view.reel.querySelector('.count8');
      if(count) count.textContent = '0'+(index+1)+' / 0'+size;
    };
    let seconds=150;
    const syncPlayer = () => {
      clearInterval(timer);
      view.toggle.textContent = playing ? 'Pausar' : 'Reproduzir';
      view.toggle.classList.toggle('paused8',!playing);
      if(view.panel.hidden || document.hidden || !visible) return;
      if(!playing) return;
      let elapsed=0;
      const tick=view.panel.id==='sample-hub'?200:delay;
      timer=setInterval(()=>{
        elapsed+=tick;
        if(elapsed>=delay){
          index=(index+1)%size;elapsed=0;seconds=150;update();
        }else if(index===1 && elapsed%1000===0){
          const clock=view.reel.querySelector('.arena11 strong');
          if(clock && seconds>0){
            clock.textContent=formatTime(--seconds);
            clock.nextElementSibling.style.width=(seconds/150*100)+'%';
          }
        }
      },tick);
    };
    view.toggle.onclick=()=>{playing=!playing;syncPlayer()};
    motion.addEventListener('change',()=>{playing=!motion.matches;syncPlayer()});
    players.push(syncPlayer);
    update();
  }
  function sync(){players.forEach(update=>update())}
  const siga=createReel('siga','04','Viveiro · Medição mensal',`
    <div class="siga8">
      <div class="sum8"><b></b><span></span></div>
      <div class="bar8" aria-hidden="true"><i></i><i></i><i></i></div>
      ${plan.map(([name])=>'<div class="row8"><b>'+name+'</b><span></span><strong></strong></div>').join('')}
      <div class="foot8"></div>
    </div>`);
  const quantities = [plan.map(row=>row[4]), [2000,50,210], [2000,100,210], plan.map(row=>row[2])];
  const amounts = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
  player(siga, quantities.length, 3300, i=>{
    const root=siga.reel;
    let total=0;
    root.querySelectorAll('.row8').forEach((row,j)=>{
      const [,unit,,price]=plan[j], qty=quantities[i][j], value=qty*price;
      total+=value;
      row.querySelector('span').textContent=qty.toLocaleString('pt-BR')+' '+unit+' × '+money(price);
      row.querySelector('strong').textContent=amounts(value);
      row.classList.toggle('lit8',j===i-1);
      root.querySelectorAll('.bar8 i')[j].style.width=value/goal*100+'%';
    });
    root.querySelector('.sum8 b').textContent=percent(total/goal);
    root.querySelector('.sum8 span').textContent=amounts(total)+' de '+amounts(goal);
    root.querySelector('.foot8').textContent=total===goal?'Meta atingida · 3 atividades concluídas':'Faltam '+amounts(goal-total)+' para atingir a meta.';
  });
  const gis=createReel('gis','06','Fiscalização · Setor 01',`
    <div class="field8"><div class="report8"><b></b><span></span></div></div>
    <div class="result8"></div>`);
  const field=gis.reel.querySelector('.field8');
  const map=$('map12').content.querySelector('svg').cloneNode(true);
  map.querySelectorAll('[id]').forEach(el=>{
    const previous=el.id;
    el.id='auto-'+previous;
    map.querySelectorAll('[fill="url(#'+previous+')"]').forEach(node=>node.setAttribute('fill','url(#'+el.id+')'));
  });
  map.setAttribute('preserveAspectRatio','none');
  map.setAttribute('aria-hidden','true');
  field.prepend(map);
  const pins=cases.map(([x,y],i)=>{
    const pin=document.createElement('span');
    pin.className='pin8';
    pin.style.left=x+'%';
    pin.style.top=y+'%';
    pin.textContent='0'+(i+1);
    field.append(pin);
    return pin;
  });
  const observations=['Vazão ausente na ficha.','Solo exposto na margem.','Limite da clareira a conferir.','Plantio compatível com a ficha.'];
  player(gis,cases.length,3900,i=>{
    field.classList.toggle('right8',i===1);
    pins.forEach((pin,j)=>pin.classList.toggle('lit8',i===j));
    field.querySelector('b').textContent=cases[i][2];
    field.querySelector('.report8 span').textContent=observations[i];
    gis.reel.querySelector('.result8').textContent='→ '+cases[i][3];
  });
  const criteria=['Pesquisa','Inovação','Comunicação'];
  const scores=[8,9,7];
  const ranking=values=>[['Órbita',values.reduce((a,b)=>a+b,0)],['Lume',26],['Vetor',21]]
    .sort((a,b)=>b[1]-a[1]).map(([name,pts],i,all)=>({name,pts,rank:1+all.findIndex(x=>x[1]===pts)}));
  const formatTime=t=>[Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':');
  const hub=createReel('hub','05','Torneio de robótica','<div class="round11"></div>');
  const round=hub.reel.querySelector('.round11');
  const phases=['Avaliação do projeto','Tempo de arena','Classificação do projeto'];
  player(hub,3,4800,i=>{
    hub.reel.querySelector('.line8 span').textContent=phases[i];
    const summary=(a,b)=>'<div class="sum8"><b>'+a+'</b><span>'+b+'</span></div>';
    const foot=t=>'<div class="foot8">'+t+'</div>';
    if(i===0){
      round.innerHTML=summary('Equipe Órbita','24 / 30 pts')+criteria.map((name,j)=>
        '<div class="row8"><b>'+name+'</b><div aria-hidden="true" class="points11">'+
        Array.from({length:10},(_,k)=>'<i class="'+(k<scores[j]?'on':'')+'"></i>').join('')+
        '</div><strong>'+scores[j]+' / 10</strong></div>').join('')+foot('Três critérios de até 10 pontos cada.');
    }else if(i===1){
      round.innerHTML=summary('Equipe Órbita','Rodada 01')+
        '<div class="arena11"><span>ARENA 01</span><strong>02:30</strong><i></i></div>'+foot('Treino · O tempo de arena não altera a nota do projeto.');
    }else{
      round.innerHTML=summary('Resultado','3 equipes')+ranking(scores).map(({name,pts,rank})=>
        '<div class="row8 '+(name==='Órbita'?'lit8':'')+'"><b>'+rank+'º　'+name+'</b><strong>'+pts+' pts</strong></div>').join('')+foot('Órbita ficou a 2 pontos da primeira colocada.');
    }
  });
  document.querySelector('.showcase').addEventListener('click',sync);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('hub'));
  }else visible=true;
  sync();
})();
