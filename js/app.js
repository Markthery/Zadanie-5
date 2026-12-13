
/*
  AERA — управление общим состоянием сайта.
*/

import {
  loadState,
  saveState,
  resetState
} from "./storage.js";

// Загружаем настройки браузера
let currentState = loadState();

// Функции, которые следят за изменениями
const listeners = new Set();

// Получить актуальные настройки
export function getState() {
  return { ...currentState };
}

// Сообщить разделам об изменении данных
function notify() {
  for (const listener of listeners) {
    listener(getState());
  }
}

// Изменить настройки
export function updateState(changes) {
  currentState = {
    ...currentState,
    ...changes
  };

  saveState(currentState);
  notify();
}

// Подписаться на изменения
export function subscribe(listener) {
  listeners.add(listener);
  listener(getState());

  return () => listeners.delete(listener);
}

// Сбросить настройки
export function resetBrandbook() {
  currentState = resetState();
  notify();

  const status = document.getElementById("action-status");

  if (status) {
    status.textContent =
      "Демонстрационные настройки восстановлены.";
  }
}

// Кнопка сброса настроек
const resetButton =
  document.getElementById("reset-brandbook");

if (resetButton) {
  resetButton.addEventListener(
    "click",
    resetBrandbook
  );
}
