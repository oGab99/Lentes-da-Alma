// Aba "Relatório": escolhe clientes e período e mostra a prévia (igual ao PDF).
import { $, brl, esc, fmtData, hoje, r2, somaQ, Q, U } from './util.js';
import { S, clientes, nomeS } from './estado.js';

let rSel = new Set(), rInit = false; // rInit: o usuário já mexeu na seleção

/** Preço de tabela da época (ou o atual, se o serviço é antigo). */
const cheioDe = s => { if (s.cheio != null) return +s.cheio; const c = S.cat.find(x => x.id === s.catId); const u = U(s); return c && +c.preco > u ? +c.preco : u; };

/** Uma linha do relatório. info = descrição atual do serviço na tabela de preços. */
const linha = s => {
  const q = Q(s), u = U(s), ch = Math.max(cheioDe(s), u); const cc = s.catId && S.cat.find(x => x.id === s.catId);
  return { serv: nomeS(s), info: cc && cc.desc ? String(cc.desc) : '', data: s.data, status: s.status, q, ch, bruto: r2(ch * q), desc: r2((ch - u) * q), total: r2(+s.preco || u * q) };
};

/** Clientes escolhidos, com as linhas e os totais. */
export function rDados() {
  const de = $('r-de').value, ate = $('r-ate').value, st = $('r-st').value;
  return clientes().filter(c => rSel.has(c)).map(c => {
    const it = S.serv.filter(s => s.cliente === c && (!de || s.data >= de) && (!ate || s.data <= ate) && (!st || s.status === st)).sort((a, b) => String(a.data).localeCompare(String(b.data))).map(linha);
    const t = k => r2(it.reduce((a, x) => a + x[k], 0));
    return { c, it, bruto: t('bruto'), desc: t('desc'), total: t('total'), q: it.reduce((a, x) => a + x.q, 0) };
  }).filter(g => g.it.length);
}

export function periodo() { const de = $('r-de').value, ate = $('r-ate').value; return de && ate ? fmtData(de) + ' a ' + fmtData(ate) : de ? 'A partir de ' + fmtData(de) : ate ? 'Até ' + fmtData(ate) : 'Todo o período'; }

export function renderRel() {
  const cs = clientes(); if (!rInit) rSel = new Set(cs);
  for (const c of [...rSel]) if (!cs.includes(c)) rSel.delete(c);
  $('r-clis').innerHTML = cs.length ? cs.map(c => { const n = somaQ(S.serv.filter(s => s.cliente === c)); return `<label><input type="checkbox" data-c="${esc(c)}"${rSel.has(c) ? ' checked' : ''}>${esc(c)}<span>${n} ${n > 1 ? 'serviços' : 'serviço'}</span></label>`; }).join('') : '<div class="note p-3">Nenhum cliente ainda.</div>';
  const g = rDados(); $('r-pdf').disabled = !g.length;
  if (!g.length) { $('r-prev').innerHTML = `<div class="empty">${!cs.length ? 'Quando houver serviços lançados, a prévia do relatório aparece aqui.' : rSel.size ? 'Nenhum serviço desses clientes no período escolhido.' : 'Selecione pelo menos um cliente.'}</div>`; return; }
  const T = k => r2(g.reduce((a, x) => a + x[k], 0));
  const cab = `<div class="sh-h"><img src="logo-pdf.jpg" alt="Lente da Alma"><div><b>Relatório de serviços</b><span>${esc(periodo())}  |  Emitido em ${esc(fmtData(hoje()))}</span></div></div>`;
  const tab = x => `<div class="sh-c">Cliente: ${esc(x.c)}</div><table class="sh-t"><colgroup><col style="width:calc(53*var(--pt))"><col><col style="width:calc(29*var(--pt))"><col style="width:calc(66*var(--pt))"><col style="width:calc(61*var(--pt))"><col style="width:calc(66*var(--pt))"></colgroup><thead><tr><th>Data</th><th>Serviço</th><th class="n">Qtd</th><th class="n">Preço tabela</th><th class="n">Desconto</th><th class="n">Total</th></tr></thead><tbody>` +
    x.it.map(l => `<tr><td>${esc(fmtData(l.data))}</td><td class="sv">${esc(l.serv)}${l.info ? `<span class="sh-d">${esc(l.info)}</span>` : ''}</td><td class="n">${l.q}</td><td class="n">${esc(brl(l.ch))}</td><td class="n d">${l.desc ? '- ' + esc(brl(l.desc)) : '-'}</td><td class="n">${esc(brl(l.total))}</td></tr>`).join('') +
    `</tbody><tfoot><tr><td></td><td>Subtotal</td><td class="n">${x.q}</td><td class="n">${esc(brl(x.bruto))}</td><td class="n">${x.desc ? '- ' + esc(brl(x.desc)) : '-'}</td><td class="n">${esc(brl(x.total))}</td></tr></tfoot></table>`;
  const box = (rot, tot) => `<div class="sh-tot"><span>${esc(rot)}</span><b>${esc(brl(tot))}</b></div>`;
  // Todos os clientes numa folha só
  const pages = [cab + g.map(tab).join('') + box(g.length > 1 ? 'Total geral' : 'Total a pagar', T('total'))];
  $('r-prev').innerHTML = pages.map((h, i) => `<div class="sheet"><div class="sh-in">${h}<div class="sh-f"><span>Lente da Alma  |  Foto e vídeo</span><span>${i + 1}/${pages.length}</span></div></div></div>`).join('');
}

export function initRelatorio() {
  $('r-clis').addEventListener('change', e => { const c = e.target.dataset.c; if (c == null) return; e.target.checked ? rSel.add(c) : rSel.delete(c); rInit = true; renderRel(); });
  $('r-all').addEventListener('click', () => { rSel = new Set(clientes()); rInit = true; renderRel(); });
  $('r-none').addEventListener('click', () => { rSel.clear(); rInit = true; renderRel(); });
  for (const id of ['r-de', 'r-ate', 'r-st']) $(id).addEventListener('input', renderRel);
}
