import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { FileText, Filter, Search, MoreHorizontal, ArrowUpRight, Check, X, Eye } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const proposals = [
  { id: "PROP-001", rfp: "RFP-2026-002", supplier: "TechCorp Inc.", amount: "$115,000", submitted: "2026-01-16", status: "Received", score: 85 },
  { id: "PROP-002", rfp: "RFP-2026-002", supplier: "CloudNine Servers", amount: "$122,500", submitted: "2026-01-16", status: "Received", score: 82 },
  { id: "PROP-003", rfp: "REQ-2026-005", supplier: "Creative Minds", amount: "$32,000", submitted: "2026-01-14", status: "Under Review", score: 90 },
  { id: "PROP-004", rfp: "REQ-2026-001", supplier: "Global Logistics", amount: "$840,000", submitted: "2026-01-15", status: "Negotiating", score: 78 },
  { id: "PROP-005", rfp: "REQ-2026-003", supplier: "OfficeDepot", amount: "$4,200", submitted: "2026-01-14", status: "Approved", score: 95 },
];

export default function ProposalsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Proposals</h1>
          <p className="text-muted-foreground">Manage and evaluate supplier proposals.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             Compare Selected
           </Button>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input placeholder="Search proposals..." className="pl-9" />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select defaultValue="all">
                 <SelectTrigger className="w-[150px]">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Status</SelectItem>
                   <SelectItem value="received">Received</SelectItem>
                   <SelectItem value="review">Under Review</SelectItem>
                   <SelectItem value="negotiating">Negotiating</SelectItem>
                   <SelectItem value="approved">Approved</SelectItem>
                   <SelectItem value="rejected">Rejected</SelectItem>
                 </SelectContent>
               </Select>
               
               <Button variant="outline" size="icon">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proposal ID</TableHead>
                <TableHead>RFP Reference</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Submitted</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposals.map((prop) => (
                <TableRow key={prop.id} className="hover:bg-muted/30 group">
                  <TableCell className="font-mono text-xs font-medium text-primary">
                    <Link href={`/proposals/${prop.id}`} className="hover:underline">{prop.id}</Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{prop.rfp}</TableCell>
                  <TableCell className="font-medium">{prop.supplier}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(prop.status)}>
                      {prop.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${prop.score >= 90 ? 'bg-emerald-500' : prop.score >= 80 ? 'bg-blue-500' : 'bg-amber-500'}`} 
                          style={{ width: `${prop.score}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{prop.score}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">{prop.amount}</TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">{prop.submitted}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/proposals/${prop.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                           <ArrowUpRight className="mr-2 h-4 w-4" /> Compare
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-emerald-600">
                           <Check className="mr-2 h-4 w-4" /> Accept
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                           <X className="mr-2 h-4 w-4" /> Reject
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "received": return "bg-blue-50 text-blue-700 border-blue-200";
    case "under review": return "bg-purple-50 text-purple-700 border-purple-200";
    case "negotiating": return "bg-amber-50 text-amber-700 border-amber-200";
    case "approved": return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejected": return "bg-red-50 text-red-700 border-red-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}
