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
  { department: "IT Hardware", allocated: 500000, spent: 350000, remaining: 150000 },
  { department: "Software Licenses", allocated: 300000, spent: 280000, remaining: 20000 },
  { department: "Marketing", allocated: 450000, spent: 200000, remaining: 250000 },
  { department: "Office Ops", allocated: 150000, spent: 45000, remaining: 105000 },
  { department: "Consulting", allocated: 200000, spent: 120000, remaining: 80000 },
];

export default function BudgetPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Budget Control</h1>
        <p className="text-muted-foreground">Monitor departmental spend and remaining allocations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-emerald-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget (Q1)</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">$1,600,000</div>
           </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">$995,000</div>
             <p className="text-xs text-muted-foreground mt-1">62% utilization</p>
           </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-muted-foreground">Remaining</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-2xl font-bold">$605,000</div>
           </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget Utilization by Department</CardTitle>
            <CardDescription>Allocated vs Spent</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="department" type="category" width={100} tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Bar dataKey="spent" stackId="a" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Spent" />
                  <Bar dataKey="remaining" stackId="a" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} name="Remaining" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Critical Alerts</CardTitle>
            <CardDescription>Departments nearing budget limits.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-start gap-4 p-4 border rounded-lg bg-red-50 border-red-100">
               <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
               <div>
                 <h4 className="font-medium text-red-900">Software Licenses Critical</h4>
                 <p className="text-sm text-red-700 mt-1">
                   Only 6% budget remaining. Upcoming renewals for Salesforce may be blocked.
                 </p>
                 <Progress value={94} className="h-2 mt-3 bg-red-200" indicatorClassName="bg-red-600" />
               </div>
             </div>

             <div className="flex items-start gap-4 p-4 border rounded-lg bg-amber-50 border-amber-100">
               <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
               <div>
                 <h4 className="font-medium text-amber-900">IT Hardware Warning</h4>
                 <p className="text-sm text-amber-700 mt-1">
                   70% budget utilized. Review pending laptop requests.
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
