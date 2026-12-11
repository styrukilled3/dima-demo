const toggle = (open) => {
  document.body.classList.toggle('is-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
};
document.querySelector('.open').addEventListener('click', () => toggle(true));
document.querySelectorAll('.close, .shade, .links a').forEach((el) => el.addEventListener('click', () => toggle(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });

const list = document.querySelector('.index');
document.getElementById('show-list').addEventListener('click', (e) => {
  const on = list.classList.toggle('show');
  e.currentTarget.textContent = on ? 'Ẩn danh sách' : 'Xem dạng danh sách';
  e.currentTarget.setAttribute('aria-expanded', String(on));
});

// băng ảnh: tự trôi, kéo được, thả tay thì trượt theo quán tính
const track = document.querySelector('.track');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const originals = track.children.length;
[...track.children].forEach((el) => {
  const copy = el.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.tabIndex = -1;
  track.appendChild(copy);
});

let offset = 0, velocity = 0, dragging = false, moved = 0, focused = false;
let startX = 0, startOffset = 0, lastX = 0, lastT = 0, prev = performance.now();
// một vòng = khoảng cách từ thẻ đầu tới bản sao của nó
const loop = () => track.children[originals].offsetLeft - track.children[0].offsetLeft;
const draw = () => {
  const half = loop();
  while (offset <= -half) offset += half;
  while (offset > 0) offset -= half;
  track.style.transform = 'translate3d(' + offset + 'px,0,0)';
};

track.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  dragging = true;
  velocity = 0;
  moved = 0;
  startX = lastX = e.clientX;
  startOffset = offset;
  lastT = performance.now();
  track.classList.add('drag');
});
track.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const now = performance.now();
  moved = Math.max(moved, Math.abs(e.clientX - startX));
  // chỉ giữ con trỏ khi thật sự kéo, để một cú bấm vẫn mở được bài
  if (moved > 6 && !track.hasPointerCapture(e.pointerId)) track.setPointerCapture(e.pointerId);
  velocity = ((e.clientX - lastX) / Math.max(1, now - lastT)) * 16;
  lastX = e.clientX;
  lastT = now;
  offset = startOffset + (e.clientX - startX);
  draw();
});
const release = () => {
  if (!dragging) return;
  dragging = false;
  if (performance.now() - lastT > 80) velocity = 0;
  track.classList.remove('drag');
};
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
track.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
track.addEventListener('dragstart', (e) => e.preventDefault());

// đi bằng bàn phím: dừng băng và đưa thẻ đang chọn vào giữa
track.addEventListener('focusin', (e) => {
  if (!e.target.matches(':focus-visible')) return;
  focused = true;
  velocity = 0;
  track.parentElement.scrollLeft = 0;
  offset = innerWidth / 2 - e.target.offsetLeft - e.target.offsetWidth / 2;
  draw();
});
track.addEventListener('focusout', () => { focused = false; });

const tick = (now) => {
  const f = Math.min(3, (now - prev) / 16.67);
  prev = now;
  if (!dragging && !focused) {
    if (Math.abs(velocity) > 0.1) {
      offset += velocity * f;
      velocity *= Math.pow(0.95, f);
    } else {
      velocity = 0;
      if (!still) offset -= 0.8 * f;
    }
    draw();
  }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
