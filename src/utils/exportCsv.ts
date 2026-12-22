export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const esc = (v: string | number | boolean | null | undefined): string => {
    const raw = v === null || v === undefined ? '' : String(v);
    return /[";\n\r,]/.test(raw) ? `"${raw.replace(/"/g, '""')}"` : raw;
  };
  const csv = ['\uFEFF' + headers.map(esc).join(';'), ...rows.map((r) => r.map(esc).join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
