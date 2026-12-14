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
  const shift = document.querySelector('.shift');
  const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const percent = ratio => (100*ratio).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
  const plan = [
    ['Repique','mudas',2000,2.50,1350],
    ['Beneficiamento','kg',100,30,50],
    ['Organização','bandejas',400,5,210]
  ];
  const goal = plan.reduce((sum,[,,qty,price])=>sum+qty*price,0);
  $('target6').textContent=money(goal);
  plan.forEach(([label,unit,qty,price,done],i)=>{
    const row=document.createElement('div');
    row.className='activity6';
    row.innerHTML='<div><b>'+label+'</b><small>'+qty+' '+unit+' × '+money(price)+' · '+percent(qty*price/goal)+' da meta</small></div>'+
      '<label>Feito ('+unit+')<input type="number" min="0" max="999999" step="'+(unit==='kg'?'0.01':'1')+'" required aria-label="'+label+' em '+unit+'" value="'+done+'"></label><div class="sub6"></div>';
    $('activities6').append(row);
  });
  function updateShift(){
    let actual=0, valid=true;
    shift.querySelectorAll('.activity6').forEach((row,i)=>{
      const input=row.querySelector('input'), sub=row.querySelector('.sub6');
      input.setAttribute('aria-invalid',String(!input.validity.valid));
      if(!input.validity.valid){
        valid=false;
        sub.textContent=i===1?'Use 0 a 999999, até 2 decimais.':'Use um inteiro de 0 a 999999.';
        return;
      }
      const amount=input.valueAsNumber*plan[i][3];
      actual+=amount;
      sub.innerHTML='<b>'+money(amount)+'</b><small>'+percent(amount/goal)+' da meta · '+percent(input.valueAsNumber/plan[i][2])+' da tarefa</small>';
    });
    $('actual6').textContent=valid?money(actual):'—';
    $('balance6').innerHTML=valid?(actual>goal?'Acima da meta':'Saldo a executar')+'<b>'+money(Math.abs(goal-actual))+'</b>':'Verifique os campos';
    shift.querySelector('progress').value=valid?Math.min(100,100*actual/goal):0;
    $('pct6').textContent=valid?percent(actual/goal):'—';
    shift.querySelector('output').textContent=valid?money(actual)+' de '+money(goal)+' · '+percent(actual/goal)+' da meta':'Corrija a quantidade para recalcular.';
  }
  shift.oninput=updateShift;
  shift.onreset=()=>requestAnimationFrame(updateShift);
  shift.onsubmit=e=>e.preventDefault();
  updateShift();

  const cases=[
    [17,23,'Captação','Tubulação junto ao curso de água.','A ficha recebida não informa a vazão.'],
    [44,60,'Margem do rio','Trecho com solo exposto e marcas de passagem.','A fotografia anterior foi feita em outro ponto.'],
    [67,17,'Cobertura vegetal','Clareira observada no limite do talhão.','O croqui fornecido não permite comparar os perímetros.'],
    [76,74,'Recuperação','Mudas identificadas em linhas de plantio.','O registro de plantio coincide com o setor vistoriado.']
  ];
  const saved=new Map(), pick=$('action6'), save=$('save6');
  let current=0;
  function showCase(i){
    current=i;
    const [,,name,obs,doc]=cases[i];
    document.querySelectorAll('[data-case]').forEach(b=>{
      b.setAttribute('aria-pressed',String(Number(b.dataset.case)===i));
      b.classList.toggle('recorded',saved.has(Number(b.dataset.case)));
    });
    $('case6').textContent='P0'+(i+1)+' · '+name;
    $('obs6').textContent='Campo · '+obs;
    $('doc6').textContent='Documentação · '+doc;
    pick.value=saved.get(i)||'';
    save.disabled=true;
    $('result6').textContent=pick.value?'Registrado · '+pick.value:'Aguardando encaminhamento';
    $('total6').textContent=saved.size+' de 4 pontos com encaminhamento';
  }
  cases.forEach(([x,y,name],i)=>{
    for(const parent of [$('sample-points'),document.querySelector('.route6')]){
      const b=document.createElement('button');
      b.type='button'; b.dataset.case=i;
      b.textContent='0'+(i+1);
      b.style.left=x+'%';b.style.top=y+'%';
      b.setAttribute('aria-label','Ponto 0'+(i+1)+' · '+name);
      b.onclick=()=>showCase(i);
      parent.append(b);
    }
  });
  pick.onchange=()=>{save.disabled=!pick.value||pick.value===saved.get(current)};
  save.onclick=()=>{saved.set(current,pick.value);showCase(current)};
  $('clear6').onclick=()=>{
    saved.clear();
    document.querySelectorAll('.layers input').forEach(input=>{input.checked=true;input.onchange()});
    showCase(0);
  };
  showCase(0);
  for (const input of document.querySelectorAll('.layers input')) {
    input.onchange = () => $(input.getAttribute('aria-controls')).style.display = input.checked ? '' : 'none';
    input.onchange();
  }
  // Os quadros automáticos são independentes da edição manual.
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
      <div class="controls8"><button type="button"></button><button type="button">Experimentar</button></div>`;
    panel.append(reel);
    const back = document.createElement('button');
    back.className = 'return8';
    back.type = 'button';
    back.textContent = '← Voltar à demonstração';
    panel.querySelector('div').after(back);
    const [toggle, manual] = reel.querySelectorAll('button');
    manual.onclick = () => {
      panel.classList.add('manual8');
      sync();
      back.focus();
    };
    back.onclick = () => {
      panel.classList.remove('manual8');
      sync();
      manual.focus();
    };
    return {panel, toggle, reel};
  }
  function player(view, size, delay, draw) {
    let index=0, playing=!motion.matches, timer;
    const steps=document.createElement('div');
    steps.className='steps11';
    view.panel.firstElementChild.append(steps);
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
      if(view.panel.hidden || view.panel.classList.contains('manual8') || document.hidden || !visible) return;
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
  const map=document.querySelector('.map6 svg').cloneNode(true);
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
    gis.reel.querySelector('.result8').textContent='→ '+pick.options[i+1].text;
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
  const inputs=criteria.map((name,j)=>{
    const label=document.createElement('label');
    label.innerHTML=name+'<output></output><input type="range" min="0" max="10" value="'+scores[j]+'" aria-label="'+name+'">';
    $('rubric').append(label);
    const input=label.querySelector('input');
    input.oninput=refresh;
    return input;
  });
  function refresh(){
    const values=inputs.map(input=>{
      input.previousElementSibling.value=input.value+' / 10';
      return +input.value;
    });
    $('standings').innerHTML=ranking(values).map(({name,pts,rank})=>
      '<div class="rank11 '+(name==='Órbita'?'lit8':'')+'">'+rank+'º '+name+'<b>'+pts+' pts</b></div>').join('');
  }
  refresh();
  $('defaults').onclick=()=>{inputs.forEach((el,i)=>el.value=scores[i]);refresh()};
  let remaining=150,interval;
  function stop(){
    clearInterval(interval);
    interval=null;
    $('start11').textContent=remaining===150?'Iniciar':remaining?'Continuar':'Repetir';
  }
  $('start11').onclick=()=>{
    if(interval){stop();return}
    if(!remaining)remaining=150;
    $('clock').textContent=formatTime(remaining);
    const end=performance.now()+remaining*1000;
    $('start11').textContent='Pausar';
    interval=setInterval(()=>{
      remaining=Math.max(0,Math.ceil((end-performance.now())/1000));
      $('clock').textContent=formatTime(remaining);
      if(!remaining)stop();
    },150);
  };
  $('reset11').onclick=()=>{remaining=150;stop();$('clock').textContent=formatTime(150)};
  hub.panel.querySelector('.return8').addEventListener('click',stop);
  choices.forEach(btn=>btn.addEventListener('click',()=>{if(hub.panel.hidden)stop()}));
  document.querySelector('.showcase').addEventListener('click',sync);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('hub'));
  }else visible=true;
  sync();
})();
