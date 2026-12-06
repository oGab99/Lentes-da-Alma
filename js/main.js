// Início: carrega as partes HTML, liga cada aba e conecta aos dados.
import { $, somaQ, rotulosTabelas } from './util.js';
import { S, clientes, aoRedesenhar, renderAll } from './estado.js';
import { initAbas } from './abas.js';
import { initTema } from './tema.js';
import { initPrecos, renderPrecos, limpaP } from './precos.js';
import { initOrcamento, renderPick, calcO } from './orcamento.js';
import { initClientes, renderCli } from './clientes.js';
import { initServicos, renderServ, renderCatSel, renderCliSel, limpaS } from './servicos.js';
import { initRelatorio, renderRel } from './relatorio.js';
import { initPDF } from './pdf.js';
import { conectar } from './dados.js';

const PARTES = ['precos', 'orcamento', 'clientes', 'servicos', 'relatorio'];

async function carregarPartes() {
  const html = await Promise.all(PARTES.map(p => fetch(`partes/${p}.html`).then(r => { if (!r.ok) throw new Error(p); return r.text(); })));
  $('partes').innerHTML = html.join('\n');
}

function contadores() {
  $('n-precos').textContent = S.cat.length || '';
  $('n-clientes').textContent = clientes().length || '';
  $('n-servicos').textContent = S.serv.length ? somaQ(S.serv) : '';
}

rotulosTabelas();
initTema();
try { await carregarPartes(); }
catch { $('sync').textContent = 'Não foi possível abrir as partes do site. Abra por um servidor (veja o README).'; throw new Error('partes'); }

initAbas(); initPrecos(); initOrcamento(); initClientes(); initServicos(); initRelatorio(); initPDF();
addEventListener('keydown', e => { if (e.key === 'Escape') { if (S.editS) limpaS(); if (S.editP) limpaP(); } });

for (const fn of [contadores, renderPrecos, renderPick, calcO, renderCatSel, renderCliSel, renderCli, renderServ, renderRel]) aoRedesenhar(fn);
renderAll();
conectar();
