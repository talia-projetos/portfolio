(() => {
  const map = document.querySelector('.tempo-map');
  const slider = map.querySelector('input');
  const buttons = document.querySelectorAll('.tempo-tools button');
  function compare() {
    map.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% de 2021 e ' + (100-slider.value) + '% de 2026');
    const labels = map.querySelectorAll('span');
    labels[0].hidden = slider.valueAsNumber < 32;
    labels[1].hidden = slider.valueAsNumber > 68;
  }
  slider.oninput = compare;
  compare();
  buttons.forEach((button,i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    map.classList.toggle('veg', i === 1);
    document.getElementById('tempo-key').hidden = i === 0;
  });
})();
