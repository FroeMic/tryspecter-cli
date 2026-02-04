import { stringify } from 'csv-stringify/sync';

function flattenObject(
  obj: Record<string, unknown>,
  prefix = ''
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (value === null || value === undefined) {
      result[newKey] = '';
    } else if (Array.isArray(value)) {
      result[newKey] = value
        .map((v) =>
          typeof v === 'object' ? JSON.stringify(v) : String(v)
        )
        .join(';');
    } else if (typeof value === 'object') {
      Object.assign(
        result,
        flattenObject(value as Record<string, unknown>, newKey)
      );
    } else {
      result[newKey] = String(value);
    }
  }

  return result;
}

export function formatCsv(data: Record<string, unknown>[]): string {
  if (data.length === 0) {
    return '';
  }

  const flattened = data.map((row) => flattenObject(row));

  // Get all unique keys across all rows
  const allKeys = new Set<string>();
  for (const row of flattened) {
    for (const key of Object.keys(row)) {
      allKeys.add(key);
    }
  }
  const columns = Array.from(allKeys).sort();

  // Build rows with all columns
  const rows = flattened.map((row) => {
    const result: Record<string, string> = {};
    for (const col of columns) {
      result[col] = row[col] ?? '';
    }
    return result;
  });

  return stringify(rows, { header: true, columns });
}
