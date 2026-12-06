// Estado compartilhado, gravação no banco e redesenho de todas as partes.
import { $, TIPOS } from './util.js';

/** db: banco do Claude (ou null), cat: tabela de preços, serv: serviços lançados. */
export const S = { db: null, cat: [], serv: [], editP: null, editS: null, confirmDel: null };

/** Nome atual do serviço: vem da tabela de preços quando está ligado a ela. */
export const nomeS = s => { const c = s.catId && S.cat.find(x => x.id === s.catId); return c ? c.nome : (s.servico || 'Serviço'); };
export const clientes = () => [...new Set(S.serv.map(s => String(s.cliente || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
export function catSort() { const o = Object.keys(TIPOS); return [...S.cat].sort((a, b) => o.indexOf(a.tipo) - o.indexOf(b.tipo) || String(a.nome).localeCompare(String(b.nome))); }
export const strip = o => { const { id, ...d } = o; return d; };

export function toast(t, bad) {
  const el = $('toast'); el.textContent = t; el.classList.toggle('bad', !!bad); el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200);
}
export function erro(e) {
  $('dbwarn').hidden = false; toast('Não foi possível salvar', true);
  $('dbwarn').textContent = e && e.code === 'quota_exceeded' ? 'Limite de armazenamento atingido: apague itens antigos para salvar novos.' : 'Não foi possível salvar. Tente de novo em instantes.';
}

/** Salva (cria ou altera). Sem banco, guarda só na memória da página. */
export async function put(col, id, d) {
  d.atualizado = Date.now();
  if (!S.db) {
    const arr = col === 'catalogo' ? S.cat : S.serv; const i = id ? arr.findIndex(x => x.id === id) : -1;
    if (i >= 0) arr[i] = { ...arr[i], ...d }; else arr.push({ id: 'l' + Math.random().toString(36).slice(2), ...d });
    renderAll(); return true;
  }
  try {
    if (id) await S.db.collection(col).doc(id).set(d); else await S.db.collection(col).add(d);
    if (!put.quiet) toast(id ? 'Alterações salvas' : 'Salvo'); return true;
  } catch (e) { erro(e); return false; }
}
export async function del(col, id) {
  if (!S.db) { if (col === 'catalogo') S.cat = S.cat.filter(x => x.id !== id); else S.serv = S.serv.filter(x => x.id !== id); renderAll(); return; }
  try { await S.db.collection(col).doc(id).delete(); toast('Removido'); } catch (e) { erro(e); }
}
/** Botão de excluir em dois cliques ("Confirmar?"). */
export function delBtn(b, key, fn) {
  if (S.confirmDel === key) { S.confirmDel = null; fn(); }
  else { S.confirmDel = key; b.textContent = 'Confirmar?'; setTimeout(() => { if (S.confirmDel === key) { S.confirmDel = null; renderAll(); } }, 3000); }
}

/** Cada parte registra aqui sua função de desenhar, na ordem em que deve rodar. */
const desenhos = [];
export const aoRedesenhar = fn => desenhos.push(fn);
export function renderAll() { for (const fn of desenhos) fn(); }
