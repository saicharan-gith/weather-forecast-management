import {
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridRow,
  createTableColumn,
  type TableColumnDefinition,
} from '@fluentui/react-components';
import type { ReactNode } from 'react';
import { useState } from 'react';

export interface DataTableColumn<T extends object> {
  key: keyof T | string;
  label: string;
  render: (item: T) => ReactNode;
  compare?: (a: T, b: T) => number;
}

interface DataTableProps<T extends object> {
  items: T[];
  columns: DataTableColumn<T>[];
  getRowId: (item: T) => string;
  label: string;
}

export default function DataTable<T extends object>({ items, columns, getRowId, label }: DataTableProps<T>) {
  const [sortState, setSortState] = useState<{
    sortColumn: string | number | undefined;
    sortDirection: 'ascending' | 'descending';
  }>({ sortColumn: undefined, sortDirection: 'ascending' });
  const tableColumns: TableColumnDefinition<T>[] = columns.map((column) =>
    createTableColumn<T>({
      columnId: String(column.key),
      compare: column.compare ?? ((a, b) => {
        const aValue = Reflect.get(a, String(column.key));
        const bValue = Reflect.get(b, String(column.key));
        if (typeof aValue === 'number' && typeof bValue === 'number') return aValue - bValue;
        return String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }),
      renderHeaderCell: () => column.label,
      renderCell: (item) => column.render(item),
    }),
  );

  return (
    <div className="data-grid-wrap">
      <DataGrid
        items={items}
        columns={tableColumns}
        getRowId={getRowId}
        aria-label={label}
        sortable
        sortState={sortState}
        onSortChange={(_, nextSortState) => setSortState(nextSortState)}
      >
        <DataGridHeader>
          <DataGridRow>
            {({ renderHeaderCell }) => (
              <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
            )}
          </DataGridRow>
        </DataGridHeader>
        <DataGridBody<T>>
          {({ item, rowId }) => (
            <DataGridRow<T> key={rowId}>
              {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
            </DataGridRow>
          )}
        </DataGridBody>
      </DataGrid>
      {items.length === 0 && <div className="empty-state">No records found.</div>}
    </div>
  );
}
