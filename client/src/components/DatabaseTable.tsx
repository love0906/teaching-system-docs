import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Field {
  name: string;
  type: string;
  constraint: string;
  description: string;
}

interface DatabaseTableProps {
  name: string;
  description: string;
  fields: Field[];
}

export default function DatabaseTable({ name, description, fields }: DatabaseTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-card hover:shadow-md transition-shadow">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
      >
        <div className="text-left">
          <h3 className="font-semibold text-foreground">{name} 表</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {isExpanded && (
        <div className="border-t border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="px-6 py-3 text-left font-semibold text-foreground">字段名</th>
                  <th className="px-6 py-3 text-left font-semibold text-foreground">数据类型</th>
                  <th className="px-6 py-3 text-left font-semibold text-foreground">约束</th>
                  <th className="px-6 py-3 text-left font-semibold text-foreground">描述</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-border hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-3 font-mono text-blue-600 dark:text-blue-400">
                      {field.name}
                    </td>
                    <td className="px-6 py-3 font-mono text-purple-600 dark:text-purple-400">
                      {field.type}
                    </td>
                    <td className="px-6 py-3 text-xs font-medium text-orange-600 dark:text-orange-400">
                      {field.constraint}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{field.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
