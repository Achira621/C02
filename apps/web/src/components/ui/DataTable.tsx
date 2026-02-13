import { ReactNode } from 'react';

interface Column<T> {
    key: string;
    label: string;
    render?: (item: T) => ReactNode;
    align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    onRowClick?: (item: T) => void;
    emptyMessage?: string;
}

export function DataTable<T extends Record<string, any>>({
    columns,
    data,
    onRowClick,
    emptyMessage = 'No data available'
}: DataTableProps<T>) {
    if (data.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 font-mono text-sm">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-white/10">
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={` py-4 px-4 text-${column.align || 'left'} font-mono text-xs text-gray-500 uppercase tracking-wider`}
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item, idx) => (
                        <tr
                            key={idx}
                            onClick={() => onRowClick?.(item)}
                            className={`border-b border-white/5 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-white/5' : ''
                                }`}
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className={`py-4 px-4 text-${column.align || 'left'}`}
                                >
                                    {column.render ? column.render(item) : item[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
