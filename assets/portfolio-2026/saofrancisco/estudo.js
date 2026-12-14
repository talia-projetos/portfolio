(() => {
  const section = document.getElementById('sao-francisco');
  const map = section.querySelector('.sf-map');
  const [, nir, water] = map.querySelectorAll('img');
  const views = section.querySelectorAll('.sf-views button');
  const caption = section.querySelector('.sf-text p');
  const notes = [
    caption.textContent,
    'A vegetação aparece em vermelho e o rio fica quase preto. Observe a faixa vermelha na ilha e compare seu contorno com o das quadras urbanas.',
    'O ciano marca os pixels com sinal compatível com água. Mova o controle e acompanhe a borda da ilha à direita da ponte.',
  ];
  const range = section.querySelector('input');
  const tune = section.querySelector('.sf-tune');
  const rows = section.querySelectorAll('tbody tr');
  function updateWater() {
    const i = range.valueAsNumber;
    const [limit, count] = rows[i].cells;
    const area = Number(count.textContent.replace('.', '')) / 10000;
    water.src = 'assets/portfolio-2026/saofrancisco/agua' + i + '.webp';
    range.setAttribute('aria-valuetext', limit.textContent.replace('>', 'Maior que'));
    tune.querySelector('output').textContent = 'NDWI ' + limit.textContent + ' · ' +
      area.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' km²';
  }
  range.addEventListener('input', updateWater);
  updateWater();
  views.forEach((button, i) => button.addEventListener('click', () => {
    views.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    map.dataset.view = i;
    nir.hidden = i !== 1;
    water.hidden = tune.hidden = i !== 2;
    caption.textContent = notes[i];
  }));
})();
