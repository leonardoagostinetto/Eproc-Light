import { useState } from "react";
import { Link } from "wouter";
import { ChevronRight, ChevronDown, Building2, Briefcase, FolderTree, MapPin, MoreHorizontal, Pencil, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { BusinessUnit } from "@/lib/api";

interface BusinessUnitTreeProps {
  units: BusinessUnit[];
  onEdit?: (unit: BusinessUnit) => void;
  onDelete?: (unit: BusinessUnit) => void;
  selectedId?: string;
}

function getTypeIcon(type: string) {
  switch (type) {
    case "matriz":
      return <Building2 className="h-4 w-4" />;
    case "filial":
      return <MapPin className="h-4 w-4" />;
    case "departamento":
      return <FolderTree className="h-4 w-4" />;
    case "projeto":
      return <Briefcase className="h-4 w-4" />;
    default:
      return <Building2 className="h-4 w-4" />;
  }
}

function getTypeBadgeStyle(type: string) {
  switch (type) {
    case "matriz":
      return "bg-[#003467] text-white";
    case "filial":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "departamento":
      return "bg-purple-100 text-purple-700 border-purple-200";
    case "projeto":
      return "bg-amber-100 text-amber-700 border-amber-200";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getTypeLabel(type: string) {
  switch (type) {
    case "matriz":
      return "Matriz";
    case "filial":
      return "Filial";
    case "departamento":
      return "Departamento";
    case "projeto":
      return "Projeto";
    default:
      return type;
  }
}

function getBudgetStatusColor(total: number, spent: number) {
  if (total === 0) return "bg-gray-200";
  const percent = (spent / total) * 100;
  if (percent >= 90) return "bg-red-500";
  if (percent >= 70) return "bg-amber-500";
  return "bg-[#3DDE59]";
}

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num || 0);
}

interface TreeNodeProps {
  unit: BusinessUnit;
  level: number;
  onEdit?: (unit: BusinessUnit) => void;
  onDelete?: (unit: BusinessUnit) => void;
  selectedId?: string;
}

function TreeNode({ unit, level, onEdit, onDelete, selectedId }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(level < 2);
  const hasChildren = unit.children && unit.children.length > 0;
  const budgetTotal = parseFloat(unit.budgetTotal || "0");
  const budgetSpent = parseFloat(unit.budgetSpent || "0");
  const budgetPercent = budgetTotal > 0 ? (budgetSpent / budgetTotal) * 100 : 0;

  return (
    <div className="select-none" data-testid={`tree-node-${unit.id}`}>
      <div
        className={cn(
          "flex items-center gap-2 py-2 px-2 rounded-md hover:bg-muted/50 transition-colors group",
          selectedId === unit.id && "bg-muted"
        )}
        style={{ paddingLeft: `${level * 24 + 8}px` }}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn(
            "p-0.5 rounded hover:bg-muted",
            !hasChildren && "invisible"
          )}
          data-testid={`toggle-${unit.id}`}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        <div className={cn("p-1.5 rounded", getTypeBadgeStyle(unit.type))}>
          {getTypeIcon(unit.type)}
        </div>

        <Link href={`/admin/business-units/${unit.id}`} className="flex-1 min-w-0">
          <div className="flex items-center gap-2 cursor-pointer">
            <span className="font-medium truncate" data-testid={`unit-name-${unit.id}`}>
              {unit.name}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {unit.code}
            </span>
            <Badge variant="outline" className={cn("text-xs", getTypeBadgeStyle(unit.type))}>
              {getTypeLabel(unit.type)}
            </Badge>
          </div>
        </Link>

        {unit.manager && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span className="hidden lg:inline">{unit.manager.name}</span>
          </div>
        )}

        <div className="flex items-center gap-2 w-32">
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", getBudgetStatusColor(budgetTotal, budgetSpent))}
              style={{ width: `${Math.min(budgetPercent, 100)}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatCurrency(budgetSpent)}
          </span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100"
              data-testid={`menu-${unit.id}`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit?.(unit)} data-testid={`edit-${unit.id}`}>
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete?.(unit)}
              className="text-destructive"
              data-testid={`delete-${unit.id}`}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {expanded && hasChildren && (
        <div>
          {unit.children!.map((child) => (
            <TreeNode
              key={child.id}
              unit={child}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              selectedId={selectedId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BusinessUnitTree({ units, onEdit, onDelete, selectedId }: BusinessUnitTreeProps) {
  if (!units || units.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground" data-testid="empty-tree">
        Nenhuma unidade de negócio encontrada
      </div>
    );
  }

  return (
    <div className="space-y-1" data-testid="business-unit-tree">
      {units.map((unit) => (
        <TreeNode
          key={unit.id}
          unit={unit}
          level={0}
          onEdit={onEdit}
          onDelete={onDelete}
          selectedId={selectedId}
        />
      ))}
    </div>
  );
}
