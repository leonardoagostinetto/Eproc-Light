import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Filter, SlidersHorizontal } from "lucide-react";

export default function SearchPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Advanced Search</h1>
        <p className="text-muted-foreground">Find anything across requests, proposals, companies, and items.</p>
      </div>

      <Card className="border-none shadow-md bg-muted/30">
        <CardContent className="p-6">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input className="pl-10 h-11 text-lg bg-background" placeholder="Search for keywords, IDs, or tags..." />
            </div>
            <Button size="lg" className="h-11 px-8">Search</Button>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-6">
             <div className="flex items-center space-x-2">
               <Checkbox id="req" defaultChecked />
               <label htmlFor="req" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Requests</label>
             </div>
             <div className="flex items-center space-x-2">
               <Checkbox id="prop" defaultChecked />
               <label htmlFor="prop" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Proposals</label>
             </div>
             <div className="flex items-center space-x-2">
               <Checkbox id="comp" defaultChecked />
               <label htmlFor="comp" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Companies</label>
             </div>
             <div className="flex items-center space-x-2">
               <Checkbox id="item" />
               <label htmlFor="item" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Line Items</label>
             </div>
             
             <div className="ml-auto">
               <Button variant="ghost" size="sm" className="text-primary">
                 <SlidersHorizontal className="h-4 w-4 mr-2" /> More Filters
               </Button>
             </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center py-20 text-muted-foreground">
         <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
         <h3 className="text-lg font-medium">Enter a query to start searching</h3>
         <p>Use specific keywords like "MacBook Pro" or "RFP-2025" for better results.</p>
      </div>
    </div>
  );
}
