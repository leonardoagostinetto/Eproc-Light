import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface RFPGenerationInput {
  title: string;
  category?: string;
  items: Array<{
    name: string;
    quantity: number;
    unit: string;
    description?: string;
  }>;
  deliveryLocation?: string;
  deadline?: string;
  additionalContext?: string;
}

export interface RFPGenerationResult {
  description: string;
  specifications: string;
  evaluationCriteria: string[];
  suggestedDeadline?: string;
}

export async function generateRFPDescription(
  input: RFPGenerationInput
): Promise<RFPGenerationResult> {
  const itemsList = input.items
    .map((item) => `- ${item.name}: ${item.quantity} ${item.unit}${item.description ? ` (${item.description})` : ""}`)
    .join("\n");

  const prompt = `Você é um especialista em compras corporativas no Brasil. Gere uma descrição profissional para uma RFP (Request for Proposal) com as seguintes informações:

**Título:** ${input.title}
${input.category ? `**Categoria:** ${input.category}` : ""}
${input.deliveryLocation ? `**Local de Entrega:** ${input.deliveryLocation}` : ""}
${input.deadline ? `**Prazo Desejado:** ${input.deadline}` : ""}

**Itens Solicitados:**
${itemsList}

${input.additionalContext ? `**Contexto Adicional:** ${input.additionalContext}` : ""}

Por favor, responda em formato JSON com a seguinte estrutura:
{
  "description": "Descrição detalhada da RFP (2-3 parágrafos profissionais)",
  "specifications": "Especificações técnicas e requisitos (lista em formato texto)",
  "evaluationCriteria": ["Critério 1", "Critério 2", "Critério 3", "..."],
  "suggestedDeadline": "Prazo sugerido em dias úteis (ex: '15 dias úteis')"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Você é um assistente especializado em processos de compras e licitações corporativas no Brasil. Responda sempre em português brasileiro e em formato JSON válido.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content || "{}";
  
  try {
    const parsed = JSON.parse(content) as RFPGenerationResult;
    return {
      description: parsed.description || "",
      specifications: parsed.specifications || "",
      evaluationCriteria: parsed.evaluationCriteria || [],
      suggestedDeadline: parsed.suggestedDeadline,
    };
  } catch {
    return {
      description: content,
      specifications: "",
      evaluationCriteria: [],
    };
  }
}

export async function suggestItemSpecifications(
  itemName: string,
  category?: string
): Promise<{ specifications: string[]; ncmSuggestion?: string }> {
  const prompt = `Para o item "${itemName}"${category ? ` na categoria "${category}"` : ""}, sugira:
1. 5-7 especificações técnicas importantes para solicitar aos fornecedores
2. O código NCM mais provável para este produto

Responda em JSON:
{
  "specifications": ["Especificação 1", "Especificação 2", ...],
  "ncmSuggestion": "XXXX.XX.XX"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Você é um especialista em especificações técnicas de produtos e classificação fiscal brasileira (NCM). Responda em JSON válido.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.5,
    max_tokens: 500,
  });

  const content = response.choices[0]?.message?.content || "{}";
  
  try {
    return JSON.parse(content);
  } catch {
    return { specifications: [] };
  }
}

export async function analyzeProposal(
  proposalData: {
    supplierName: string;
    totalAmount: number;
    items: Array<{ name: string; unitPrice: number; quantity: number }>;
    paymentTerms?: string;
    leadTime?: string;
  },
  requestContext: {
    title: string;
    budget?: number;
    desiredDeliveryDate?: string;
  }
): Promise<{
  strengths: string[];
  weaknesses: string[];
  riskAssessment: string;
  recommendation: "recommend" | "neutral" | "not_recommend";
  summary: string;
}> {
  const prompt = `Analise a seguinte proposta de fornecedor:

**Fornecedor:** ${proposalData.supplierName}
**Valor Total:** R$ ${proposalData.totalAmount.toLocaleString("pt-BR")}
${requestContext.budget ? `**Orçamento Disponível:** R$ ${requestContext.budget.toLocaleString("pt-BR")}` : ""}

**Itens:**
${proposalData.items.map((i) => `- ${i.name}: ${i.quantity}x @ R$ ${i.unitPrice.toLocaleString("pt-BR")}`).join("\n")}

${proposalData.paymentTerms ? `**Condições de Pagamento:** ${proposalData.paymentTerms}` : ""}
${proposalData.leadTime ? `**Prazo de Entrega:** ${proposalData.leadTime}` : ""}

**Contexto da Requisição:**
- Título: ${requestContext.title}
${requestContext.desiredDeliveryDate ? `- Data Desejada: ${requestContext.desiredDeliveryDate}` : ""}

Analise e responda em JSON:
{
  "strengths": ["Ponto forte 1", "..."],
  "weaknesses": ["Ponto fraco 1", "..."],
  "riskAssessment": "Avaliação de riscos em 1-2 frases",
  "recommendation": "recommend" | "neutral" | "not_recommend",
  "summary": "Resumo executivo em 2-3 frases"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Você é um analista de compras experiente. Avalie propostas de forma objetiva e profissional. Responda em JSON válido.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 800,
  });

  const content = response.choices[0]?.message?.content || "{}";
  
  try {
    return JSON.parse(content);
  } catch {
    return {
      strengths: [],
      weaknesses: [],
      riskAssessment: "Não foi possível analisar",
      recommendation: "neutral",
      summary: content,
    };
  }
}
