(() => {
  const el = id => document.getElementById(id);
  const buttons = document.querySelectorAll('.foz-options button');
  const slider = el('foz-cut');
  function reveal() {
    el('foz-map').style.setProperty('--cut', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% cor natural, ' + (100 - slider.value) + '% NDVI');
  }
  slider.addEventListener('input', reveal);
  reveal();
  const areas = ['Norte','Centro','Sul'];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const i = Number(button.dataset.zone);
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      el('foz-sector').textContent = 'ABC'[i] + ' / ' + areas[i];
      for (const [id, file, name] of [['foz-photo','cor','Cor natural'],['foz-index','indice','NDVI']]) {
        el(id).src = 'assets/portfolio-2026/foz/' + file + '-' + i + '.webp';
        el(id).alt = name + ' do recorte ' + areas[i].toLowerCase();
      }
    });
  }
})();
