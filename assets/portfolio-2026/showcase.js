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
  function updateShift() {
    const count = shift.querySelectorAll('input:checked').length;
    shift.querySelector('progress').value = count;
    shift.querySelector('output').textContent = count + ' de 3 atividades concluídas';
  }
  shift.onchange = updateShift;
  updateShift();
  for (const input of document.querySelectorAll('.layers input')) {
    input.onchange = () => $(input.getAttribute('aria-controls')).style.display = input.checked ? '' : 'none';
    input.onchange();
  }
  const reel = $('hub-reel'), frame = $('hub-frame'), toggle = $('hub-toggle');
  function pauseMedia() {
    frame.getContext('2d').drawImage(reel, 0, 0);
    frame.hidden = false;
    reel.hidden = true;
    toggle.textContent = 'Reproduzir demonstração';
  }
  function ready() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) pauseMedia();
    toggle.onclick = () => {
      if (!reel.hidden) return pauseMedia();
      frame.hidden = true;
      reel.hidden = false;
      toggle.textContent = 'Pausar demonstração';
    };
  }
  if (reel.complete && reel.naturalWidth) ready();
  else reel.addEventListener('load', ready, {once:true});
})();
