// Aba "Clientes": soma por cliente, quanto já foi postado e o que falta.
import { $, brl, esc, fmtData, soma, somaQ, Q } from './util.js';
import { S, nomeS } from './estado.js';

export function renderCli() {
  const q = $('qc').value.trim().toLowerCase(), m = $('mc').value, g = {};
  for (const s of S.serv) { if (m && !String(s.data).startsWith(m)) continue; const k = String(s.cliente || 'Sem cliente'); (g[k] = g[k] || []).push(s); }
  const cl = Object.entries(g).filter(([k]) => !q || k.toLowerCase().includes(q)).map(([k, a]) => ({ k, a, t: soma(a), p: soma(a.filter(s => s.status === 'postado')) })).sort((x, y) => y.t - x.t);
  const tot = cl.reduce((t, c) => t + c.t, 0);
  $('kpis-cli').innerHTML = [['Clientes', cl.length], ['Total dos clientes', brl(tot)], ['Média por cliente', brl(cl.length ? tot / cl.length : 0)], ['Maior cliente', cl[0] ? cl[0].k : '—']]
    .map(([l, v]) => `<div class="kpi"><span>${l}</span><b class="overflow-hidden text-ellipsis">${esc(v)}</b></div>`).join('');
  if (!cl.length) { $('lista-cli').innerHTML = `<div class="empty">${S.serv.length ? 'Nenhum cliente com esses filtros.' : 'Nenhum cliente ainda. Monte um orçamento ou cadastre um serviço.'}</div>`; return; }
  $('lista-cli').innerHTML = '<div class="cards">' + cl.map(c => {
    const it = [...c.a].sort((a, b) => String(b.data).localeCompare(String(a.data)));
    return `<article class="cli"><h3>${esc(c.k)}</h3><div class="tot">${esc(brl(c.t))}</div><div class="meter"><span style="width:${c.t ? c.p / c.t * 100 : 0}%"></span></div><div class="desc">${somaQ(c.a)} ${somaQ(c.a) > 1 ? 'serviços' : 'serviço'} · postado ${esc(brl(c.p))} · falta ${esc(brl(c.t - c.p))}</div><ul>${it.map(s => `<li data-id="${esc(s.id)}"><span><b class="!font-bold">${Q(s)}×</b> ${esc(nomeS(s))}<span class="desc">${esc(fmtData(s.data))} · <button class="st ${s.status === 'postado' ? 'p' : 'np'}" data-a="st">${s.status === 'postado' ? 'Postado' : 'Não postado'}</button></span></span><span class="ac"><b>${esc(brl(s.preco))}</b><span><button class="ic" data-a="ed">Editar</button><button class="ic" data-a="del">Remover</button></span></span></li>`).join('')}</ul></article>`;
  }).join('') + '</div>';
}

export function initClientes() {
  for (const id of ['qc', 'mc']) $(id).addEventListener('input', renderCli);
}
