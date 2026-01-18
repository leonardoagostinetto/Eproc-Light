import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Download, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  FileText,
  Clock,
  DollarSign
} from "lucide-react";
import { Link, useRoute } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

export default function ProposalDetailPage() {
  const [, params] = useRoute("/proposals/:id");
  const id = params?.id || "PROP-001";

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <Link href="/proposals" className="hover:text-foreground transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Proposals
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{id}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-heading font-bold text-foreground">TechCorp Inc. Proposal</h1>
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200">Received</Badge>
          </div>
          <p className="text-muted-foreground">Reference: <span className="font-mono text-foreground">RFP-2026-002</span> • Enterprise Cloud Migration</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <MessageSquare className="h-4 w-4" /> Negotiate
          </Button>
          <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
            <CheckCircle className="h-4 w-4" /> Award Proposal
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
            <XCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Proposal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="items">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="items">Items & Pricing</TabsTrigger>
                <TabsTrigger value="docs">Documents</TabsTrigger>
                <TabsTrigger value="terms">Terms & Conditions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="items" className="space-y-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Cloud Server Instances (c5.xlarge)</div>
                        <div className="text-xs text-muted-foreground">3-year reserved instances, US-East region</div>
                      </TableCell>
                      <TableCell className="text-right">50</TableCell>
                      <TableCell className="text-right">$1,200.00</TableCell>
                      <TableCell className="text-right font-medium">$60,000.00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Migration Services</div>
                        <div className="text-xs text-muted-foreground">Professional services, 400 hours</div>
                      </TableCell>
                      <TableCell className="text-right">1</TableCell>
                      <TableCell className="text-right">$45,000.00</TableCell>
                      <TableCell className="text-right font-medium">$45,000.00</TableCell>
                    </TableRow>
                     <TableRow>
                      <TableCell>
                        <div className="font-medium">Support Plan (Premium)</div>
                        <div className="text-xs text-muted-foreground">24/7 coverage, 15min response time</div>
                      </TableCell>
                      <TableCell className="text-right">12</TableCell>
                      <TableCell className="text-right">$833.33</TableCell>
                      <TableCell className="text-right font-medium">$10,000.00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                
                <div className="flex flex-col items-end space-y-2 pt-4 border-t">
                  <div className="flex justify-between w-64 text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>$115,000.00</span>
                  </div>
                  <div className="flex justify-between w-64 text-sm">
                    <span className="text-muted-foreground">Tax (0%):</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between w-64 text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">$115,000.00</span>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="docs" className="space-y-4">
                 <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-medium">Technical_Proposal_v1.pdf</div>
                        <div className="text-xs text-muted-foreground">2.4 MB • Uploaded Jan 16, 2026</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                 </div>
                 <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-50 text-green-600 rounded">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-medium">SLA_Agreement.docx</div>
                        <div className="text-xs text-muted-foreground">1.1 MB • Uploaded Jan 16, 2026</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                 </div>
              </TabsContent>

              <TabsContent value="terms">
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <h4 className="text-foreground font-medium mb-2">Payment Terms</h4>
                  <p>Net 30 days from invoice date. 50% deposit required for professional services.</p>
                  
                  <h4 className="text-foreground font-medium mt-4 mb-2">Delivery Timeline</h4>
                  <p>Project kick-off within 5 business days of contract signature. Migration estimated to take 8 weeks.</p>
                  
                  <h4 className="text-foreground font-medium mt-4 mb-2">Warranty</h4>
                  <p>Standard 12-month warranty on all deployed configurations.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Supplier Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center font-bold text-primary">T</div>
                <div>
                  <div className="font-medium">TechCorp Inc.</div>
                  <div className="text-xs text-muted-foreground">San Francisco, CA</div>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating</span>
                  <div className="flex items-center gap-1 font-medium">4.8 <span className="text-amber-500">★</span></div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verified</span>
                  <span className="text-emerald-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Yes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Projects</span>
                  <span>12 delivered</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4 text-xs">View Full Profile</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative border-l border-border ml-2 pl-6 pb-2">
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                  <div className="text-sm font-medium">Proposal Received</div>
                  <div className="text-xs text-muted-foreground">Jan 16, 10:30 AM</div>
                </div>
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 border-muted bg-muted" />
                  <div className="text-sm font-medium text-muted-foreground">RFP Sent</div>
                  <div className="text-xs text-muted-foreground">Jan 10, 09:00 AM</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
