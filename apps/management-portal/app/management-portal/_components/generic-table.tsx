"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function formatValue(key: string, value: unknown, item: { id: string }): string {
  if (value === null || value === undefined) return "—";
  if (key === "amount" && typeof value === "number") {
    if (item.id.startsWith("CQ-") && value === 0) return "Custom bid";
    return `$${value.toLocaleString()}`;
  }
  if (key === "text" && typeof value === "string") {
    return value.length > 80 ? `${value.slice(0, 80)}…` : value;
  }
  if (key === "date" && typeof value === "string") return value;
  return String(value);
}

function StatusSelect({
  id,
  status,
  options,
  api,
  onUpdate,
}: {
  id: string;
  status: string;
  options: string[];
  api: string;
  onUpdate: () => void;
}) {
  const [value, setValue] = React.useState(status);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setValue(status);
  }, [status]);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: value }),
      });
      if (res.ok) {
        onUpdate();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button size="sm" onClick={save} disabled={saving}>
        {saving ? "Saving" : "Save"}
      </Button>
    </div>
  );
}

type Column = { key: string; label: string };

export function GenericTable<T extends { id: string; status: string }>({
  title,
  description,
  items,
  columns,
  statusOptions,
  api,
  onUpdate,
  actions,
}: {
  title: string;
  description: string;
  items: T[];
  columns: Column[];
  statusOptions: string[];
  api: string;
  onUpdate: () => void;
  actions?: (item: T) => React.ReactNode;
}) {
  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                {columns.map((col) => (
                  <th key={col.key} className="py-2 pr-4 text-left font-medium text-muted-foreground">
                    {col.label}
                  </th>
                ))}
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Status</th>
                {actions && <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  {columns.map((col) => (
                    <td key={col.key} className="py-3 pr-4">
                      {formatValue(col.key, item[col.key as keyof T], item)}
                    </td>
                  ))}
                  <td className="py-3 pr-4">
                    <StatusSelect
                      id={item.id}
                      status={item.status}
                      options={statusOptions}
                      api={api}
                      onUpdate={onUpdate}
                    />
                  </td>
                  {actions && <td className="py-3 pr-4">{actions(item)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
