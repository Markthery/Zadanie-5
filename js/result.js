
/*
  AERA — применение и итоговый брендбук
  Автор: Крылова К. А.
*/

import {
  PALETTES,
  FONTS,
  LAYOUTS
} from "./state.js";

import {
  subscribe,
  updateState
} from "./app.js";

// Поиск элемента по ID
function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

// Обновление макетов и итогового брендбука
function renderResult(state) {
  const palette =
    PALETTES.find(p => p.id === state.paletteId)
    || PALETTES[0];

  const font =
    FONTS.find(f => f.id === state.fontId)
    || FONTS[0];

  const layout =
    LAYOUTS.find(l => l.id === state.layoutId)
    || LAYOUTS[0];

  const name = state.name.trim();
  const slogan = state.slogan.trim();

  // Название на двух макетах
  document.querySelectorAll("[data-brand-name]")
    .forEach(element => {
      element.textContent = name || "Название бренда";
    });

  // Слоган на двух макетах
  document.querySelectorAll("[data-brand-slogan]")
    .forEach(element => {
      element.textContent = slogan || "Слоган бренда";
    });

  // Подписи макетов
  const posterLabel = document.querySelector(
    "#brand-poster .mockup-label"
  );

  const socialLabel = document.querySelector(
    "#brand-social .mockup-label"
  );

  if (posterLabel) {
    posterLabel.textContent =
      `${name || "Бренд"} / ПОСТЕР`;
  }

  if (socialLabel) {
    socialLabel.textContent =
      `${name || "Бренд"} / СОЦСЕТИ`;
  }

  // Применение цветов, шрифтов и композиции
  document.querySelectorAll(".brand-mockup")
    .forEach(mockup => {

      mockup.style.setProperty(
        "--mockup-bg",
        palette.background
      );

      mockup.style.setProperty(
        "--mockup-ink",
        palette.text
      );

      mockup.style.setProperty(
        "--mockup-accent",
        palette.accent
      );

      mockup.style.setProperty(
        "--mockup-font",
        font.family
      );

      mockup.style.setProperty(
        "--mockup-size",
        `${state.fontSize}px`
      );

      mockup.style.setProperty(
        "--mockup-weight",
        String(state.fontWeight)
      );

      mockup.classList.toggle(
        "layout-center",
        layout.id === "center"
      );
    });

  // Обновление кнопок композиции
  document.querySelectorAll("[data-layout]")
    .forEach(button => {

      const selected =
        button.dataset.layout === layout.id;

      button.setAttribute(
        "aria-pressed",
        String(selected)
      );
    });

  // Итоговые сведения о бренде
  setText("summary-name", name || "Не указано");
  setText("summary-slogan", slogan || "Не указан");

  setText("summary-audience", state.audience);
  setText("summary-goal", state.goal);
  setText("summary-character", state.character);

  setText(
    "summary-palette",
    `${palette.name}: фон ${palette.background}, ` +
    `текст ${palette.text}, акцент ${palette.accent}`
  );

  setText(
    "summary-font",
    `${font.name}, размер ${state.fontSize} px, ` +
    `насыщенность ${state.fontWeight}`
  );

  setText("summary-layout", layout.name);
}

// Переключение композиции
document.querySelectorAll("[data-layout]")
  .forEach(button => {

    button.addEventListener("click", () => {
      updateState({
        layoutId: button.dataset.layout
      });
    });
  });

// Кнопка печати
const printButton =
  document.getElementById("print-brandbook");

if (printButton) {
  printButton.addEventListener("click", () => {
    window.print();
  });
}

// Подписка на общее состояние
subscribe(renderResult);
