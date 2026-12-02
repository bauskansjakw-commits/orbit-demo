// Тема
const root = document.documentElement;
try {
  const saved = localStorage.getItem('theme');
  if (saved) root.dataset.theme = saved;
} catch (e) {}
document.getElementById('themeBtn').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// Шапка при прокрутке и мобильное меню
const nav = document.getElementById('nav');
const navLinks = document.getElementById('navLinks');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });
document.getElementById('burger').addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.addEventListener('click', () => navLinks.classList.remove('open'));

// Появление блоков при прокрутке
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 3) * 80}ms`;
  io.observe(el);
});

// Счётчики в блоке статистики
const counters = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target.querySelector('b');
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toLocaleString('ru-RU', {
        minimumFractionDigits: dec, maximumFractionDigits: dec,
      });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counters.unobserve(e.target);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat').forEach((s) => counters.observe(s));

// Переключатель цен: месяц / год
const toggle = document.getElementById('billToggle');
toggle.addEventListener('click', () => {
  toggle.classList.toggle('on');
  const yearly = toggle.classList.contains('on');
  document.querySelectorAll('.price b[data-month]').forEach((b) => {
    b.textContent = yearly ? b.dataset.year : b.dataset.month;
  });
});

// Таймер фокуса
const ringFg = document.getElementById('ringFg');
const timeText = document.getElementById('timeText');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const CIRC = 2 * Math.PI * 52;
ringFg.style.strokeDasharray = CIRC;

let total = 25 * 60;
let left = total;
let timerId = null;

function render() {
  const m = String(Math.floor(left / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  timeText.textContent = `${m}:${s}`;
  ringFg.style.strokeDashoffset = CIRC * (1 - left / total);
}
function stop() {
  clearInterval(timerId);
  timerId = null;
  startBtn.textContent = 'Старт';
}
function start() {
  if (timerId) { stop(); return; }
  startBtn.textContent = 'Пауза';
  timerId = setInterval(() => {
    left -= 1;
    render();
    if (left <= 0) {
      stop();
      timeText.textContent = 'Готово!';
    }
  }, 1000);
}
function reset() {
  stop();
  left = total;
  render();
}

startBtn.addEventListener('click', start);
resetBtn.addEventListener('click', reset);
document.getElementById('modeChips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active');
  total = parseInt(chip.dataset.min, 10) * 60;
  reset();
});
render();