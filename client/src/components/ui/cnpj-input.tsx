import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { validateCNPJ } from "@shared/fiscal";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface CNPJInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string, isValid: boolean) => void;
  showValidation?: boolean;
}

const CNPJInput = React.forwardRef<HTMLInputElement, CNPJInputProps>(
  ({ className, value, onChange, showValidation = true, ...props }, ref) => {
    const [isTouched, setIsTouched] = React.useState(false);
    
    const formatAsYouType = (input: string): string => {
      const digits = input.replace(/\D/g, "").slice(0, 14);
      
      if (digits.length <= 2) return digits;
      if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
      if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
      if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
      return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = formatAsYouType(e.target.value);
      const validation = validateCNPJ(formatted);
      onChange(formatted, validation.valid);
    };

    const handleBlur = () => {
      setIsTouched(true);
    };

    const validation = validateCNPJ(value);
    const showError = showValidation && isTouched && value.length > 0 && !validation.valid;
    const showSuccess = showValidation && isTouched && validation.valid;

    return (
      <div className="space-y-1">
        <div className="relative">
          <Input
            ref={ref}
            type="text"
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="XX.XXX.XXX/XXXX-XX"
            className={cn(
              showError && "border-red-500 focus-visible:ring-red-500",
              showSuccess && "border-[#3DDE59] focus-visible:ring-[#3DDE59]",
              "pr-10",
              className
            )}
            data-testid="input-cnpj"
            {...props}
          />
          {showError && (
            <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
          )}
          {showSuccess && (
            <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3DDE59]" />
          )}
        </div>
        {showError && (
          <p className="text-xs text-red-500" data-testid="error-cnpj">
            {validation.error}
          </p>
        )}
      </div>
    );
  }
);

CNPJInput.displayName = "CNPJInput";

export { CNPJInput };
