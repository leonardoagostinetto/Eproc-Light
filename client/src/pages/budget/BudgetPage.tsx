import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { AlertTriangle, DollarSign, PieChart, TrendingUp } from "lucide-react";

const budgetData = [
  { department: "Hardware TI", allocated: 500000, spent: 350000, remaining: 150000 },
  { department: "Licenças de Software", allocated: 300000, spent: 280000, remaining: 20000 },
  { department: "Marketing", allocated: 450000, spent: 200000, remaining: 250000 },
  { department: "Operações Escritório", allocated: 150000, spent: 45000, remaining: 105000 },
  { department: "Consultoria", allocated: 200000, spent: 120000, remaining: 80000 },
];

export default function BudgetPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Controle Orçamentário</h1>
        <p className="text-muted-foreground">Monitore gastos por departamento e alocações restantes.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-emerald-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Orçamento Total (T1)</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">R$ 1.600.000</div>
           </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Total Gasto</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">R$ 995.000</div>
             <p className="text-xs text-muted-foreground mt-1">62% utilização</p>
           </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Restante</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">R$ 605.000</div>
           </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Utilização do Orçamento por Departamento</CardTitle>
            <CardDescription>Alocado vs Gasto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="department" type="category" width={100} tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Bar dataKey="spent" stackId="a" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Gasto" />
                  <Bar dataKey="remaining" stackId="a" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} name="Restante" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas Críticos</CardTitle>
            <CardDescription>Departamentos próximos do limite orçamentário.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-start gap-4 p-4 border rounded-lg bg-red-50 border-red-100">
               <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
               <div>
                 <h4 className="font-medium text-red-900">Crítico: Licenças de Software</h4>
                 <p className="text-sm text-red-700 mt-1">
                   Apenas 6% do orçamento restante. Renovações futuras do Salesforce podem ser bloqueadas.
                 </p>
                 <Progress value={94} className="h-2 mt-3 bg-red-200" indicatorClassName="bg-red-600" />
               </div>
             </div>

             <div className="flex items-start gap-4 p-4 border rounded-lg bg-amber-50 border-amber-100">
               <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
               <div>
                 <h4 className="font-medium text-amber-900">Aviso: Hardware TI</h4>
                 <p className="text-sm text-amber-700 mt-1">
                   70% do orçamento utilizado. Revise requisições de notebooks pendentes.
                 </p>
                 <Progress value={70} className="h-2 mt-3 bg-amber-200" indicatorClassName="bg-amber-600" />
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
