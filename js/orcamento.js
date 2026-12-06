// Aba "Orçamento": escolhe quantidades, aplica desconto e salva em Serviços.
import { $, TIPOS, brl, esc, hoje, r2 } from './util.js';
import { S, put, catSort, toast } from './estado.js';

let qtd = {}; // quantidade escolhida por id da tabela

export function renderPick() {
  if (!S.cat.length) { $('pick').innerHTML = '<div class="empty">Cadastre serviços na Tabela de preços para montar orçamentos.</div>'; return; }
  $('pick').innerHTML = Object.entries(TIPOS).map(([k, n]) => {
    const it = catSort().filter(c => c.tipo === k); if (!it.length) return '';
    return `<div class="pick mb-3.5"><h4>${n}</h4>` + it.map(c => `<div class="it${qtd[c.id] > 0 ? ' on' : ''}"><div><b>${esc(c.nome)}</b>${c.desc ? `<span class="desc">${esc(c.desc)}</span>` : ''}</div><span class="pr">${esc(brl(c.preco))} / ${esc(c.un || 'unidade')}</span><span class="qty"><button type="button" data-d="-1" data-k="${esc(c.id)}" aria-label="Menos ${esc(c.nome)}">−</button><input type="number" min="0" step="1" inputmode="numeric" aria-label="Quantidade de ${esc(c.nome)}" data-q="${esc(c.id)}" value="${qtd[c.id] || ''}" placeholder="0"><button type="button" data-d="1" data-k="${esc(c.id)}" aria-label="Mais ${esc(c.nome)}">+</button></span></div>`).join('') + '</div>';
  }).join('');
}

function itensO() { return S.cat.filter(c => qtd[c.id] > 0).map(c => ({ c, q: qtd[c.id], v: qtd[c.id] * (+c.preco || 0) })); }

export function calcO() {
  const it = itensO(), sub = it.reduce((t, x) => t + x.v, 0), dp = Math.min(90, Math.max(0, parseFloat($('o-desc').value) || 0)), dv = sub * dp / 100;
  const nome = $('o-nome').value.trim();
  $('o-cli').textContent = nome ? 'Orçamento · ' + nome : 'Orçamento';
  $('o-total').textContent = brl(sub - dv);
  $('o-sub').textContent = it.length ? it.length + (it.length > 1 ? ' serviços' : ' serviço') + (dv ? ' · desconto de ' + brl(dv) : '') : 'Nenhum item escolhido';
  $('o-brk').innerHTML = it.map(x => `<div><span>${esc(x.q)}× ${esc(x.c.nome)}</span><b>${esc(brl(x.v))}</b></div>`).join('') + (dv ? `<div><span>Desconto (${dp}%)</span><b>−${esc(brl(dv))}</b></div>` : '');
  $('o-save').disabled = !it.length || !nome;
  $('o-msg').textContent = it.length && !nome ? 'Escolha ou digite o cliente para salvar.' : ($('o-msg').textContent.startsWith('Escolha') ? '' : $('o-msg').textContent);
  $('o-copy').disabled = !it.length;
  return { it, sub, dp, dv, nome };
}

export function initOrcamento() {
  $('pick').addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    const id = b.dataset.k, v = Math.max(0, (qtd[id] || 0) + (+b.dataset.d)); qtd[id] = v;
    b.parentNode.querySelector('input').value = v || ''; b.closest('.it').classList.toggle('on', v > 0); calcO();
  });
  $('pick').addEventListener('input', e => {
    const id = e.target.dataset.q; if (!id) return;
    qtd[id] = Math.max(0, parseFloat(e.target.value) || 0); e.target.closest('.it').classList.toggle('on', qtd[id] > 0); calcO();
  });
  $('o-nome').addEventListener('input', calcO);
  $('o-desc').addEventListener('input', calcO);
  $('o-copy').addEventListener('click', async () => {
    const o = calcO();
    const t = `Orçamento Lente da Alma${o.nome ? ' · ' + o.nome : ''}\n` + o.it.map(x => `${x.q}× ${x.c.nome}: ${brl(x.v)}`).join('\n') + (o.dv ? `\nDesconto (${o.dp}%): −${brl(o.dv)}` : '') + `\nTotal: ${brl(o.sub - o.dv)}`;
    try { await navigator.clipboard.writeText(t); $('o-msg').textContent = 'Orçamento copiado. Cole no WhatsApp ou e-mail.'; }
    catch { $('o-msg').textContent = 'Não foi possível copiar neste navegador.'; }
  });
  $('o-save').addEventListener('click', async () => {
    const o = calcO(); if (!o.it.length || !o.nome) return;
    $('o-save').disabled = true; let ok = true;
    put.quiet = 1;
    for (const x of o.it) {
      const q = Math.max(1, Math.round(x.q)), u = r2((+x.c.preco || 0) * (1 - o.dp / 100));
      ok = await put('servicos', null, { cliente: o.nome, servico: x.c.nome, catId: x.c.id, tipo: x.c.tipo, qtd: q, cheio: r2(x.c.preco), desc: o.dp, unit: u, preco: r2(u * q), data: hoje(), status: 'nao' }) && ok;
    }
    put.quiet = 0;
    if (ok) toast('Orçamento salvo para ' + o.nome);
    $('o-msg').textContent = ok ? 'Salvo em Serviços para ' + o.nome + '.' : 'Alguns itens não foram salvos.';
    if (ok) { qtd = {}; $('o-nome').value = ''; $('o-desc').value = 0; renderPick(); }
    calcO();
  });
}
