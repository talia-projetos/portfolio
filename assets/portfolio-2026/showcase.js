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
  const reel = $('hub-reel'), toggle = $('hub-toggle');
  const labels = ['Avaliação de projetos', 'Cronômetro de arena', 'Consolidação de resultados'];
  const frames = labels.map((_, i) => {
    const frame = new Image();
    frame.src = 'assets/portfolio-2026/hub-quadro-' + i + '.webp';
    return frame;
  });
  let index = 0, timer;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() {
    clearInterval(timer);
    toggle.textContent = playing ? 'Pausar demonstração' : 'Reproduzir demonstração';
    if (!playing || document.hidden || $('sample-hub').hidden) return;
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
