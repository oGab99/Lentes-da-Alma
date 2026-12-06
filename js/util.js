// Funções pequenas usadas em todo o site (formatação, datas, quantidades).
export const TIPOS = { filmagem: 'Filmagem', design: 'Design', marketing: 'Marketing' };

export const EXEMPLOS = [
  { nome: 'Vídeo reels até 60s', tipo: 'filmagem', preco: 350, un: 'unidade', desc: 'Gravação curta + edição' },
  { nome: 'Diária de filmagem', tipo: 'filmagem', preco: 1200, un: 'diária', desc: 'Até 8 h de captação' },
  { nome: 'Vídeo institucional', tipo: 'filmagem', preco: 2500, un: 'unidade', desc: 'Roteiro, gravação e edição' },
  { nome: 'Logotipo', tipo: 'design', preco: 800, un: 'unidade', desc: '3 propostas e 2 revisões' },
  { nome: 'Arte para post', tipo: 'design', preco: 60, un: 'unidade', desc: '' },
  { nome: 'Gestão de redes sociais', tipo: 'marketing', preco: 1500, un: 'mês', desc: '12 posts e relatório mensal' },
  { nome: 'Gestão de tráfego pago', tipo: 'marketing', preco: 900, un: 'mês', desc: 'Verba de anúncios à parte' },
];

export const $ = id => document.getElementById(id);
export const brl = v => (isFinite(v) ? +v : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const fmtData = s => { const p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
export const r2 = v => Math.round((+v || 0) * 100) / 100;
export const soma = a => a.reduce((t, s) => t + (+s.preco || 0), 0);
/** Quantidade de um serviço (mínimo 1). */
export const Q = s => Math.max(1, Math.round(+s.qtd || 1));
/** Preço unitário cobrado. */
export const U = s => s.unit != null ? +s.unit : (+s.preco || 0) / Q(s);
export const somaQ = a => a.reduce((t, s) => t + Q(s), 0);

/** No celular, as tabelas .stack viram cartões: cada célula ganha o nome da coluna. */
export function rotulosTabelas() {
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
      let i = 0, p = c;
      while ((p = p.previousElementSibling)) i += p.colSpan;
      c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
    }
  }).observe(document, { childList: true, subtree: true });
}
