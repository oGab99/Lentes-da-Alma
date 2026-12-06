// Gera o PDF do relatório (jsPDF + autotable, carregados só quando precisa).
import { $, brl, fmtData, hoje, r2 } from './util.js';
import { toast } from './estado.js';
import { rDados, periodo } from './relatorio.js';

const loadJS = src => new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
async function libsPDF() {
  if (window.jspdf && window.jspdf.jsPDF.API.autoTable) return;
  try { await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); } catch { await loadJS('https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'); }
  try { await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'); } catch { await loadJS('https://unpkg.com/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js'); }
}
async function logoURL() {
  try { const b = await (await fetch('logo-pdf.jpg')).blob(); return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); }
  catch { return null; }
}
/** O PDF usa a fonte padrão (Latin-1): troca traços especiais e tira o resto. */
const pdfTxt = t => String(t ?? '').replace(/[−–—]/g, '-').replace(/[^\x00-\xFF]/g, '');

export async function montarPDF() {
  await libsPDF(); const g = rDados(); const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const W = doc.internal.pageSize.getWidth(), M = 40, NAVY = [28, 58, 110], GRAY = [90, 99, 119];
  const logo = await logoURL();
  const cab = () => {
    if (logo) doc.addImage(logo, 'JPEG', M, 30, 56, 46, 'logo');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13.5); doc.setTextColor(...NAVY); doc.text('Relatório de serviços', W - M, 50, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GRAY); doc.text(pdfTxt(periodo()) + '  |  Emitido em ' + fmtData(hoje()), W - M, 63, { align: 'right' });
    doc.setDrawColor(...NAVY); doc.setLineWidth(1.2); doc.line(M, 86, W - M, 86); return 106;
  };
  let y = cab();
  g.forEach((x, i) => {
    if (i > 0) y = doc.lastAutoTable.finalY + 24;
    if (y > doc.internal.pageSize.getHeight() - 120) { doc.addPage(); y = cab(); }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...NAVY); doc.text(pdfTxt('Cliente: ' + x.c), M, y);
    doc.autoTable({
      startY: y + 8, margin: { left: M, right: M }, head: [['Data', 'Serviço', 'Qtd', 'Preço tabela', 'Desconto', 'Total']],
      body: x.it.map(l => [fmtData(l.data), l.info ? pdfTxt(l.serv) + '\n' + pdfTxt(l.info) : pdfTxt(l.serv), String(l.q), brl(l.ch), l.desc ? '- ' + brl(l.desc) : '-', brl(l.total)]).map(r => r.map(pdfTxt)),
      foot: [['', 'Subtotal', String(x.q), pdfTxt(brl(x.bruto)), x.desc ? pdfTxt('- ' + brl(x.desc)) : '-', pdfTxt(brl(x.total))]],
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 4.5, textColor: [21, 23, 28], lineColor: [227, 229, 234], lineWidth: { bottom: .5 } },
      headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold' }, footStyles: { fillColor: [243, 245, 250], textColor: NAVY, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 53 }, 2: { halign: 'right', cellWidth: 29 }, 3: { halign: 'right', cellWidth: 66 }, 4: { halign: 'right', cellWidth: 61, textColor: [176, 49, 90] }, 5: { halign: 'right', cellWidth: 66 } },
      didParseCell: d => { if ((d.section === 'head' || d.section === 'foot') && d.column.index >= 2) d.cell.styles.halign = 'right'; },
      // Serviço com descrição: nome em preto e descrição menor em cinza
      willDrawCell: d => { if (d.section === 'body' && d.column.index === 1 && x.it[d.row.index].info) { d.cell._sv = true; d.cell.text = []; } },
      didDrawCell: d => {
        if (!d.cell._sv) return;
        const l = x.it[d.row.index], px = d.cell.padding('left'), pt = d.cell.padding('top'), w = d.cell.width - px - d.cell.padding('right');
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(21, 23, 28);
        const n = doc.splitTextToSize(pdfTxt(l.serv), w); doc.text(n, d.cell.x + px, d.cell.y + pt + 6.4);
        doc.setFontSize(7); doc.setTextColor(...GRAY); doc.text(doc.splitTextToSize(pdfTxt(l.info), w), d.cell.x + px, d.cell.y + pt + 6.4 + n.length * 9.2 + 1);
      },
    });
    if (i === g.length - 1) {
      let fy = doc.lastAutoTable.finalY + 20;
      if (fy > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); fy = cab(); }
      const total = r2(g.reduce((a, z) => a + z.total, 0));
      doc.setFillColor(243, 245, 250); doc.roundedRect(M, fy - 13, W - 2 * M, 28, 5, 5, 'F');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GRAY); doc.text(pdfTxt(g.length === 1 ? 'Total a pagar' : 'Total geral'), M + 10, fy + 4);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...NAVY); doc.text(pdfTxt(brl(total)), W - M - 10, fy + 5, { align: 'right' });
    }
  });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...GRAY);
    doc.text('Lente da Alma  |  Foto e vídeo', M, doc.internal.pageSize.getHeight() - 24);
    doc.text(i + '/' + n, W - M, doc.internal.pageSize.getHeight() - 24, { align: 'right' });
  }
  return doc.output('blob');
}

export function initPDF() {
  $('r-pdf').addEventListener('click', async () => {
    const b = $('r-pdf'); b.disabled = true; const old = b.textContent; b.textContent = 'Gerando…'; $('r-msg').textContent = '';
    try {
      const blob = await montarPDF(); const dl = window.claude ? await window.claude.use('downloads') : null;
      if (!dl) { $('r-msg').textContent = 'O download não está disponível nesta visualização. Abra o site no Claude para baixar o PDF.'; return; }
      const g = rDados();
      const nome = 'Relatorio-' + (g.length === 1 ? g[0].c.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'clientes') + '-' + hoje() + '.pdf';
      await dl.save({ filename: nome, data: blob }); toast('PDF salvo');
    } catch (e) {
      $('r-msg').textContent = e && e.code === 'declined' ? 'Download cancelado.' : e && e.code === 'rate_limited' ? 'Aguarde um instante e tente de novo.' : 'Não foi possível gerar o PDF. Verifique a conexão e tente de novo.';
    } finally { b.textContent = old; b.disabled = !rDados().length; }
  });
}
