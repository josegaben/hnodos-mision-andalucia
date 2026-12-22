export interface PrintableSection {
  heading: string;
  items: string[];
}

export function openPrintableReport(
  title: string,
  subtitle: string,
  kpis: { label: string; value: string }[],
  sections: PrintableSection[],
  onFallback?: () => void
) {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 32px; line-height: 1.5; }
    .header { border-bottom: 3px solid #059669; padding-bottom: 14px; margin-bottom: 20px; }
    .title { font-size: 24px; font-weight: 800; margin: 0; }
    .subtitle { font-size: 13px; color: #64748b; margin-top: 4px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .kpi-label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; }
    .kpi-val { font-size: 20px; font-weight: 800; margin-top: 4px; }
    h2 { font-size: 15px; margin: 18px 0 8px; color: #065f46; }
    ul { margin: 0; padding-left: 20px; font-size: 13px; }
    li { margin-bottom: 5px; }
    .footer { margin-top: 28px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; }
    @media print { .no-print { display: none; } body { margin: 18px; } }
  </style>
</head>
<body>
  <div class="header">
    <p class="title">${esc(title)}</p>
    <p class="subtitle">${esc(subtitle)} · Generado el 21/12/2026</p>
  </div>
  <div class="kpis">
    ${kpis.map((k) => `<div class="kpi"><div class="kpi-label">${esc(k.label)}</div><div class="kpi-val">${esc(k.value)}</div></div>`).join('')}
  </div>
  ${sections.map((sec) => `<h2>${esc(sec.heading)}</h2><ul>${sec.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>`).join('')}
  <div class="footer">Misión Andalucía · Plataforma de Gestión de Nodos — Informe listo para imprimir o guardar como PDF.</div>
  <script>window.addEventListener('load', () => { setTimeout(() => { try { window.print(); } catch(e){} }, 250); });</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (win && win.document) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    return;
  }

  // Fallback si el navegador bloquea ventanas emergentes
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'resumen_ejecutivo_hnodos.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  if (onFallback) onFallback();
}
