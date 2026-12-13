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
  });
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
