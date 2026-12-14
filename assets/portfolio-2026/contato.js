(() => {
  const links = document.querySelectorAll('.contact-link');
  if (!links.length || typeof HTMLDialogElement === 'undefined' ||
      !HTMLDialogElement.prototype.showModal) return;

  const address = links[0].getAttribute('href').slice(7);
  const dialog = document.createElement('dialog');
  dialog.id = 'contact-sheet';
  dialog.setAttribute('aria-labelledby', 'contact-title');
  const arrow = links[0].querySelector('svg').outerHTML;
  dialog.innerHTML = `
    <div class="contact-inner">
      <div class="contact-heading"><span>Talia Oliveira / Contato</span>
        <button type="button" autofocus aria-label="Fechar contato">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>
      </div>
      <h2 id="contact-title">Vamos conversar<span>?</span></h2>
      <p>Escolha um assunto para abrir seu aplicativo de e-mail.</p>
      <div class="mail-topics"></div>
      <div class="mail-row"><a class="direct-mail"></a><button type="button" class="copy-mail" aria-label="Copiar e-mail">Copiar</button></div>
      <div class="mail-row"><a href="assets/portfolio-2026/talia-oliveira-cv.pdf" download>Currículo em PDF ↓</a></div><div class="mail-row"><a class="network" href="https://www.linkedin.com/in/talia-oliveira" rel="noopener noreferrer" target="_blank">LinkedIn ${arrow}</a><span role="status"></span></div>
    </div>`;
  document.body.append(dialog);
  const email = dialog.querySelector('.direct-mail');
  const status = dialog.querySelector('[role=status]');
  const copy = dialog.querySelector('.copy-mail');
  email.textContent = address;
  email.href = 'mailto:' + address;
  for (const subject of ['Oportunidade profissional', 'Consultoria ambiental', 'Educação e robótica', 'Parceria ou projeto']) {
    const topic = document.createElement('a');
    topic.href = email.href + '?subject=' + encodeURIComponent(subject);
    topic.textContent = subject;
    topic.insertAdjacentHTML('beforeend', arrow);
    dialog.querySelector('.mail-topics').append(topic);
  }
  for (const link of links) {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls',dialog.id);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      status.textContent = '';
      dialog.showModal();
    });
  }
  dialog.querySelector('.contact-heading button').onclick = () => dialog.close();
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = 'E-mail copiado';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Selecione Copiar no dispositivo';
    }
  };
})();
