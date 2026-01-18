// Brazilian Fiscal Utilities
// CNPJ validation, ICMS calculation, NCM/CFOP helpers

// Brazilian states with ICMS rates
export const BRAZILIAN_STATES: Record<string, { name: string; internalIcms: number }> = {
  AC: { name: "Acre", internalIcms: 17 },
  AL: { name: "Alagoas", internalIcms: 18 },
  AP: { name: "Amapá", internalIcms: 18 },
  AM: { name: "Amazonas", internalIcms: 18 },
  BA: { name: "Bahia", internalIcms: 18 },
  CE: { name: "Ceará", internalIcms: 18 },
  DF: { name: "Distrito Federal", internalIcms: 18 },
  ES: { name: "Espírito Santo", internalIcms: 17 },
  GO: { name: "Goiás", internalIcms: 17 },
  MA: { name: "Maranhão", internalIcms: 18 },
  MT: { name: "Mato Grosso", internalIcms: 17 },
  MS: { name: "Mato Grosso do Sul", internalIcms: 17 },
  MG: { name: "Minas Gerais", internalIcms: 18 },
  PA: { name: "Pará", internalIcms: 17 },
  PB: { name: "Paraíba", internalIcms: 18 },
  PR: { name: "Paraná", internalIcms: 18 },
  PE: { name: "Pernambuco", internalIcms: 18 },
  PI: { name: "Piauí", internalIcms: 18 },
  RJ: { name: "Rio de Janeiro", internalIcms: 20 },
  RN: { name: "Rio Grande do Norte", internalIcms: 18 },
  RS: { name: "Rio Grande do Sul", internalIcms: 18 },
  RO: { name: "Rondônia", internalIcms: 17.5 },
  RR: { name: "Roraima", internalIcms: 17 },
  SC: { name: "Santa Catarina", internalIcms: 17 },
  SP: { name: "São Paulo", internalIcms: 18 },
  SE: { name: "Sergipe", internalIcms: 18 },
  TO: { name: "Tocantins", internalIcms: 18 },
};

// Interstate ICMS rates (origin state to destination state)
// When origin is from South/Southeast (SP, RJ, MG, ES, PR, SC, RS) to North/Northeast/Center-West: 7%
// Other interstate operations: 12%
const SOUTH_SOUTHEAST_STATES = ["SP", "RJ", "MG", "ES", "PR", "SC", "RS"];
const NORTH_NORTHEAST_CENTERWEST = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "GO", "MA", "MT", "MS", "PA", "PB", "PE", "PI", "RN", "RO", "RR", "SE", "TO"];

export function getInterstateIcmsRate(originState: string, destinationState: string): number {
  if (originState === destinationState) {
    return BRAZILIAN_STATES[originState]?.internalIcms || 18;
  }

  const isOriginSouthSoutheast = SOUTH_SOUTHEAST_STATES.includes(originState);
  const isDestNorthNortheastCW = NORTH_NORTHEAST_CENTERWEST.includes(destinationState);

  if (isOriginSouthSoutheast && isDestNorthNortheastCW) {
    return 7;
  }

  return 12;
}

export function validateCNPJ(cnpj: string): { valid: boolean; formatted: string; error?: string } {
  const cleanCnpj = cnpj.replace(/[^\d]/g, "");

  if (cleanCnpj.length !== 14) {
    return { valid: false, formatted: cnpj, error: "CNPJ deve ter 14 dígitos" };
  }

  if (/^(\d)\1+$/.test(cleanCnpj)) {
    return { valid: false, formatted: cnpj, error: "CNPJ inválido" };
  }

  const calculateDigit = (base: string, weights: number[]): number => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += parseInt(base[i]) * weights[i];
    }
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const digit1 = calculateDigit(cleanCnpj.substring(0, 12), weights1);
  const digit2 = calculateDigit(cleanCnpj.substring(0, 12) + digit1, weights2);

  const valid = cleanCnpj[12] === String(digit1) && cleanCnpj[13] === String(digit2);

  const formatted = cleanCnpj.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );

  return {
    valid,
    formatted,
    error: valid ? undefined : "CNPJ inválido - dígitos verificadores incorretos",
  };
}

export function formatCNPJ(cnpj: string): string {
  const clean = cnpj.replace(/[^\d]/g, "");
  if (clean.length !== 14) return cnpj;
  return clean.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

// Common CFOP codes for procurement
export const CFOP_CODES = {
  // Same state purchases
  "1102": "Compra para comercialização (mesmo estado)",
  "1403": "Compra para comercialização em operação com mercadoria sujeita ao regime de substituição tributária",
  "1551": "Compra de bem para o ativo imobilizado",
  "1556": "Compra de material para uso ou consumo",
  // Interstate purchases
  "2102": "Compra para comercialização (outro estado)",
  "2403": "Compra para comercialização em operação com mercadoria sujeita ao regime de substituição tributária (outro estado)",
  "2551": "Compra de bem para o ativo imobilizado (outro estado)",
  "2556": "Compra de material para uso ou consumo (outro estado)",
  // Same state sales
  "5102": "Venda de mercadoria (mesmo estado)",
  "5403": "Venda de mercadoria adquirida ou recebida de terceiros em operação com mercadoria sujeita ao regime de substituição tributária",
  // Interstate sales
  "6102": "Venda de mercadoria (outro estado)",
  "6403": "Venda de mercadoria adquirida ou recebida de terceiros em operação com mercadoria sujeita ao regime de substituição tributária (outro estado)",
};

export function getCfopForPurchase(sameState: boolean, type: "comercializacao" | "ativo_imobilizado" | "uso_consumo" | "st"): string {
  if (sameState) {
    switch (type) {
      case "comercializacao": return "1102";
      case "ativo_imobilizado": return "1551";
      case "uso_consumo": return "1556";
      case "st": return "1403";
    }
  } else {
    switch (type) {
      case "comercializacao": return "2102";
      case "ativo_imobilizado": return "2551";
      case "uso_consumo": return "2556";
      case "st": return "2403";
    }
  }
}

export function getCfopForSale(sameState: boolean, hasSubstitution: boolean): string {
  if (sameState) {
    return hasSubstitution ? "5403" : "5102";
  } else {
    return hasSubstitution ? "6403" : "6102";
  }
}

// Standard PIS and COFINS rates
export const PIS_RATE_CUMULATIVE = 0.65;
export const PIS_RATE_NON_CUMULATIVE = 1.65;
export const COFINS_RATE_CUMULATIVE = 3.0;
export const COFINS_RATE_NON_CUMULATIVE = 7.6;

// Calculate all taxes for a proposal item
export interface TaxCalculationInput {
  unitPrice: number;
  quantity: number;
  originState: string;
  destinationState: string;
  ipiRate?: number;
  fiscalRegime?: "simples_nacional" | "lucro_presumido" | "lucro_real";
}

export interface TaxCalculationResult {
  baseAmount: number;
  icmsRate: number;
  icmsAmount: number;
  ipiRate: number;
  ipiAmount: number;
  pisRate: number;
  pisAmount: number;
  cofinsRate: number;
  cofinsAmount: number;
  totalWithTaxes: number;
  cfopSuggestion: string;
}

export function calculateTaxes(input: TaxCalculationInput): TaxCalculationResult {
  const baseAmount = input.unitPrice * input.quantity;
  const sameState = input.originState === input.destinationState;

  // ICMS
  const icmsRate = getInterstateIcmsRate(input.originState, input.destinationState);
  const icmsAmount = baseAmount * (icmsRate / 100);

  // IPI (typically applied after ICMS base)
  const ipiRate = input.ipiRate || 0;
  const ipiAmount = baseAmount * (ipiRate / 100);

  // PIS/COFINS based on fiscal regime
  let pisRate: number;
  let cofinsRate: number;

  if (input.fiscalRegime === "lucro_real") {
    pisRate = PIS_RATE_NON_CUMULATIVE;
    cofinsRate = COFINS_RATE_NON_CUMULATIVE;
  } else {
    pisRate = PIS_RATE_CUMULATIVE;
    cofinsRate = COFINS_RATE_CUMULATIVE;
  }

  const pisAmount = baseAmount * (pisRate / 100);
  const cofinsAmount = baseAmount * (cofinsRate / 100);

  // Total with taxes (IPI is added to the base, ICMS/PIS/COFINS are already included)
  const totalWithTaxes = baseAmount + ipiAmount;

  // Suggest CFOP
  const cfopSuggestion = getCfopForPurchase(sameState, "comercializacao");

  return {
    baseAmount,
    icmsRate,
    icmsAmount,
    ipiRate,
    ipiAmount,
    pisRate,
    pisAmount,
    cofinsRate,
    cofinsAmount,
    totalWithTaxes,
    cfopSuggestion,
  };
}

// Common NCM codes for office/IT procurement
export const COMMON_NCM_CODES: Record<string, string> = {
  "8471.30.19": "Máquinas automáticas para processamento de dados - notebooks",
  "8471.50.10": "Unidades de processamento de dados",
  "8471.60.52": "Teclados",
  "8471.60.53": "Mouse/dispositivos apontadores",
  "8471.70.12": "Monitores com tela LCD",
  "8443.32.22": "Impressoras multifuncionais",
  "9403.30.00": "Móveis de madeira para escritórios",
  "9403.20.00": "Móveis de metal",
  "9401.30.10": "Cadeiras giratórias",
  "4820.10.00": "Blocos e cadernos",
  "4802.55.90": "Papel para escritório",
  "3926.10.00": "Artigos de escritório de plástico",
};
