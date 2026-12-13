
/*
  AERA — сохранение настроек брендбука.
  Данные хранятся только в браузере пользователя.
*/

import {
  STORAGE_KEY,
  DEFAULT_STATE,
  PALETTES,
  FONTS,
  LAYOUTS
} from "./state.js";

// Демонстрационное состояние
function getDefaultState() {
  return { ...DEFAULT_STATE };
}

// Сообщение о проблеме с сохранением
function showStorageError(message) {
  const element = document.getElementById("storage-status");

  if (element) {
    element.textContent = message;
    element.hidden = !message;
  }
}

// Проверка сохранённых настроек
function validateState(saved) {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    throw new Error("Неверный формат данных");
  }

  const state = getDefaultState();

  for (const key of Object.keys(DEFAULT_STATE)) {
    if (!(key in saved)) continue;

    const value = saved[key];

    if (typeof value !== typeof DEFAULT_STATE[key]) {
      throw new Error("Неверный тип поля: " + key);
    }

    state[key] = value;
  }

  if (!PALETTES.some(item => item.id === state.paletteId)) {
    throw new Error("Неизвестная палитра");
  }

  if (!FONTS.some(item => item.id === state.fontId)) {
    throw new Error("Неизвестный шрифт");
  }

  if (!LAYOUTS.some(item => item.id === state.layoutId)) {
    throw new Error("Неизвестная композиция");
  }

  if (!Number.isFinite(state.fontSize) ||
      state.fontSize < 12 ||
      state.fontSize > 160) {
    throw new Error("Некорректный размер шрифта");
  }

  if (!Number.isFinite(state.fontWeight) ||
      state.fontWeight < 100 ||
      state.fontWeight > 900) {
    throw new Error("Некорректная насыщенность шрифта");
  }

  return state;
}

// Загрузка состояния
export function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      showStorageError("");
      return getDefaultState();
    }

    const state = validateState(JSON.parse(saved));

    showStorageError("");
    return state;

  } catch (error) {
    showStorageError(
      "Не удалось восстановить настройки. " +
      "Загружен демонстрационный бренд. " +
      "Можно продолжить работу."
    );

    return getDefaultState();
  }
}

// Сохранение состояния
export function saveState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state)
    );

    showStorageError("");
    return true;

  } catch (error) {
    showStorageError(
      "Сохранение недоступно. " +
      "Можно продолжить работу без сохранения."
    );

    return false;
  }
}

// Сброс настроек
export function resetState() {
  const state = getDefaultState();

  try {
    localStorage.removeItem(STORAGE_KEY);
    showStorageError("");

  } catch (error) {
    showStorageError(
      "Не удалось очистить сохранённые настройки."
    );
  }

  return state;
}
