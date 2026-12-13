(() => {
 const root=document.getElementById('interface');
 const preview=root.querySelector('.painel');
 const run=root.querySelector('#run-css'), status=root.querySelector('#dev-status');
 const fields=[...root.querySelectorAll('select')];
 const keys=['cor','tema','colunas','raio','espaço'];
 let timer,step=0;
 function refresh(){
   fields.forEach((el,i)=>preview.style.setProperty('--'+keys[i],el.value));
   preview.dataset.theme=fields[1].value;
   status.textContent=fields.some(f=>f.selectedIndex)?'Atualizada':'Original';
 }
 function stop(){
   clearTimeout(timer);timer=null;run.textContent='Animar mudanças';
   fields.forEach(el=>el.parentElement.classList.remove('editing'));
 }
 function reset(){stop();fields.forEach(el=>el.selectedIndex=0);refresh()}
 function advance(){
   fields.forEach(el=>el.parentElement.classList.remove('editing'));
   if(step===fields.length){stop();return}
   const field=fields[step++];
   field.parentElement.classList.add('editing');
   field.selectedIndex=1;
   refresh();
   status.textContent='Alteração '+step+' de '+fields.length;
   timer=setTimeout(advance,1450);
 }
 run.onclick=()=>{
   if(timer){stop();refresh();return}
   reset();step=0;run.textContent='Parar animação';advance();
 };
 root.querySelector('#reset-css').onclick=reset;
 for(const field of fields){
   field.onpointerdown=()=>{stop();refresh()};
   field.onchange=()=>{stop();refresh()};
 }
 if(location.hash==='#hub-simulacao')location.replace('#interface');
 refresh();
})();
