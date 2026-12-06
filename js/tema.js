// Cor do site: azul (logo clara) ou bege (logo escura). Fica salva no navegador.
import { $ } from './util.js';

export function setSkin(k) {
  if (k !== 'bege') k = 'azul';
  document.documentElement.dataset.skin = k;
  $('logo').src = k === 'bege' ? 'logo.png' : 'logo-light.png';
  const t = k === 'bege' ? 'Mudar para fundo azul' : 'Mudar para fundo bege';
  $('skin').title = t; $('skin').setAttribute('aria-label', t);
  try { localStorage.setItem('lda-skin', k); } catch {}
}
export function initTema() {
  $('skin').addEventListener('click', () => setSkin(document.documentElement.dataset.skin === 'bege' ? 'azul' : 'bege'));
  try { setSkin(localStorage.getItem('lda-skin')); } catch { setSkin('azul'); }
}
