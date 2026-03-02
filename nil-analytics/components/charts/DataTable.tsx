"use client";

import { useState, useMemo, type ReactNode } from "react";

interface Column {
  key: string;
  label: string;
  format?: (value: unknown) => string;
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
  align?: "left" | "right" | "center";
}

interface DataTableProps {
  columns: Column[];
  data: Record<string, unknown>[];
  maxRows?: number;
}

type SortDir = "asc" | "desc";

export default function DataTable({
  columns,
  data,
  maxRows = 20,
}: DataTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sorted = useMemo(() => {
    const rows = [...data];
    if (sortKey) {
      rows.sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDir === "asc" ? aVal - bVal : bVal - aVal;
        }
        const aStr = String(aVal);
        const bStr = String(bVal);
        return sortDir === "asc"
          ? aStr.localeCompare(bStr)
          : bStr.localeCompare(aStr);
      });
    }
    return rows.slice(0, maxRows);
  }, [data, sortKey, sortDir, maxRows]);

  const alignClass = (align?: string) => {
    if (align === "right") return "text-right";
    if (align === "center") return "text-center";
    return "text-left";
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-nil-grid">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-nil-grid bg-nil-bg">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`cursor-pointer px-4 py-3 font-medium text-nil-muted hover:text-white ${alignClass(
                  col.align
                )}`}
                onClick={() => handleSort(col.key)}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {sortKey === col.key && (
                    <span className="text-nil-green">
                      {sortDir === "asc" ? "\u25B2" : "\u25BC"}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr
              key={i}
              className="border-b border-nil-grid transition-colors hover:bg-nil-card/50"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 ${alignClass(col.align)}`}
                >
                  {col.render
                    ? col.render(row[col.key], row)
                    : col.format
                    ? col.format(row[col.key])
                    : String(row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-nil-muted"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
