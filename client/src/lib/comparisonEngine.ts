// RF-31: Automatic Proposal Analysis Engine
// Utility for analyzing and ranking proposals automatically

// ============ TYPES ============

export interface ProposalAnalysis {
  proposalId: string;
  companyName: string;
  totalAmount: number;
  priceRank: number;           // 1 = best price
  priceScore: number;          // 0-100 normalized score
  averageLeadTime: number;     // average lead time in days
  leadTimeRank: number;
  leadTimeScore: number;
  itemCoverage: number;        // % of items quoted
  coverageScore: number;
  overallRank: number;
  overallScore: number;        // weighted composite
  savings: number;             // vs highest price
  savingsPercent: number;
}

export interface ItemAnalysis {
  requestItemId: number;
  itemName: string;
  lowestPrice: number;
  highestPrice: number;
  averagePrice: number;
  priceVariance: number;       // % difference between min and max
  bestProposalId: string;
  proposalPrices: Array<{
    proposalId: string;
    companyName: string;
    unitPrice: number;
    isLowest: boolean;
    vsLowest: number;          // % above lowest
  }>;
}

export interface ComparisonResult {
  requestId: string;
  totalProposals: number;
  totalItems: number;
  proposalAnalysis: ProposalAnalysis[];
  itemAnalysis: ItemAnalysis[];
  summary: {
    lowestTotalProposalId: string;
    highestTotalProposalId: string;
    potentialSavings: number;
    averagePriceVariance: number;
  };
}

// Input types matching the data structures from the API
export interface ProposalInput {
  id: string;
  companyId: string;
  totalAmount: string | number;
  status?: string;
}

export interface ProposalItemInput {
  id: number;
  proposalId: string;
  requestItemId: number;
  unitPrice: string | number;
  quantity: number;
  leadTime: string | null;
  totalPrice: string | number;
}

export interface RequestItemInput {
  id: number;
  name: string;
  quantity: number;
}

export interface CompanyInput {
  id: string;
  name: string;
}

// Default weights for overall scoring
const DEFAULT_WEIGHTS = {
  price: 0.50,      // 50% weight on price
  leadTime: 0.25,   // 25% weight on lead time
  coverage: 0.25,   // 25% weight on item coverage
};

// ============ HELPER FUNCTIONS ============

function parseNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const num = typeof value === "string" ? parseFloat(value) : value;
  return isNaN(num) ? 0 : num;
}

function parseLeadTimeDays(leadTime: string | null | undefined): number {
  if (!leadTime) return 0;
  
  const numMatch = leadTime.match(/(\d+)/);
  if (!numMatch) return 0;
  
  const num = parseInt(numMatch[1], 10);
  const lower = leadTime.toLowerCase();
  
  if (lower.includes("semana") || lower.includes("week")) {
    return num * 7;
  }
  if (lower.includes("mês") || lower.includes("mes") || lower.includes("month")) {
    return num * 30;
  }
  return num; // assume days
}

function normalizeScore(value: number, min: number, max: number, inverse: boolean = false): number {
  if (max === min) return 100;
  const normalized = ((value - min) / (max - min)) * 100;
  return inverse ? 100 - normalized : normalized;
}

// ============ MAIN ANALYSIS FUNCTIONS ============

export function rankByPrice(proposalAnalysis: ProposalAnalysis[]): ProposalAnalysis[] {
  const sorted = [...proposalAnalysis].sort((a, b) => a.totalAmount - b.totalAmount);
  return sorted.map((p, idx) => ({
    ...p,
    priceRank: idx + 1,
  }));
}

export function calculateSavings(proposals: ProposalInput[]): {
  lowestAmount: number;
  highestAmount: number;
  potentialSavings: number;
  savingsPercent: number;
} {
  if (proposals.length === 0) {
    return { lowestAmount: 0, highestAmount: 0, potentialSavings: 0, savingsPercent: 0 };
  }

  const amounts = proposals.map((p) => parseNumber(p.totalAmount)).filter((a) => a > 0);
  
  if (amounts.length === 0) {
    return { lowestAmount: 0, highestAmount: 0, potentialSavings: 0, savingsPercent: 0 };
  }

  const lowestAmount = Math.min(...amounts);
  const highestAmount = Math.max(...amounts);
  const potentialSavings = highestAmount - lowestAmount;
  const savingsPercent = highestAmount > 0 ? (potentialSavings / highestAmount) * 100 : 0;

  return { lowestAmount, highestAmount, potentialSavings, savingsPercent };
}

export function calculateItemAnalysis(
  requestItems: RequestItemInput[],
  proposals: ProposalInput[],
  proposalItems: Record<string, ProposalItemInput[]>,
  companies: Record<string, CompanyInput>
): ItemAnalysis[] {
  return requestItems.map((reqItem) => {
    const prices: Array<{
      proposalId: string;
      companyName: string;
      unitPrice: number;
    }> = [];

    proposals.forEach((proposal) => {
      const items = proposalItems[proposal.id] || [];
      const propItem = items.find((pi) => pi.requestItemId === reqItem.id);
      
      if (propItem) {
        const unitPrice = parseNumber(propItem.unitPrice);
        if (unitPrice > 0) {
          prices.push({
            proposalId: proposal.id,
            companyName: companies[proposal.companyId]?.name || "Fornecedor",
            unitPrice,
          });
        }
      }
    });

    if (prices.length === 0) {
      return {
        requestItemId: reqItem.id,
        itemName: reqItem.name,
        lowestPrice: 0,
        highestPrice: 0,
        averagePrice: 0,
        priceVariance: 0,
        bestProposalId: "",
        proposalPrices: [],
      };
    }

    const unitPrices = prices.map((p) => p.unitPrice);
    const lowestPrice = Math.min(...unitPrices);
    const highestPrice = Math.max(...unitPrices);
    const averagePrice = unitPrices.reduce((a, b) => a + b, 0) / unitPrices.length;
    const priceVariance = lowestPrice > 0 ? ((highestPrice - lowestPrice) / lowestPrice) * 100 : 0;

    const bestPrice = prices.find((p) => p.unitPrice === lowestPrice);
    const bestProposalId = bestPrice?.proposalId || "";

    const proposalPrices = prices.map((p) => ({
      proposalId: p.proposalId,
      companyName: p.companyName,
      unitPrice: p.unitPrice,
      isLowest: p.unitPrice === lowestPrice,
      vsLowest: lowestPrice > 0 ? ((p.unitPrice - lowestPrice) / lowestPrice) * 100 : 0,
    }));

    return {
      requestItemId: reqItem.id,
      itemName: reqItem.name,
      lowestPrice,
      highestPrice,
      averagePrice,
      priceVariance,
      bestProposalId,
      proposalPrices,
    };
  });
}

export function analyzeProposals(
  proposals: ProposalInput[],
  proposalItems: Record<string, ProposalItemInput[]>,
  requestItems: RequestItemInput[],
  companies: Record<string, CompanyInput>,
  weights: { price?: number; leadTime?: number; coverage?: number } = {}
): ComparisonResult {
  const requestId = proposals.length > 0 && "requestId" in proposals[0] 
    ? (proposals[0] as any).requestId 
    : "";

  if (proposals.length === 0 || requestItems.length === 0) {
    return {
      requestId,
      totalProposals: 0,
      totalItems: requestItems.length,
      proposalAnalysis: [],
      itemAnalysis: [],
      summary: {
        lowestTotalProposalId: "",
        highestTotalProposalId: "",
        potentialSavings: 0,
        averagePriceVariance: 0,
      },
    };
  }

  const w = {
    price: weights.price ?? DEFAULT_WEIGHTS.price,
    leadTime: weights.leadTime ?? DEFAULT_WEIGHTS.leadTime,
    coverage: weights.coverage ?? DEFAULT_WEIGHTS.coverage,
  };

  const { lowestAmount, highestAmount, potentialSavings, savingsPercent } = calculateSavings(proposals);

  let rawAnalysis: ProposalAnalysis[] = proposals.map((proposal) => {
    const items = proposalItems[proposal.id] || [];
    const totalAmount = parseNumber(proposal.totalAmount);
    const companyName = companies[proposal.companyId]?.name || "Fornecedor";

    // Calculate item coverage
    const quotedItemIds = new Set(items.map((i) => i.requestItemId));
    const coveredItems = requestItems.filter((ri) => quotedItemIds.has(ri.id)).length;
    const itemCoverage = requestItems.length > 0 ? (coveredItems / requestItems.length) * 100 : 0;

    // Calculate average lead time
    const leadTimes = items
      .map((i) => parseLeadTimeDays(i.leadTime))
      .filter((lt) => lt > 0);
    const averageLeadTime = leadTimes.length > 0
      ? leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length
      : 0;

    // Savings vs highest price
    const savings = highestAmount > 0 ? highestAmount - totalAmount : 0;
    const savingsPercentProposal = highestAmount > 0 ? (savings / highestAmount) * 100 : 0;

    return {
      proposalId: proposal.id,
      companyName,
      totalAmount,
      priceRank: 0, // calculated later
      priceScore: 0, // calculated later
      averageLeadTime,
      leadTimeRank: 0, // calculated later
      leadTimeScore: 0, // calculated later
      itemCoverage,
      coverageScore: itemCoverage, // coverage score is already 0-100
      overallRank: 0, // calculated later
      overallScore: 0, // calculated later
      savings,
      savingsPercent: savingsPercentProposal,
    };
  });

  // Filter out proposals with zero amounts for ranking purposes
  const validProposals = rawAnalysis.filter((p) => p.totalAmount > 0);

  if (validProposals.length === 0) {
    return {
      requestId,
      totalProposals: proposals.length,
      totalItems: requestItems.length,
      proposalAnalysis: rawAnalysis,
      itemAnalysis: calculateItemAnalysis(requestItems, proposals, proposalItems, companies),
      summary: {
        lowestTotalProposalId: "",
        highestTotalProposalId: "",
        potentialSavings: 0,
        averagePriceVariance: 0,
      },
    };
  }

  // Calculate price ranks and scores
  const amounts = validProposals.map((p) => p.totalAmount);
  const minAmount = Math.min(...amounts);
  const maxAmount = Math.max(...amounts);

  // Calculate lead time ranks and scores
  const leadTimes = validProposals.map((p) => p.averageLeadTime).filter((lt) => lt > 0);
  const minLeadTime = leadTimes.length > 0 ? Math.min(...leadTimes) : 0;
  const maxLeadTime = leadTimes.length > 0 ? Math.max(...leadTimes) : 0;

  rawAnalysis = rawAnalysis.map((p) => {
    // Price score (lower is better, so inverse normalization)
    const priceScore = p.totalAmount > 0 
      ? normalizeScore(p.totalAmount, minAmount, maxAmount, true)
      : 0;

    // Lead time score (lower is better, so inverse normalization)
    const leadTimeScore = p.averageLeadTime > 0 && maxLeadTime > 0
      ? normalizeScore(p.averageLeadTime, minLeadTime, maxLeadTime, true)
      : (p.averageLeadTime === 0 && minLeadTime === 0 ? 100 : 50); // neutral if no lead time

    // Coverage score is already 0-100

    // Overall weighted score
    const overallScore = 
      (priceScore * w.price) + 
      (leadTimeScore * w.leadTime) + 
      (p.coverageScore * w.coverage);

    return {
      ...p,
      priceScore,
      leadTimeScore,
      overallScore,
    };
  });

  // Rank by price
  const sortedByPrice = [...rawAnalysis]
    .filter((p) => p.totalAmount > 0)
    .sort((a, b) => a.totalAmount - b.totalAmount);
  sortedByPrice.forEach((p, idx) => {
    const match = rawAnalysis.find((a) => a.proposalId === p.proposalId);
    if (match) match.priceRank = idx + 1;
  });

  // Rank by lead time
  const sortedByLeadTime = [...rawAnalysis]
    .filter((p) => p.averageLeadTime > 0)
    .sort((a, b) => a.averageLeadTime - b.averageLeadTime);
  sortedByLeadTime.forEach((p, idx) => {
    const match = rawAnalysis.find((a) => a.proposalId === p.proposalId);
    if (match) match.leadTimeRank = idx + 1;
  });

  // Rank by overall score
  const sortedByOverall = [...rawAnalysis]
    .filter((p) => p.totalAmount > 0)
    .sort((a, b) => b.overallScore - a.overallScore);
  sortedByOverall.forEach((p, idx) => {
    const match = rawAnalysis.find((a) => a.proposalId === p.proposalId);
    if (match) match.overallRank = idx + 1;
  });

  // Calculate item analysis
  const itemAnalysis = calculateItemAnalysis(requestItems, proposals, proposalItems, companies);

  // Calculate average price variance
  const variances = itemAnalysis.filter((i) => i.priceVariance > 0).map((i) => i.priceVariance);
  const averagePriceVariance = variances.length > 0
    ? variances.reduce((a, b) => a + b, 0) / variances.length
    : 0;

  // Find lowest and highest total proposals
  const lowestTotalProposal = sortedByPrice[0];
  const highestTotalProposal = sortedByPrice[sortedByPrice.length - 1];

  return {
    requestId,
    totalProposals: proposals.length,
    totalItems: requestItems.length,
    proposalAnalysis: rawAnalysis,
    itemAnalysis,
    summary: {
      lowestTotalProposalId: lowestTotalProposal?.proposalId || "",
      highestTotalProposalId: highestTotalProposal?.proposalId || "",
      potentialSavings,
      averagePriceVariance,
    },
  };
}

// ============ BENCHMARK DATA (RF-34) ============

export interface BenchmarkData {
  avgHistoricalPrice: number | null;
  minHistoricalPrice: number | null;
  maxHistoricalPrice: number | null;
  sampleCount: number;
  hasData: boolean;
}

export interface ItemBenchmarkComparison {
  requestItemId: number;
  itemName: string;
  currentLowestPrice: number;
  benchmark: BenchmarkData;
  vsHistoricalAvg: number | null;  // % difference vs historical avg (negative = below avg, positive = above)
  trend: "below" | "above" | "neutral" | "no_data";
}

export function calculateBenchmarkComparison(
  currentPrice: number,
  benchmark: BenchmarkData
): { vsHistoricalAvg: number | null; trend: "below" | "above" | "neutral" | "no_data" } {
  if (!benchmark.hasData || benchmark.avgHistoricalPrice === null || benchmark.avgHistoricalPrice === 0) {
    return { vsHistoricalAvg: null, trend: "no_data" };
  }
  
  const diff = currentPrice - benchmark.avgHistoricalPrice;
  const percentDiff = (diff / benchmark.avgHistoricalPrice) * 100;
  
  let trend: "below" | "above" | "neutral" = "neutral";
  if (percentDiff < -5) {
    trend = "below";  // More than 5% below historical avg = good
  } else if (percentDiff > 5) {
    trend = "above";  // More than 5% above historical avg = concerning
  }
  
  return { vsHistoricalAvg: percentDiff, trend };
}
