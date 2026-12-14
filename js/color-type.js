/* AERA — Цвет и типографика. Маневич А. А. */
import { PALETTES, FONTS } from './state.js';
import { updateState, subscribe } from './app.js';

const $ = id => document.getElementById('aera-v24-' + id);
const palettes = $('palettes');
const font = $('font');
const size = $('size');
const weight = $('weight');
const input = $('preview');

// Палитры берём из общего состояния, чтобы итоговые макеты менялись синхронно.
PALETTES.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pal'; b.dataset.palette = p.id;
  const colors = [p.background, p.text, p.accent];
  b.innerHTML = `<span class="pal-head"><span>${String(i+1).padStart(2,'0')} / ${p.name}</span><span class="pal-indicator">↗</span></span><span class="swatches">${colors.map(c => `<span style="background:${c}"></span>`).join('')}</span><span class="pal-foot">${colors.join(' / ')}</span>`;
  b.addEventListener('click', () => updateState({ paletteId: p.id }));
  palettes.append(b);
});

// Настройки типографики сохраняются через общий app.js.
for (const f of FONTS) font.add(new Option(f.name, f.id));
for (const w of [400, 700, 900]) weight.add(new Option(String(w), String(w)));
font.addEventListener('change', () => updateState({ fontId: font.value }));
size.addEventListener('input', () => updateState({ fontSize: Number(size.value) }));
weight.addEventListener('change', () => updateState({ fontWeight: Number(weight.value) }));
input.addEventListener('input', () => updateState({ previewText: input.value }));

// Обновление оригинального предпросмотра V24 при изменении общего состояния.
function render(state) {
  const p = PALETTES.find(p => p.id === state.paletteId) || PALETTES[0];
  const f = FONTS.find(f => f.id === state.fontId) || FONTS[0];
  for (const b of palettes.children) b.setAttribute('aria-pressed', String(b.dataset.palette === p.id));
  const sample = $('sample');
  sample.style.backgroundColor = p.background;
  sample.style.color = p.text;
  sample.style.setProperty('--plane-detail', p.background);
  sample.classList.toggle('is-white', p.background.toUpperCase() === '#FFFFFF');
  const next = $('sample-button');
  next.style.backgroundColor = p.accent;
  const rgb = p.accent.slice(1).match(/.{2}/g).map(x => parseInt(x,16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  next.style.color = .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2] > .179 ? '#000000' : '#FFFFFF';
  $('palette-index').textContent = `${String(PALETTES.indexOf(p)+1).padStart(2,'0')} / ${String(PALETTES.length).padStart(2,'0')}`;
  $('color-codes').innerHTML = [p.background,p.text,p.accent].map((c,i) => `<span><i style="background:${c}"></i>${['ФОН','ТЕКСТ','АКЦЕНТ'][i]} / ${c.toUpperCase()}</span>`).join('');
  font.value = f.id;
  size.value = state.fontSize;
  if (![...weight.options].some(o => Number(o.value) === state.fontWeight)) weight.add(new Option(String(state.fontWeight),String(state.fontWeight)));
  weight.value = state.fontWeight;
  input.value = state.previewText;
  $('size-label').textContent = `${state.fontSize} px`;
  const test = $('typetest');
  test.style.fontFamily = f.family;
  test.style.fontSize = `${state.fontSize}px`;
  test.style.fontWeight = state.fontWeight;
  test.textContent = state.previewText;
}
subscribe(render);
