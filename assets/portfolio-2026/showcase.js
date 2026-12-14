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
  const reel = $('hub-reel'), toggle = $('hub-toggle');
  const labels = ['Avaliação de projetos', 'Cronômetro de arena', 'Consolidação de resultados'];
  const frames = labels.map((_, i) => {
    const frame = new Image();
    frame.dataset.file = 'assets/portfolio-2026/hub-quadro-' + i + '.webp';
    return frame;
  });
  let index = 0, timer;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() {
    clearInterval(timer);
    toggle.textContent = playing ? 'Pausar demonstração' : 'Reproduzir demonstração';
    if (document.hidden || $('sample-hub').hidden) return;
    for (const frame of frames) if (!frame.src) frame.src=frame.dataset.file;
    if (!playing) return;
    timer = setInterval(() => {
      index = (index + 1) % frames.length;
      reel.src = frames[index].src;
      reel.alt = labels[index] + ' no HUB Circuito';
    }, 2600);
  }
  toggle.onclick = () => { playing = !playing; sync(); };
  document.querySelector('.showcase').addEventListener('click', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
