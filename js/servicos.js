// Aba "Serviços": lançar, filtrar, editar e marcar como postado.
import { $, TIPOS, brl, esc, fmtData, hoje, r2, soma, somaQ, Q, U } from './util.js';
import { S, put, del, delBtn, strip, catSort, clientes, nomeS } from './estado.js';
import { show } from './abas.js';
import { calcO } from './orcamento.js';

export function renderCatSel() {
  const cur = $('f-cat').value;
  $('f-cat').innerHTML = '<option value="">Outro (fora da tabela)</option>' + catSort().map(c => `<option value="${esc(c.id)}">${esc(c.nome)} · ${esc(brl(c.preco))}</option>`).join('');
  if (cur) $('f-cat').value = cur;
}

/** Listas "Escolha um cliente…" do Orçamento e do formulário de Serviços. */
export function renderCliSel() {
  const cs = clientes();
  for (const [sid, iid] of [['o-sel', 'o-nome'], ['f-sel', 'f-cli']]) {
    const el = $(sid), cur = $(iid).value.trim();
    el.innerHTML = '<option value="">Escolha um cliente…</option>' + cs.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
    el.value = cs.includes(cur) ? cur : '';
  }
}

export function limpaS() { S.editS = null; $('f').reset(); $('f-data').value = hoje(); $('f-title').textContent = 'Novo serviço'; $('f-cancel').hidden = true; }

function fTot() { const q = Math.max(1, Math.round(+$('f-qtd').value || 1)), u = +$('f-preco').value || 0; $('f-tot').textContent = u ? 'Total: ' + brl(q * u) : ''; }

export function renderServ() {
  const q = $('q').value.trim().toLowerCase(), ft = $('ft').value, fs = $('fs').value, fm = $('fm').value;
  const vis = S.serv.filter(s => (!q || (String(s.cliente) + ' ' + nomeS(s)).toLowerCase().includes(q)) && (!ft || s.tipo === ft) && (!fs || s.status === fs) && (!fm || String(s.data).startsWith(fm))).sort((a, b) => String(b.data).localeCompare(String(a.data)));
  const pend = vis.filter(s => s.status !== 'postado');
  $('kpis').innerHTML = [['Serviços', somaQ(vis)], ['Valor total', brl(soma(vis))], ['Não postados', pend.length + ' · ' + brl(soma(pend))], ['Postados', (vis.length - pend.length) + '']]
    .map(([l, v]) => `<div class="kpi"><span>${l}</span><b>${esc(v)}</b></div>`).join('');
  if (!vis.length) { $('lista').innerHTML = `<div class="empty">${S.serv.length ? 'Nenhum serviço com esses filtros.' : 'Nenhum serviço ainda.'}</div>`; return; }
  $('lista').innerHTML = `<table class="stack"><thead><tr><th>Data</th><th>Cliente</th><th>Serviço</th><th>Tipo</th><th class="n">Qtd</th><th class="n">Total</th><th>Status</th><th></th></tr></thead><tbody>` +
    vis.map(s => `<tr data-id="${esc(s.id)}"><td class="whitespace-nowrap">${esc(fmtData(s.data))}</td><td><b>${esc(s.cliente)}</b></td><td>${esc(nomeS(s))}</td><td>${s.tipo ? `<span class="tag">${esc(TIPOS[s.tipo] || s.tipo)}</span>` : ''}</td><td class="n">${Q(s)}</td><td class="n">${esc(brl(s.preco))}${Q(s) > 1 ? `<span class="desc">${esc(brl(U(s)))} cada</span>` : ''}</td><td><button class="st ${s.status === 'postado' ? 'p' : 'np'}" data-a="st">${s.status === 'postado' ? 'Postado' : 'Não postado'}</button></td><td class="whitespace-nowrap"><button class="ic" data-a="ed">Editar</button><button class="ic" data-a="del">Excluir</button></td></tr>`).join('') + '</tbody></table>';
}

/** Status, editar e excluir: vale para a lista de Serviços e para os cartões de Clientes. */
function acaoServ(e) {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const row = b.closest('[data-id]'); if (!row) return;
  const id = row.dataset.id, s = S.serv.find(x => x.id === id); if (!s) return;
  if (b.dataset.a === 'st') put('servicos', id, { ...strip(s), status: s.status === 'postado' ? 'nao' : 'postado' });
  if (b.dataset.a === 'ed') {
    S.editS = id; location.hash = 'servicos'; show('servicos');
    $('f-cli').value = s.cliente || ''; $('f-sel').value = clientes().includes(s.cliente) ? s.cliente : '';
    $('f-cat').value = S.cat.some(c => c.id === s.catId) ? s.catId : ''; $('f-preco').value = r2(U(s)); $('f-qtd').value = Q(s); fTot();
    $('f-data').value = s.data; $('f-status').value = s.status; $('f-title').textContent = 'Editando serviço'; $('f-cancel').hidden = false;
    $('f').scrollIntoView?.({ behavior: 'smooth' });
  }
  if (b.dataset.a === 'del') delBtn(b, 's' + id, () => del('servicos', id));
}

export function initServicos() {
  $('ft').innerHTML += Object.entries(TIPOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('f-data').value = hoje();
  $('f-cat').addEventListener('change', () => { const c = S.cat.find(x => x.id === $('f-cat').value); if (c) $('f-preco').value = c.preco; });
  $('f-cancel').addEventListener('click', limpaS);
  $('f').addEventListener('submit', async e => {
    e.preventDefault();
    const c = S.cat.find(x => x.id === $('f-cat').value), old = S.editS && S.serv.find(x => x.id === S.editS);
    const q = Math.max(1, Math.round(+$('f-qtd').value || 1));
    const d = {
      cheio: c ? r2(c.preco) : (old && old.cheio != null && !old.catId ? old.cheio : r2($('f-preco').value)),
      cliente: $('f-cli').value.trim(),
      servico: c ? c.nome : (old && !old.catId ? old.servico : 'Serviço avulso'),
      catId: c ? c.id : '', tipo: c ? c.tipo : (old ? old.tipo : ''),
      qtd: q, unit: r2($('f-preco').value), preco: r2(r2($('f-preco').value) * q),
      data: $('f-data').value, status: $('f-status').value,
    };
    if (d.cliente && d.data && await put('servicos', S.editS, d)) limpaS();
  });
  for (const id of ['q', 'ft', 'fs', 'fm']) $(id).addEventListener('input', renderServ);
  $('lista').addEventListener('click', acaoServ);
  $('lista-cli').addEventListener('click', acaoServ);
  for (const [sid, iid] of [['o-sel', 'o-nome'], ['f-sel', 'f-cli']]) {
    $(sid).addEventListener('change', () => { $(iid).value = $(sid).value; calcO(); });
    $(iid).addEventListener('input', () => { const v = $(iid).value.trim(); $(sid).value = clientes().includes(v) ? v : ''; });
  }
  for (const id of ['f-qtd', 'f-preco']) $(id).addEventListener('input', fTot);
  $('f-cat').addEventListener('change', fTot);
  $('f').addEventListener('reset', () => setTimeout(fTot));
}
