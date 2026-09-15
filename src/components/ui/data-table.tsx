import type { ReactNode } from "react";

type DataTableProps = {
  caption: string;
  columns: readonly string[];
  children?: ReactNode;
  emptyMessage?: string;
};

export function DataTable({
  caption,
  columns,
  children,
  emptyMessage = "No records yet.",
}: DataTableProps) {
  return (
    <div className="border-line bg-surface overflow-x-auto rounded-md border">
      <table className="w-full min-w-[44rem] border-collapse text-start text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-subtle text-start">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="text-muted px-4 py-3 text-start font-semibold"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children ?? (
            <tr>
              <td colSpan={columns.length} className="text-muted px-4 py-12 text-center">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
