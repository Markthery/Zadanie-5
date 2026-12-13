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
    const origin = copy.getBoundingClientRect();
    cursors.forEach((cursor, index) => {
      const cursorProgress = index === 0 ? progress : clamp(progress * .83 + .15);
      const position = cursorProgress * (letters.length - 1);
      const n = Math.floor(position);
      const a = letters[n].getBoundingClientRect();
      const b = letters[Math.min(n + 1, letters.length - 1)].getBoundingClientRect();
      const mix = position - n;
      const x = a.left + a.width * .55 + (b.left + b.width * .55 - a.left - a.width * .55) * mix - origin.left;
      const y = a.top + (b.top - a.top) * mix - origin.top + a.height * (index === 0 ? .8 : .25);
      cursor.style.setProperty('--cursor-x', `${Math.max(0, Math.min(origin.width - cursor.offsetWidth, x))}px`);
      cursor.style.setProperty('--cursor-y', `${Math.max(0, y)}px`);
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
