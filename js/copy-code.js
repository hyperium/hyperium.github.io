if (navigator.clipboard) {
  document.querySelectorAll('.hyper-content pre > code').forEach(code => {
    const pre = code.parentElement;
    const panel = document.createElement('div');
    panel.className = 'code-panel';
    pre.before(panel);
    const filename = code.closest('[data-filename]')?.dataset.filename;
    if (filename) {
      const label = document.createElement('span');
      label.className = 'filename';
      label.textContent = filename;
      panel.append(label);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');
    button.setAttribute('aria-live', 'polite');
    panel.append(button, pre);
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => {
        button.textContent = 'Copy';
        button.disabled = false;
      }, 1800);
    });
  });
}
