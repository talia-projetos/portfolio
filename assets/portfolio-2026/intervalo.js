(() => {
  const el = key => document.getElementById('mini-'+key);
  const land = el('land'), pen = land.getContext('2d');
  const plot = (x,y,w,h,color) => {
    pen.fillStyle=color;
    pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  // Paisagem em pixel art. Cada faixa do rio é desenhada na sua profundidade.
  let seed=26;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const sky=pen.createLinearGradient(0,0,0,65);
  ['#162752','#534885','#d27189','#ffb474','#ffe5a0'].forEach((c,i)=>sky.addColorStop(i/4,c));
  plot(0,0,300,108,sky);
  for(let i=0;i<96;i++) plot(rand()*300,rand()*35,1,1,'#fff5c6a8');
  for(let y=-16;y<=16;y++){
    const r=Math.round(Math.sqrt(272-y*y));
    plot(218-r,40+y,2*r,1,y<3?'#fff4b8':'#ffda87');
  }
  for(const [x,y,w] of [[124,29,43],[153,17,24],[228,33,34],[251,22,39],[93,39,54],[186,45,20]]){
    for(let j=0;j<4;j++)plot(x+rand()*w/2,y+j,w*(.4+rand()*.6),1,j===3?'#ffce9d':'#ed9999');
  }
  for(const [x,y] of [[186,25],[193,21],[201,27]]){
    plot(x,y,2,1,'#28304d');plot(x+2,y+1,2,1,'#28304d');plot(x+4,y,2,1,'#28304d');
  }
  function ridge(points,color,trees){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1], [c,d]=points[i];
      for(let x=a;x<c;x++){
        const y=b+(d-b)*(x-a)/(c-a)-rand()*trees;
        plot(x,y,1,109-y,color);
      }
    }
  }
  ridge([[0,21],[125,28],[141,43],[163,32],[187,48],[200,45],[219,55],[243,40],[251,44],[277,28],[300,33]],'#895578',2);
  ridge([[0,23],[110,36],[126,33],[158,49],[174,45],[204,57],[229,59],[262,42],[286,40],[300,31]],'#4b476e',2);
  ridge([[0,35],[135,44],[174,55],[194,62],[219,62],[284,44],[300,47]],'#20425a',3);
  for(let j=0;j<47;j++){
    const y=62+j, t=j/46, mid=216-38*t+Math.sin(t*9-1)*t*42;
    const r=6+Math.pow(t,.9)*47;
    plot(mid-r,y,2*r,1,j<12?'#f49a87':j<26?'#927999':'#527b96');
    for(let k=0;k<6;k++)plot(mid+(rand()-.52)*r*1.7,y,rand()*r*.3+1,1,rand()>.5?'#fed09d99':'#51538499');
    plot(218+(rand()-.6)*(4+t*23),y,rand()*9+1,1,'#fff1a4aa');
    if(j>8)plot(mid-r-6,y,7,1,'#152f49');
  }
  ridge([[0,46],[88,50],[125,59],[143,71],[169,74],[185,80],[205,97],[235,110],[300,120]],'#112e43',4);
  ridge([[0,130],[208,125],[247,90],[274,64],[300,53]],'#132c43',5);
  for(let i=0;i<45;i++){
    const x=rand()<.5?rand()*132:250+rand()*50;
    const y=x<150?81:99-(x-250)*.4;
    const h=10+rand()*24;
    plot(x,y-h,1,h,'#10253b');
    for(let j=0;j<6;j++)plot(x-j*.8,y-h+j*h/8,1+j*1.6,2+j*.8,'#10253b');
  }
  ridge([[0,74],[118,81],[164,91],[208,113],[232,113],[270,90],[300,88]],'#0a2034',4);
  for(let i=0;i<80;i++)plot(rand()*300,87+rand()*21,1,1,'#ffd16e7a');

  const host=land.closest('.art'), canvas=el('play'), ctx=canvas.getContext('2d');
  const launch=el('open'), close=el('exit'), pause=el('pause'), start=el('start');
  const cols=30, rows=11, cell=48, key='talia-snake-best';
  let body,food,dir,queue,timer,points,best=0,state='off',origin;
  try{best=Number(localStorage.getItem(key))||0}catch{}
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#061e34db';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#d2fff12e';
    for(let x=1;x<cols;x++)for(let y=1;y<rows;y++)ctx.fillRect(x*cell-2,y*cell-2,4,4);
    if(food){
      ctx.fillStyle='#ffcf55';
      ctx.fillRect(food.x*cell+6,food.y*cell+6,36,36);
      ctx.fillStyle='#fff2ae';ctx.fillRect(food.x*cell+10,food.y*cell+10,10,9);
    }
    body.forEach(({x,y},i)=>{
      ctx.fillStyle=i?'#78ddb5':'#d2ffbd';
      ctx.fillRect(x*cell+2,y*cell+2,44,44);
      if(!i){
        ctx.fillStyle='#0b3242';
        for(const side of [-1,1])ctx.fillRect(x*cell+20+dir.x*9+dir.y*side*10,y*cell+20+dir.y*9+dir.x*side*10,8,8);
      }
    });
    el('path').textContent=points+(points===1?' pt':' pts');
    el('high').textContent='Recorde '+best;
  }
  function reset(){
    points=0;dir={x:1,y:0};queue=[];
    body=[9,8,7,6].map(x=>({x,y:5}));food={x:16,y:5};draw();
  }
  function stop(mode){
    clearTimeout(timer);state=mode;
    pause.hidden=mode!=='running'&&mode!=='paused';
    pause.classList.toggle('resume9',mode==='paused');
    pause.setAttribute('aria-label',mode==='paused'?'Continuar partida':'Pausar partida');
    start.hidden=mode==='running'||mode==='off';
    if(!start.hidden){
      start.firstElementChild.textContent={ready:'Jogar',paused:'Continuar',lost:'Jogar de novo',won:'Você venceu! Jogar de novo'}[mode];
      start.lastElementChild.textContent=mode==='lost'?points+(points===1?' pt':' pts')+' · Toque para repetir':'Setas, WASD ou deslize';
    }
  }
  function tick(){
    if(state!=='running')return;
    dir=queue.shift()||dir;
    const next={x:body[0].x+dir.x,y:body[0].y+dir.y};
    const eats=food.x===next.x && food.y===next.y;
    const occupied=(a,b)=>a.x===b.x&&a.y===b.y;
    if(next.x<0||next.x>=cols||next.y<0||next.y>=rows||body.slice(0,eats?body.length:-1).some(s=>occupied(next,s))){
      stop('lost');return;
    }
    body.unshift(next);
    if(eats){
      points++;
      best=Math.max(points,best);
      try{localStorage.setItem(key,String(best))}catch{}
      const free=[];
      for(let x=0;x<cols;x++)for(let y=0;y<rows;y++)if(!body.some(s=>occupied({x,y},s)))free.push({x,y});
      food=free[Math.floor(Math.random()*free.length)];
      if(!food){draw();stop('won');return}
    }else body.pop();
    draw();timer=setTimeout(tick,Math.max(85,205-5*points));
  }
  function run(){
    if(state==='lost'||state==='won')reset();
    stop('running');canvas.focus({preventScroll:true});timer=setTimeout(tick,220);
  }
  function turn(x,y){
    if(state==='ready')run();
    const last=queue[queue.length-1]||dir;
    if(state==='running'&&queue.length<2&&x*last.x+y*last.y===0)queue.push({x,y});
  }
  // Distingue um toque curto de um gesto de troca de prévia.
  let tap;
  host.addEventListener('pointerdown', e=>{
    const button=e.target.closest('button');
    if(button && e.isPrimary && e.pointerType==='touch')tap={button,x:e.clientX,y:e.clientY};
  });
  host.addEventListener('pointercancel',()=>tap=null);
  host.addEventListener('pointerup', e=>{
    if(!tap || e.pointerType!=='touch' || !e.isPrimary)return;
    const {button,x,y}=tap;
    tap=null;
    if(Math.hypot(e.clientX-x,e.clientY-y)<12)button.click();
  });
  host.addEventListener('click', e=>{
    if(e.pointerType==='touch' && e.detail>0)e.stopImmediatePropagation();
  },true);
  launch.onclick=()=>{
    launch.hidden=true;
    canvas.hidden=close.hidden=false;
    reset();stop('ready');start.focus({preventScroll:true});
  };
  function exit(focus){
    stop('off');origin=null;
    launch.hidden=false;canvas.hidden=close.hidden=true;
    el('path').textContent='talia / portfolio.js';el('high').textContent='v.26';
    if(focus)launch.focus({preventScroll:true});
  }
  close.onclick=()=>exit(true);start.onclick=run;
  pause.onclick=()=>state==='paused'?run():stop('paused');
  const moves={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  host.addEventListener('keydown',e=>{
    if(state==='off'||e.ctrlKey||e.metaKey||e.altKey)return;
    const move=moves[e.key.toLowerCase()];
    if(move){e.preventDefault();turn(...move)}
    if(e.key==='Escape'){e.preventDefault();exit(true)}
    if(e.target===canvas&&[' ','Enter'].includes(e.key)){
      e.preventDefault();if(e.repeat)return;
      if(state==='running')stop('paused');else run();
    }
  });
  document.querySelector('.item[data-key="software"]').addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'&&state==='off'){e.preventDefault();launch.focus()}
  });
  canvas.onpointerdown=e=>{origin=e;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointercancel=()=>origin=null;
  canvas.onpointerup=e=>{
    if(!origin)return;
    let dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY;
    origin=null;
    if(Math.hypot(dx,dy)<8){
      const rect=canvas.getBoundingClientRect();
      dx=e.clientX-rect.left-(body[0].x+.5)*rect.width/cols;
      dy=e.clientY-rect.top-(body[0].y+.5)*rect.height/rows;
    }
    if(Math.abs(dx)>Math.abs(dy))turn(Math.sign(dx),0);else turn(0,Math.sign(dy));
  };
  function suspend(){if(state==='running')stop('paused')}
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  new MutationObserver(()=>{if(!host.classList.contains('active')&&state!=='off')exit(false)}).observe(host,{attributes:true,attributeFilter:['class']});
})();
