import type { TableCell, TableColumn } from '../../types';
import { TopicBadge } from '../TopicBadge';

interface DataTableBlockProps {
  readonly caption: string;
  readonly columns: readonly TableColumn[];
  readonly rows: readonly Record<string, TableCell>[];
}

function renderCell(cell: TableCell | undefined) {
  if (!cell) return null;
  switch (cell.kind) {
    case 'text':
      return cell.value;
    case 'code':
      return <code>{cell.value}</code>;
    case 'number':
      return cell.value;
    case 'badge':
      return <TopicBadge tone={cell.tone} label={cell.label} />;
    default: {
      const _exhaustive: never = cell;
      return _exhaustive;
    }
  }
}

export function DataTableBlock({
  caption,
  columns,
  rows,
}: DataTableBlockProps) {
  return (
    <div className="np-table-wrap">
      <table className="np-data-table">
        <caption className="np-sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={col.align === 'right' ? 'num' : undefined}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {columns.map((col) => {
                const cell = row[col.key];
                const classes = [
                  col.align === 'right' ? 'num' : '',
                  cell?.kind === 'number' && cell.tone === 'negative'
                    ? 'neg'
                    : '',
                  cell?.kind === 'number' && cell.tone === 'positive'
                    ? 'pos'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <td key={col.key} className={classes || undefined}>
                    {renderCell(cell)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
