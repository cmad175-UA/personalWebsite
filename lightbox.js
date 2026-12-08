// Click a gallery image to view it larger in a popup.
// Close: click the background, the × button, or press Esc. Arrow keys / buttons switch images.
(function () {
  const images = () => Array.from(document.querySelectorAll('.gallery img'));
  if (!images().length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = `
    <button class="lb-close" aria-label="Close">×</button>
    <button class="lb-prev" aria-label="Previous image">‹</button>
    <figure><img alt="" /><figcaption></figcaption></figure>
    <button class="lb-next" aria-label="Next image">›</button>`;
  document.body.appendChild(box);

  const bigImg = box.querySelector('img');
  const caption = box.querySelector('figcaption');
  let current = 0;

  function show(i) {
    const list = images();
    current = (i + list.length) % list.length;
    const img = list[current];
    bigImg.src = img.src;
    bigImg.alt = img.alt;
    const cap = img.closest('figure')?.querySelector('figcaption');
    caption.textContent = cap ? cap.textContent : '';
    box.classList.toggle('single', list.length < 2);
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    box.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', e => {
    const img = e.target.closest('.gallery img');
    if (img) show(images().indexOf(img));
  });
  box.addEventListener('click', e => {
    if (e.target.closest('.lb-prev')) show(current - 1);
    else if (e.target.closest('.lb-next')) show(current + 1);
    else if (e.target === box || e.target.closest('.lb-close')) close();
  });
  document.addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();
