const $ = (s) => document.querySelector(s);
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
document.querySelectorAll('.rv').forEach((el) => io.observe(el));
const m = $('#menu'),
  L = $('#links');
m.onclick = () => {
  const o = L.classList.toggle('open');
  m.setAttribute('aria-expanded', o);
  m.textContent = o ? 'Close' : 'Menu';
};
L.querySelectorAll('a').forEach(
  (a) =>
    (a.onclick = () => {
      L.classList.remove('open');
      m.setAttribute('aria-expanded', false);
      m.textContent = 'Menu';
    }),
);
document.querySelectorAll('[data-s]').forEach(
  (b) =>
    (b.onclick = () => {
      const s = document.getElementById(b.dataset.s);
      s.scrollBy({ left: +b.dataset.d * s.clientWidth * 0.8, behavior: 'smooth' });
    }),
);
document.querySelectorAll('[data-pkg]').forEach((a) =>
  a.addEventListener('click', () => {
    $('#bp').value = a.dataset.pkg;
  }),
);
const d = $('#dlg');
document.querySelectorAll('[data-try]').forEach(
  (b) =>
    (b.onclick = () => {
      const f = $('#fr');
      if (!f.hasAttribute('src')) f.src = 'fairy.html';
      d.showModal();
    }),
);
$('#cls').onclick = () => d.close();
$('#bk').onsubmit = (e) => {
  e.preventDefault();
  const t = `Hello D'Posh, I'm ${$('#bn').value}. I'm planning a ${$('#bt').value.toLowerCase()} on ${$('#bd').value} in ${$('#bc').value}, ${$('#bg').value.toLowerCase()} guests. Package: ${$('#bp').value}. Is the date available?`;
  location.href = 'https://wa.me/2349026664191?text=' + encodeURIComponent(t);
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const S = $('#snow');
  for (let i = 0; i < 40; i++) {
    const f = document.createElement('i');
    f.className = 'flake';
    const z = 2 + Math.random() * 4;
    f.style.cssText = `left:${Math.random() * 100}%;width:${z}px;height:${z}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;--dx:${(Math.random() - 0.5) * 80}px`;
    S.appendChild(f);
  }
}
