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
  const apply = () => {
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
  };
  buttons.forEach((b) => b.addEventListener('click', () => { group = b.dataset.f; apply(); }));
  q.addEventListener('input', apply);
  apply();
}
