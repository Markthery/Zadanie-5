import { PALETTES, FONTS } from './state.js';
import { updateState, subscribe } from './app.js';

const $ = id => document.getElementById(id);
const palettes = $('aera-palettes');
const font = $('aera-font');
const size = $('aera-size');
const weight = $('aera-weight');
const input = $('aera-preview-text');
const weights = [400, 700, 900];

// Используем только общие списки и API состояния команды.
for (const p of PALETTES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'aera-palette';
  button.dataset.palette = p.id;
  const name = document.createElement('span');
  name.textContent = p.name;
  const strip = document.createElement('span');
  strip.className = 'aera-swatches';
  for (const color of [p.background, p.text, p.accent]) {
    const swatch = document.createElement('i');
    swatch.style.backgroundColor = color;
    strip.append(swatch);
  }
  button.append(name, strip);
  button.addEventListener('click', () => updateState({ paletteId: p.id }));
  palettes.append(button);
}
for (const f of FONTS) font.add(new Option(f.name, f.id));
for (const w of weights) weight.add(new Option(String(w), String(w)));
font.addEventListener('change', () => updateState({ fontId: font.value }));
size.addEventListener('input', () => updateState({ fontSize: Number(size.value) }));
weight.addEventListener('change', () => updateState({ fontWeight: Number(weight.value) }));
input.addEventListener('input', () => updateState({ previewText: input.value }));
$('aera-color-next').addEventListener('click', () => { location.hash = 'type'; });

function render(state) {
  const p = PALETTES.find(p => p.id === state.paletteId) || PALETTES[0];
  const f = FONTS.find(f => f.id === state.fontId) || FONTS[0];
  for (const b of palettes.children) b.setAttribute('aria-pressed', String(b.dataset.palette === p.id));
  const preview = $('aera-color-preview');
  preview.style.backgroundColor = p.background;
  preview.style.color = p.text;
  const next = $('aera-color-next');
  next.style.backgroundColor = p.accent;
  // Вычисляем контраст для надписи на акцентной кнопке.
  const rgb = p.accent.slice(1).match(/.{2}/g).map(x => parseInt(x, 16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  const luminance = .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  next.style.color = luminance > .179 ? '#000000' : '#FFFFFF';
  $('aera-color-slogan').textContent = state.slogan;
  $('aera-color-codes').textContent = `Фон ${p.background} / Текст ${p.text} / Акцент ${p.accent}`;
  font.value = f.id;
  size.value = state.fontSize;
  if (![...weight.options].some(o => Number(o.value) === state.fontWeight)) weight.add(new Option(String(state.fontWeight),String(state.fontWeight)));
  weight.value = state.fontWeight;
  input.value = state.previewText;
  $('aera-size-value').textContent = `${state.fontSize} px`;
  const sample = $('aera-type-preview');
  sample.textContent = state.previewText;
  sample.style.fontFamily = f.family;
  sample.style.fontSize = `${state.fontSize}px`;
  sample.style.fontWeight = state.fontWeight;
  sample.style.backgroundColor = p.text;
  sample.style.color = p.background;
}
subscribe(render);
