
/*
  AERA — общее состояние брендбука.
  Все участники используют одинаковые названия полей.
*/

// Единый ключ хранения настроек
export const STORAGE_KEY = "brandbook-draft";

// Три готовые палитры
export const PALETTES = [
  {
    id: "sky",
    name: "Небо",
    background: "#FFFFFF",
    text: "#2348EB",
    accent: "#2348EB"
  },
  {
    id: "night",
    name: "Ночной полёт",
    background: "#10245E",
    text: "#FFFFFF",
    accent: "#A9C5FF"
  },
  {
    id: "sunrise",
    name: "Рассвет",
    background: "#F7F1E7",
    text: "#203358",
    accent: "#B8461A"
  }
];

// Шрифты с поддержкой кириллицы
export const FONTS = [
  {
    id: "onest",
    name: "Onest",
    family: "'Onest', Arial, sans-serif"
  },
  {
    id: "unbounded",
    name: "Unbounded",
    family: "'Unbounded', Arial, sans-serif"
  }
];

// Демонстрационные данные при первом открытии
export const DEFAULT_STATE = {
  name: "AERA",
  slogan: "Выше границ",
  audience: "Люди, открытые новым впечатлениям",
  goal: "Создать узнаваемый современный бренд",
  character: "Свобода, движение, лёгкость",

  paletteId: "sky",
  fontId: "onest",
  fontSize: 48,
  fontWeight: 700,

  layoutId: "classic",
  previewText: "Свобода начинается с идеи"
};

// Две доступные композиции макетов
export const LAYOUTS = [
  { id: "classic", name: "Классическая" },
  { id: "center", name: "По центру" }
];
