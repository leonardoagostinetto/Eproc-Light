import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  MoreHorizontal, 
  Plus, 
  Filter, 
  Download, 
  Search,
  ArrowUpDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

const requestsData = [
  { id: "RFQ-2026-001", title: "Enterprise Cloud Migration", type: "RFQ", supplier: "TechCorp Inc.", status: "Negotiation", amount: "$120,000", created: "2026-01-15", owner: "Sarah Connor" },
  { id: "RFP-2026-002", title: "Global Logistics Partner", type: "RFP", supplier: "DHL Express", status: "Evaluation", amount: "$850,000", created: "2026-01-14", owner: "John Smith" },
  { id: "REQ-2026-003", title: "Q1 Office Supplies", type: "Requisition", supplier: "OfficeDepot", status: "Approved", amount: "$4,500", created: "2026-01-14", owner: "Mike Ross" },
  { id: "RFI-2026-004", title: "AI Analytics Tools", type: "RFI", supplier: "Multiple", status: "Open", amount: "N/A", created: "2026-01-12", owner: "Sarah Connor" },
  { id: "REQ-2026-005", title: "Marketing Agency Retainer", type: "Requisition", supplier: "Pending", status: "Review", amount: "$35,000", created: "2026-01-12", owner: "Jessica Pearson" },
  { id: "REQ-2026-006", title: "Employee Laptops Batch 2", type: "Requisition", supplier: "Dell Enterprise", status: "Draft", amount: "$45,000", created: "2026-01-10", owner: "Mike Ross" },
  { id: "RFQ-2026-007", title: "Security Audit Services", type: "RFQ", supplier: "SecureOne", status: "Closed", amount: "$25,000", created: "2026-01-05", owner: "Harvey Specter" },
];

export default function RequestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Requests</h1>
          <p className="text-muted-foreground">Manage all your RFPs, RFQs, and Purchase Requisitions.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Download className="h-4 w-4" /> Export
           </Button>
           <Link href="/requests/new">
             <Button className="gap-2 shadow-md bg-[#003467] text-white hover:bg-[#002850]">
               <Plus className="h-4 w-4" /> New Request
             </Button>
           </Link>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input placeholder="Search by ID, title, or supplier..." className="pl-9" />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select defaultValue="all">
                 <SelectTrigger className="w-[130px]">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Status</SelectItem>
                   <SelectItem value="open">Open</SelectItem>
                   <SelectItem value="approved">Approved</SelectItem>
                   <SelectItem value="draft">Draft</SelectItem>
                 </SelectContent>
               </Select>
               
               <Select defaultValue="all">
                 <SelectTrigger className="w-[130px]">
                   <SelectValue placeholder="Type" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Types</SelectItem>
                   <SelectItem value="rfq">RFQ</SelectItem>
                   <SelectItem value="rfp">RFP</SelectItem>
                   <SelectItem value="req">Requisition</SelectItem>
                 </SelectContent>
               </Select>

               <Button variant="outline" size="icon">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[120px]">ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    <Button variant="ghost" size="sm" className="-ml-3 h-8 data-[state=open]:bg-accent">
                      Amount <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Created</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requestsData.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/30 cursor-pointer group transition-colors">
                    <TableCell className="font-mono text-xs font-medium text-primary">{req.id}</TableCell>
                    <TableCell className="font-medium">
                      {req.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal text-xs">{req.type}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{req.supplier}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{req.owner}</TableCell>
                    <TableCell>
                      <StatusBadge status={req.status} />
                    </TableCell>
                    <TableCell className="text-right font-medium">{req.amount}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">{req.created}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>View Proposals</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Edit Request</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-end space-x-2 py-4">
            <Button variant="outline" size="sm">Previous</Button>
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Negotiation: "bg-blue-50 text-blue-700 border-blue-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Review: "bg-amber-50 text-amber-700 border-amber-200",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
    Evaluation: "bg-purple-50 text-purple-700 border-purple-200",
    Closed: "bg-gray-100 text-gray-500 border-gray-200",
    Open: "bg-sky-50 text-sky-700 border-sky-200",
  };

  const style = styles[status] || styles.Draft;

  return (
    <Badge variant="outline" className={`${style} border px-2.5 py-0.5 font-medium`}>
      {status}
    </Badge>
  );
}
