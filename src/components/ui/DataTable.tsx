import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DataColumn<T> {
  key: string;
  header: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right';
  widthClass?: string;
  hideOnMobileCard?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: DataColumn<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  mobileCardRender?: (row: T) => ReactNode;
  compact?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  mobileCardRender,
  compact = false,
  emptyTitle = 'No matching records',
  emptyDescription = 'Adjust your active search or filter criteria.',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortableColumns = useMemo(
    () => columns.filter((c) => Boolean(c.sortValue)),
    [columns],
  );

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;

    const getVal = col.sortValue;
    return [...data].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [columns, data, sortDir, sortKey]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#292929] bg-[#111111] px-5 py-12 text-center">
        <p className="font-display text-base font-medium text-[#FFFFFF]">{emptyTitle}</p>
        <p className="mt-1 max-w-md text-sm text-[#B5B5B5]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile stacked cards view (< 768px) */}
      <div className="space-y-3 md:hidden">
        {sortableColumns.length > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#292929] bg-[#0B0B0B] px-3 py-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
              Sort by
            </span>
            <div className="flex items-center gap-2">
              <select
                value={sortKey ?? ''}
                onChange={(e) => setSortKey(e.target.value || null)}
                aria-label="Sort records by column"
                className="min-h-[36px] rounded border border-[#292929] bg-[#111111] px-2.5 font-mono text-xs text-[#FFFFFF]"
              >
                <option value="">Default order</option>
                {sortableColumns.map((col) => (
                  <option key={col.key} value={col.key}>
                    {col.header}
                  </option>
                ))}
              </select>
              {sortKey && (
                <button
                  type="button"
                  onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  aria-label="Toggle sort direction"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#292929] bg-[#111111] text-[#FFFFFF]"
                >
                  {sortDir === 'asc' ? (
                    <ArrowUp className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {sortedData.map((row) => (
          <div
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            tabIndex={onRowClick ? 0 : undefined}
            onKeyDown={
              onRowClick
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onRowClick(row);
                    }
                  }
                : undefined
            }
            className={cn(
              'rounded-xl border border-[#292929] bg-[#111111] p-4 transition-colors',
              onRowClick &&
                'cursor-pointer active:bg-[#191919] hover:border-[#FFFFFF]/35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFFFFF]',
            )}
          >
            {mobileCardRender ? (
              mobileCardRender(row)
            ) : (
              <div className="space-y-3">
                {columns
                  .filter((c) => !c.hideOnMobileCard)
                  .map((col) => (
                    <div
                      key={col.key}
                      className="flex flex-col gap-1 border-b border-[#292929]/60 pb-2.5 last:border-0 last:pb-0"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
                        {col.header}
                      </span>
                      <div className="min-w-0 break-words text-sm text-[#FFFFFF]">
                        {col.render(row)}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop/Tablet table view (>= 768px) */}
      <div className="hidden overflow-hidden rounded-lg border border-[#292929] bg-[#111111] md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#292929] bg-[#0B0B0B]">
                {columns.map((col) => {
                  const sortable = Boolean(col.sortValue);
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={cn(
                        'px-4 py-3 font-mono text-[11px] font-medium uppercase tracking-wider text-[#B5B5B5]',
                        col.align === 'right' && 'text-right',
                        col.widthClass,
                      )}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className={cn(
                            'inline-flex items-center gap-1.5 transition hover:text-[#FFFFFF]',
                            col.align === 'right' && 'flex-row-reverse',
                          )}
                        >
                          <span>{col.header}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="h-3 w-3 text-[#FFFFFF]" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-[#FFFFFF]" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-50" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292929]/80">
              {sortedData.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                  className={cn(
                    'transition-colors',
                    onRowClick &&
                      'cursor-pointer hover:bg-[#191919] focus-visible:bg-[#191919] focus-visible:outline-none',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 align-middle text-[#FFFFFF]',
                        compact ? 'py-2.5' : 'py-3.5',
                        col.align === 'right' && 'text-right',
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
