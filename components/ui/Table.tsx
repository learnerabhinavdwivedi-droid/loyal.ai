import { ReactNode } from 'react';

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  keyExtractor: (row: T) => string;
}

export function DataTable<T>({ columns, data, emptyMessage = 'No data', onRowClick, keyExtractor }: DataTableProps<T>) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--color-border)' }}>
      <table style={{
        width: '100%', borderCollapse: 'collapse',
        fontSize: 13, fontFamily: 'var(--font-sans)',
      }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{
                padding: '0.65rem 1rem',
                background: 'var(--color-surface)',
                color: 'var(--color-text-muted)',
                fontWeight: 600, fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                textAlign: col.align || 'left',
                borderBottom: '1px solid var(--color-border)',
                width: col.width,
                whiteSpace: 'nowrap',
              }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  textAlign: 'center', padding: '2.5rem 1rem',
                  color: 'var(--color-text-muted)', fontSize: 14,
                }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map(row => (
              <tr
                key={keyExtractor(row)}
                onClick={() => onRowClick?.(row)}
                style={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background 0.1s',
                }}
                onMouseOver={(e) => {
                  if (onRowClick) (e.currentTarget.style.background = 'var(--color-surface)');
                }}
                onMouseOut={(e) => {
                  (e.currentTarget.style.background = 'transparent');
                }}
              >
                {columns.map(col => (
                  <td key={col.key} style={{
                    padding: '0.6rem 1rem',
                    borderBottom: '1px solid var(--color-border)',
                    color: 'var(--color-text-main)',
                    textAlign: col.align || 'left',
                    whiteSpace: 'nowrap',
                  }}>
                    {col.render
                      ? col.render(row)
                      : String((row as Record<string, unknown>)[col.key] ?? '')
                    }
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
