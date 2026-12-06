// Conexão com o banco do Claude: carrega e acompanha tabela de preços e serviços.
import { $ } from './util.js';
import { S, renderAll } from './estado.js';

export async function conectar() {
  try { S.db = window.claude ? await window.claude.use('db') : null; } catch { S.db = null; }
  if (!S.db) { $('sync').textContent = 'Os dados não estão sendo salvos nesta visualização: abra a página logado no Claude para guardar tudo.'; return; }
  let ok = 0;
  const timer = setTimeout(() => { $('sync').textContent = 'Não foi possível carregar os dados ainda. Verifique a conexão.'; }, 10000);
  const done = s => { if (!s.metadata.fromCache && ++ok >= 2) { clearTimeout(timer); $('sync').textContent = 'Dados salvos e sincronizados.'; } };
  const fail = () => { clearTimeout(timer); $('sync').textContent = 'A conexão com os dados foi perdida. Recarregue a página.'; };
  S.db.collection('catalogo').onSnapshot(s => { S.cat = s.docs.map(d => ({ id: d.id, ...d.data() })); renderAll(); done(s); }, fail);
  S.db.collection('servicos').onSnapshot(s => { S.serv = s.docs.map(d => ({ id: d.id, ...d.data() })); renderAll(); done(s); }, fail);
}
