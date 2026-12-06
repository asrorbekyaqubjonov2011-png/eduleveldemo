export type CsvCell = string | number | null | undefined;

// Spreadsheet applications may execute a cell beginning with one of these
// characters as a formula. Owner exports contain user supplied names, phone
// numbers and messages, so neutralise the value before applying CSV quoting.
const neutralizeSpreadsheetFormula = (value: string): string =>
  /^[\t\r ]*[=+\-@]/.test(value) ? `'${value}` : value;

export function serializeCsv(rows: CsvCell[][]): string {
  const cell = (value: CsvCell) => {
    const raw = String(value ?? '');
    const safe = typeof value === 'number' ? raw : neutralizeSpreadsheetFormula(raw);
    return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };

  return '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

/** Saves rows as a CSV file (Excel/Sheets compatible UTF-8, formula-safe). */
export function downloadCsv(filename: string, rows: CsvCell[][]): void {
  const blob = new Blob([serializeCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
