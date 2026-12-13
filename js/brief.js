// Бриф: подключаемся к общему состоянию, не создавая второе хранилище.
import { updateState, subscribe } from './app.js';
import { DEFAULT_STATE } from './state.js';

const brief = document.getElementById('brief');
if (brief) {
  const nameInput = document.getElementById('brief-name-input');
  const sloganInput = document.getElementById('brief-slogan-input');
  const options = [...brief.querySelectorAll('[data-brief-slogan]')];
  const nameError = document.getElementById('brief-name-error');
  const sloganError = document.getElementById('brief-slogan-error');
  let editing = null;

  function setText(id, value, animate = false) {
    const el = document.getElementById(id);
    if (!el || el.textContent === value) return;
    el.textContent = value;
    if (animate) {
      el.classList.remove('brief-changed');
      void el.offsetWidth;
      el.classList.add('brief-changed');
    }
  }

  function validate(input, error) {
    const valid = input.value.trim().length > 0;
    input.setAttribute('aria-invalid', String(!valid));
    error.textContent = valid ? '' : (input === nameInput ? 'Введите название бренда.' : 'Введите слоган.');
    return valid;
  }

  function bindInput(input, error, key) {
    input.addEventListener('input', () => {
      editing = key;
      if (validate(input, error)) updateState({ [key]: input.value.trim() });
      editing = null;
    });
  }

  if (nameInput && sloganInput) {
    bindInput(nameInput, nameError, 'name');
    bindInput(sloganInput, sloganError, 'slogan');
    options.forEach(button => button.addEventListener('click', () => {
      updateState({ slogan: button.dataset.briefSlogan });
    }));
    document.getElementById('brief-reset')?.addEventListener('click', () => {
      updateState({ name: DEFAULT_STATE.name, slogan: DEFAULT_STATE.slogan });
    });

    // Состояние обновляется также при сбросе и изменениях в других разделах.
    subscribe(state => {
      const name = state.name.trim() || DEFAULT_STATE.name;
      const slogan = state.slogan.trim() || DEFAULT_STATE.slogan;
      if (editing !== 'name') nameInput.value = name;
      if (editing !== 'slogan') sloganInput.value = slogan;
      validate(nameInput, nameError);
      validate(sloganInput, sloganError);
      ['hero-name','hero-wordmark','hero-flight-name'].forEach(id => setText(id, name));
      setText('hero-slogan', slogan);
      brief.querySelectorAll('[data-brief-name]').forEach(el => {el.textContent = name;});
      setText('brief-audience', state.audience);
      setText('brief-goal', state.goal);
      setText('brief-character', state.character);
      setText('brief-preview-name', name, true);
      setText('brief-preview-slogan', slogan, true);
      options.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.briefSlogan === slogan)));
    });
  }

  const motionButton = document.getElementById('brief-motion');
  motionButton?.addEventListener('click', () => {
    const paused = brief.classList.toggle('brief-motion-paused');
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.textContent = paused ? 'Включить анимации брифа' : 'Остановить анимации брифа';
    requestBriefScrollUpdate();
  });
  // Заполнение букв зависит от прокрутки, а не от времени.
  const stage = brief.querySelector('.brief-scroll-stage');
  const heading = stage?.querySelector('.brief-heading');
  const copy = heading?.querySelector('.brief-heading-copy');
  const header = document.querySelector('body > header');
  const percent = document.getElementById('brief-fill-percent');
  const cursors = [...(heading?.querySelectorAll('.brief-flight-cursor') || [])];
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const letters = [];
  const clamp = value => Math.max(0, Math.min(1, value));
  heading?.querySelectorAll('.brief-heading-line').forEach(line => {
    const words = line.textContent.split(/(\s+)/);
    line.replaceChildren();
    words.forEach(word => {
      if (/^\s+$/.test(word)) { line.append(word); return; }
      if (!word) return;
      const wrapper = document.createElement('span');
      wrapper.className = 'brief-word';
      for (const char of word) {
        const letter = document.createElement('span');
        letter.className = 'brief-letter';
        letter.textContent = char;
        letters.push(letter);
        wrapper.append(letter);
      }
      line.append(wrapper);
    });
  });
  let frame = 0;
  function updateBriefScroll() {
    frame = 0;
    if (!stage || !heading || !copy || !letters.length) return;
    const headerHeight = Math.ceil(header?.getBoundingClientRect().height || 0);
    brief.style.setProperty('--brief-header-height', `${headerHeight}px`);
    const stopped = motionPreference.matches || brief.classList.contains('brief-motion-paused');
    const rect = stage.getBoundingClientRect();
    const sticky = getComputedStyle(heading).position === 'sticky';
    const start = parseFloat(getComputedStyle(heading).top) || 0;
    const distance = stage.offsetHeight - heading.offsetHeight;
    const progress = stopped ? 1 : sticky && distance > 0
      ? clamp((start - rect.top) / distance)
      : clamp((window.innerHeight * .85 - rect.top) / Math.max(1, window.innerHeight * .55));
    stage.style.setProperty('--brief-fill', `${progress * 100}%`);
    if (percent) percent.textContent = String(Math.round(progress * 100)).padStart(3, '0');
    // Несколько соседних букв плавно окрашиваются одновременно.
    const trail = 2.5;
    letters.forEach((letter, index) => {
      const fill = clamp((progress * (letters.length - 1 + trail) - index) / trail);
      letter.style.setProperty('--letter-fill', fill.toFixed(3));
    });
    if (stopped) return;
    // У каждого указателя собственный маршрут, не связанный с буквами.
    // Координаты нормализованы: маршруты адаптируются к ширине заголовка.
    const origin = copy.getBoundingClientRect();
    const textArea = copy.querySelector('h2').getBoundingClientRect();
    const routes = [
      [[.12,.28],[.48,.10],[.72,.35],[.35,.49],[.08,.22],
       [.44,.56],[.74,.22],[.56,.42],[.22,.16]],
      [[.84,.77],[.60,.91],[.24,.68],[.58,.78],[.91,.54],
       [.75,.88],[.38,.73],[.82,.64],[.92,.81]]
    ];
    // Плавная интерполяция Catmull–Rom между точками маршрута.
    function sampleRoute(points, t, axis) {
      const position = clamp(t) * (points.length - 1);
      const i = Math.min(points.length - 2, Math.floor(position));
      const u = position - i;
      const a = points[Math.max(0, i - 1)][axis];
      const b = points[i][axis];
      const c = points[i + 1][axis];
      const d = points[Math.min(points.length - 1, i + 2)][axis];
      return clamp(.5 * ((2*b) + (-a+c)*u +
        (2*a-5*b+4*c-d)*u*u + (-a+3*b-3*c+d)*u*u*u));
    }
    cursors.forEach((cursor, index) => {
      const route = routes[index % routes.length];
      const t = index === 0 ? progress : clamp(progress + .035 * Math.sin(progress * Math.PI * 2));
      const width = Math.max(0, origin.width - cursor.offsetWidth);
      const height = Math.max(0, textArea.height - cursor.offsetHeight - 12);
      const x = width * sampleRoute(route, t, 0);
      const y = textArea.top - origin.top + 12 + height * sampleRoute(route, t, 1);
      cursor.style.setProperty('--cursor-x', `${x}px`);
      cursor.style.setProperty('--cursor-y', `${y}px`);
    });
  }
  function requestBriefScrollUpdate() {
    if (!frame) frame = requestAnimationFrame(updateBriefScroll);
  }
  if (stage && heading && letters.length) {
    brief.classList.add('brief-scroll-ready');
    window.addEventListener('scroll', requestBriefScrollUpdate, { passive: true });
    window.addEventListener('resize', requestBriefScrollUpdate);
    motionPreference.addEventListener?.('change', requestBriefScrollUpdate);
    if ('ResizeObserver' in window) {
      const sizeObserver = new ResizeObserver(requestBriefScrollUpdate);
      if (header) sizeObserver.observe(header);
      sizeObserver.observe(heading);
      sizeObserver.observe(stage);
    }
    document.fonts?.ready.then(requestBriefScrollUpdate);
    updateBriefScroll();
  }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    brief.classList.add('brief-motion-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.08});
    brief.querySelectorAll('.brief-reveal').forEach(el => observer.observe(el));
    brief.addEventListener('focusin', event => event.target.closest('.brief-reveal')?.classList.add('is-visible'));
  }
}
