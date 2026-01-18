import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  ArrowRight, 
  Check, 
  Calendar as CalendarIcon, 
  Paperclip, 
  Plus, 
  Trash2 
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function CreateRequestPage() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else setLocation("/requests"); // Finish
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-heading font-bold text-foreground">Create Request</h1>
        <p className="text-muted-foreground">Define your needs and start the procurement process.</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between px-8 py-4 bg-card border rounded-lg shadow-sm">
        <StepIndicator step={1} currentStep={step} label="Basic Info" />
        <div className={`h-px flex-1 mx-4 ${step > 1 ? 'bg-primary' : 'bg-muted'}`} />
        <StepIndicator step={2} currentStep={step} label="Items & Details" />
        <div className={`h-px flex-1 mx-4 ${step > 2 ? 'bg-primary' : 'bg-muted'}`} />
        <StepIndicator step={3} currentStep={step} label="Review" />
      </div>

      <Card className="shadow-md border-none">
        <CardHeader>
           <CardTitle>{step === 1 ? 'General Information' : step === 2 ? 'Line Items' : 'Review & Submit'}</CardTitle>
           <CardDescription>
             {step === 1 ? 'Provide the basic details for your request.' : step === 2 ? 'Add the products or services you need.' : 'Review all details before publishing.'}
           </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="title">Request Title</Label>
                <Input id="title" placeholder="e.g. Q1 Marketing Materials" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Request Type</Label>
                  <Select defaultValue="rfq">
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rfq">RFQ (Request for Quote)</SelectItem>
                      <SelectItem value="rfp">RFP (Request for Proposal)</SelectItem>
                      <SelectItem value="req">Purchase Requisition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Expected Delivery</Label>
                  <Button variant="outline" className="w-full justify-start text-left font-normal text-muted-foreground">
                    <CalendarIcon className="mr-2 h-4 w-4" /> Pick a date
                  </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description & Scope</Label>
                <Textarea id="description" placeholder="Describe your requirements in detail..." className="min-h-[120px]" />
              </div>
            </div>
          )}

          {step === 2 && (
             <div className="space-y-4">
               <div className="border rounded-lg p-4 bg-muted/20 space-y-4">
                 <div className="grid grid-cols-12 gap-4 items-end">
                   <div className="col-span-6 grid gap-2">
                     <Label>Item Name</Label>
                     <Input placeholder="Product or Service Name" />
                   </div>
                   <div className="col-span-2 grid gap-2">
                     <Label>Qty</Label>
                     <Input type="number" placeholder="1" />
                   </div>
                   <div className="col-span-3 grid gap-2">
                     <Label>Budget (Est.)</Label>
                     <Input placeholder="$ 0.00" />
                   </div>
                   <div className="col-span-1">
                     <Button variant="ghost" size="icon" className="text-destructive">
                       <Trash2 className="h-4 w-4" />
                     </Button>
                   </div>
                 </div>
                 <div className="grid gap-2">
                   <Label>Description</Label>
                   <Textarea placeholder="Item specifications..." className="h-20" />
                 </div>
               </div>
               
               <Button variant="outline" className="w-full border-dashed">
                 <Plus className="mr-2 h-4 w-4" /> Add Line Item
               </Button>

               <div className="pt-4 border-t">
                 <Label>Attachments</Label>
                 <div className="mt-2 border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors">
                   <Paperclip className="h-8 w-8 mb-2" />
                   <p className="text-sm">Drag & drop files here, or click to browse</p>
                 </div>
               </div>
             </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="bg-muted/30 p-4 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Title:</span>
                    <p className="font-medium">Q1 Marketing Materials</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <p className="font-medium">RFQ</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Description:</span>
                    <p className="mt-1">Looking for a supplier to provide branded merchandise for our upcoming Q1 events.</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Line Items</h4>
                <div className="border rounded-md divide-y">
                  <div className="p-3 flex justify-between items-center text-sm">
                    <span className="font-medium">Branded T-Shirts (Cotton)</span>
                    <span className="text-muted-foreground">Qty: 500 • Est: $5,000</span>
                  </div>
                  <div className="p-3 flex justify-between items-center text-sm">
                    <span className="font-medium">Logo Notebooks</span>
                    <span className="text-muted-foreground">Qty: 200 • Est: $2,000</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t p-6">
          <Button variant="ghost" onClick={handleBack} disabled={step === 1}>
            Back
          </Button>
          <Button onClick={handleNext} className="gap-2">
            {step === 3 ? 'Submit Request' : 'Next Step'} <ArrowRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function StepIndicator({ step, currentStep, label }: { step: number, currentStep: number, label: string }) {
  const isActive = currentStep >= step;
  const isCompleted = currentStep > step;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
        ${isCompleted ? 'bg-primary text-primary-foreground' : isActive ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : 'bg-muted text-muted-foreground'}
      `}>
        {isCompleted ? <Check className="h-4 w-4" /> : step}
      </div>
      <span className={`text-xs font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}
