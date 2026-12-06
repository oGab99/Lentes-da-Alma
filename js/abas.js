// Troca de abas (também pelo endereço #precos, #orcamento...).
import { $ } from './util.js';

const VIEWS = ['precos', 'orcamento', 'clientes', 'servicos', 'relatorio'];
export function show(v) {
  if (!VIEWS.includes(v)) v = 'precos';
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.v === v);
  for (const x of VIEWS) $('v-' + x).hidden = x !== v;
}
export function initAbas() {
  for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => { location.hash = b.dataset.v; show(b.dataset.v); });
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
}
