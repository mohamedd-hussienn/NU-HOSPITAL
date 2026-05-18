import Badge, { statusTone } from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import { humanize } from "../../utils/format";

export default function StatusTable({ rows, columns, emptyTitle }) {
  if (!rows?.length) return <EmptyState title={emptyTitle} />;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
        <thead>
          <tr className="text-xs font-semibold uppercase text-slate-400">
            {columns.map((column) => (
              <th className="px-4 py-3" key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr className="hover:bg-slate-50" key={row.id}>
              {columns.map((column) => (
                <td className="px-4 py-3 align-top text-slate-700" key={column.key}>
                  {column.status ? (
                    <Badge tone={statusTone(row[column.key])}>{humanize(row[column.key])}</Badge>
                  ) : column.render ? (
                    column.render(row)
                  ) : (
                    row[column.key] || "—"
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
