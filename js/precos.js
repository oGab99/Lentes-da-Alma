// Aba "Tabela de preços": cadastro dos serviços com preço fixo.
import { $, TIPOS, EXEMPLOS, brl, esc, r2 } from './util.js';
import { S, put, del, delBtn, catSort, toast } from './estado.js';

export function limpaP() { S.editP = null; $('fp').reset(); $('fp-title').textContent = 'Novo serviço na tabela'; $('fp-cancel').hidden = true; }

export function renderPrecos() {
  if (!S.cat.length) { $('lista-precos').innerHTML = `<div class="empty">Sua tabela está vazia. Cadastre seus serviços acima ou comece com alguns exemplos e ajuste os preços.<br><button class="btn ghost" id="seed" type="button">Adicionar exemplos</button></div>`; return; }
  $('lista-precos').innerHTML = `<table class="stack"><thead><tr><th>Serviço</th><th>Categoria</th><th class="n">Preço fixo</th><th>Cobrado por</th><th></th></tr></thead><tbody>` +
    catSort().map(c => `<tr data-id="${esc(c.id)}"><td><b>${esc(c.nome)}</b>${c.desc ? `<span class="desc">${esc(c.desc)}</span>` : ''}</td><td><span class="tag">${esc(TIPOS[c.tipo] || c.tipo)}</span></td><td class="n"><b>${esc(brl(c.preco))}</b></td><td>${esc(c.un || 'unidade')}</td><td class="whitespace-nowrap"><button class="ic" data-a="ed">Editar</button><button class="ic" data-a="del">Excluir</button></td></tr>`).join('') + '</tbody></table>';
}

export function initPrecos() {
  $('fp-tipo').innerHTML = Object.entries(TIPOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('fp-cancel').addEventListener('click', limpaP);
  $('fp').addEventListener('submit', async e => {
    e.preventDefault();
    const d = { nome: $('fp-nome').value.trim(), tipo: $('fp-tipo').value, preco: r2($('fp-preco').value), un: $('fp-un').value, desc: $('fp-desc').value.trim() };
    if (d.nome && await put('catalogo', S.editP, d)) limpaP();
  });
  $('lista-precos').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'seed') { b.disabled = true; put.quiet = 1; for (const x of EXEMPLOS) await put('catalogo', null, { ...x }); put.quiet = 0; toast('Exemplos adicionados'); return; }
    const id = b.closest('tr').dataset.id, c = S.cat.find(x => x.id === id); if (!c) return;
    if (b.dataset.a === 'ed') {
      S.editP = id; $('fp-nome').value = c.nome; $('fp-tipo').value = c.tipo; $('fp-preco').value = c.preco; $('fp-un').value = c.un || 'unidade'; $('fp-desc').value = c.desc || '';
      $('fp-title').textContent = 'Editando serviço da tabela'; $('fp-cancel').hidden = false; $('fp').scrollIntoView({ behavior: 'smooth' });
    }
    if (b.dataset.a === 'del') delBtn(b, 'c' + id, () => del('catalogo', id));
  });
}
