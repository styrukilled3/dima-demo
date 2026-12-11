document.documentElement.classList.add('js');
document.getElementById('burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));

const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}));
document.querySelectorAll('.rv').forEach((el) => io.observe(el));

// lọc tour theo nhóm và từ khoá không dấu
const list = document.getElementById('list');
if (list) {
  const fold = (s) => s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = document.getElementById('q');
  const buttons = [...document.querySelectorAll('.chips button')];
  const params = new URLSearchParams(location.search);
  let group = params.get('nhom') || '';
  q.value = params.get('tim') || '';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.22,1,.36,1)';
  const chips = document.querySelector('.chips');
  const ink = document.createElement('span');
  ink.className = 'ink';
  chips.appendChild(ink);
  chips.classList.add('has-ink');
  const moveInk = () => {
    const b = buttons.find((x) => x.dataset.f === group);
    ink.style.opacity = b ? 1 : 0;
    if (!b) return;
    ink.style.width = b.offsetWidth + 'px';
    ink.style.height = b.offsetHeight + 'px';
    ink.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
  };
  addEventListener('resize', moveInk);
  document.fonts.ready.then(moveInk);
  const onScreen = (r) => r.bottom > -100 && r.top < innerHeight + 100;
  const apply = (animate) => {
    // ghi vị trí cũ để thẻ còn lại trượt về chỗ mới
    const before = new Map();
    if (animate && !still) {
      for (const c of list.children) {
        if (c.hidden) continue;
        const r = c.getBoundingClientRect();
        if (onScreen(r)) before.set(c, r);
      }
    }
    // khớp từ đầu từ, để "Úc" không dính "Đức"
    const norm = (s) => ' ' + fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const words = norm(q.value);
    let n = 0;
    for (const c of list.children) {
      const ok = (!group || c.dataset.g === group || c.dataset.s === group) && norm(c.dataset.k).includes(words);
      c.hidden = !ok;
      if (ok) n += 1;
    }
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === group)));
    document.getElementById('count').textContent = n ? n + ' tour' : 'Không thấy tour nào. Thử từ khác hoặc chọn Tất cả.';
    moveInk();
    if (!animate || still) return;
    let k = 0;
    for (const c of list.children) {
      if (c.hidden) continue;
      c.getAnimations().forEach((a) => a.cancel());
      const r = c.getBoundingClientRect();
      if (!onScreen(r)) continue;
      const old = before.get(c);
      if (old) {
        const dx = old.left - r.left;
        const dy = old.top - r.top;
        if (dx || dy) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 600, easing: ease });
      } else {
        c.animate([{ opacity: 0, transform: 'translateY(28px) scale(.95)' }, { opacity: 1, transform: 'none' }],
          { duration: 600, delay: Math.min(k++, 11) * 45, easing: ease, fill: 'backwards' });
      }
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => { group = b.dataset.f; apply(true); }));
  q.addEventListener('input', () => apply(true));
  apply(false);
}

// đặt tên cho ảnh của thẻ vừa bấm để trình duyệt biến nó thành ảnh đầu trang tour
document.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const ph = card.querySelector('.ph');
  if (!ph) return;
  document.querySelectorAll('.ph, .banner').forEach((el) => { el.style.viewTransitionName = 'none'; });
  ph.style.viewTransitionName = 'hero';
});
addEventListener('pageshow', () => document.querySelectorAll('.banner').forEach((el) => { el.style.viewTransitionName = ''; }));
