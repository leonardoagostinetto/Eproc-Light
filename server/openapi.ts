export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ahlex E-proc API",
    version: "1.0.0",
    description:
      "API REST do Ahlex E-proc - Plataforma B2B de E-Procurement. Endpoints para gerenciamento de requisições, propostas, fornecedores, avaliações, relatórios e mais.\n\nA autenticação utiliza sessões baseadas em cookies (OIDC). Todos os endpoints protegidos requerem autenticação prévia via login corporativo ou demo.\n\n## Idempotência (RF-51)\nEndpoints de criação (POST /api/requests, POST /api/proposals, POST /api/companies) suportam o header `X-Idempotency-Key`. Envie uma chave única (UUID recomendado) para garantir que requisições duplicadas não criem recursos duplicados. Chaves expiram após 24 horas. Se a chave já foi processada, a resposta original será retornada com o header `X-Idempotency-Replayed: true`.",
    contact: {
      name: "Ahlex E-proc",
    },
  },
  servers: [{ url: "/", description: "Current server" }],
  tags: [
    { name: "Auth", description: "Autenticação: login, registro e recuperação de senha" },
    { name: "Requests", description: "Requisições de compra (RFP/RFQ/RFI)" },
    { name: "Request Items", description: "Itens de requisições de compra" },
    { name: "Proposals", description: "Propostas de fornecedores" },
    { name: "Proposal Items", description: "Itens de propostas" },
    { name: "Evaluations", description: "Avaliações e templates de avaliação de propostas" },
    { name: "Companies", description: "Empresas fornecedoras e compradoras" },
    { name: "Users", description: "Gestão de usuários" },
    { name: "Organizations", description: "Organizações (multi-tenant)" },
    { name: "Notifications", description: "Notificações do sistema" },
    { name: "Reports", description: "Relatórios e exportação (CSV/JSON)" },
    { name: "Audit", description: "Logs de auditoria" },
    { name: "AI", description: "Geração de RFP e análise com IA" },
    { name: "Approval Workflows", description: "Fluxos de aprovação" },
    { name: "Auctions", description: "Pregões reversos" },
  ],
  components: {
    securitySchemes: {
      sessionAuth: {
        type: "apiKey",
        in: "cookie",
        name: "connect.sid",
        description:
          "Autenticação baseada em sessão (OIDC). Faça login via POST /api/auth/login ou via fluxo OIDC para obter um cookie de sessão válido. Todas as requisições autenticadas devem incluir o cookie de sessão.",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: { type: "string", example: "E-mail ou senha inválidos" },
          details: { type: "object", nullable: true },
        },
        required: ["error"],
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          username: { type: "string" },
          email: { type: "string", format: "email" },
          name: { type: "string" },
          role: { type: "string", enum: ["admin", "gestor", "comprador", "aprovador", "requisitante", "representante_comercial", "gerente_fornecedor"] },
          department: { type: "string", nullable: true },
          status: { type: "string", enum: ["active", "inactive", "suspended"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Organization: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Empresa Demo Ahlex" },
          cnpj: { type: "string", example: "00.000.000/0001-00" },
          sessionTimeoutMinutes: { type: "integer", example: 30 },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Request: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          createdById: { type: "string", format: "uuid" },
          code: { type: "string", example: "RFP-2026-001" },
          title: { type: "string", example: "Compra de materiais de escritório" },
          description: { type: "string", example: "Aquisição de materiais para o departamento administrativo" },
          type: { type: "string", enum: ["rfp", "rfq", "rfi", "quotation"] },
          estimatedValue: { type: "string", example: "15000.00" },
          currency: { type: "string", example: "BRL" },
          deadline: { type: "string", format: "date-time", nullable: true },
          visibility: { type: "string", enum: ["public", "private", "invite_only"] },
          status: { type: "string", enum: ["draft", "published", "closed", "cancelled"] },
          createdAt: { type: "string", format: "date-time" },
          publishedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      RequestItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          requestId: { type: "string", format: "uuid" },
          name: { type: "string", example: "Resma de papel A4" },
          description: { type: "string", example: "Papel sulfite A4 75g/m², pacote com 500 folhas" },
          category: { type: "string", nullable: true },
          ncmCode: { type: "string", example: "4802.56.10" },
          quantity: { type: "integer", example: 100 },
          unit: { type: "string", example: "Unidade" },
          targetPrice: { type: "string", example: "25.00", nullable: true },
          specifications: { type: "object", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Proposal: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          requestId: { type: "string", format: "uuid" },
          companyId: { type: "string", format: "uuid" },
          code: { type: "string", example: "PROP-2026-001" },
          currency: { type: "string", example: "BRL" },
          paymentTerms: { type: "string", example: "30/60/90 dias" },
          validUntil: { type: "string", format: "date-time", nullable: true },
          freightType: { type: "string", enum: ["cif", "fob"] },
          freightCost: { type: "string", example: "250.00" },
          remarks: { type: "string", nullable: true },
          totalAmount: { type: "string", example: "12500.00" },
          status: { type: "string", enum: ["submitted", "under_review", "accepted", "rejected"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ProposalItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          proposalId: { type: "string", format: "uuid" },
          requestItemId: { type: "integer" },
          unitPrice: { type: "string", example: "22.50" },
          quantity: { type: "integer", example: 100 },
          brandModel: { type: "string", example: "Chamex Multi A4", nullable: true },
          leadTime: { type: "string", example: "5 dias úteis", nullable: true },
          notes: { type: "string", nullable: true },
          totalPrice: { type: "string", example: "2250.00" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Company: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          name: { type: "string", example: "Fornecedor ABC Ltda" },
          type: { type: "string", enum: ["supplier", "buyer", "both"] },
          category: { type: "string", nullable: true, example: "Tecnologia" },
          cnpj: { type: "string", example: "12.345.678/0001-90" },
          stateCode: { type: "string", example: "SP" },
          fiscalRegime: { type: "string", enum: ["simples_nacional", "lucro_presumido", "lucro_real"] },
          location: { type: "string", example: "São Paulo, SP" },
          email: { type: "string", format: "email" },
          phone: { type: "string", example: "+55 11 3000-0000" },
          rating: { type: "string", example: "4.50" },
          verified: { type: "boolean" },
          status: { type: "string", enum: ["active", "pending", "blocked"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid", nullable: true },
          type: { type: "string", example: "proposal_received" },
          title: { type: "string", example: "Nova proposta recebida" },
          message: { type: "string", example: "Fornecedor ABC enviou uma proposta para RFP-2026-001" },
          link: { type: "string", nullable: true },
          read: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ProposalEvaluation: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          proposalId: { type: "string", format: "uuid" },
          evaluatedById: { type: "string", format: "uuid" },
          priceScore: { type: "integer", minimum: 1, maximum: 10 },
          qualityScore: { type: "integer", minimum: 1, maximum: 10 },
          deliveryScore: { type: "integer", minimum: 1, maximum: 10 },
          technicalScore: { type: "integer", minimum: 1, maximum: 10 },
          overallScore: { type: "string", example: "8.25" },
          recommendation: { type: "string", enum: ["recommend", "not_recommend", "neutral"] },
          notes: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      AuditLog: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          action: { type: "string", example: "create" },
          entityType: { type: "string", example: "request" },
          entityId: { type: "string" },
          details: { type: "object", nullable: true },
          ipAddress: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ApprovalWorkflow: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          name: { type: "string", example: "Aprovação de compras acima de R$10.000" },
          entityType: { type: "string", example: "request" },
          isActive: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ReverseAuction: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          requestId: { type: "string", format: "uuid" },
          title: { type: "string", example: "Pregão - Materiais de escritório" },
          status: { type: "string", enum: ["draft", "scheduled", "active", "finished", "cancelled"] },
          startTime: { type: "string", format: "date-time" },
          endTime: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  security: [{ sessionAuth: [] }],
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login corporativo",
        description: "Autenticação com e-mail e senha. Cria uma sessão no servidor.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "comprador@ahlex.com" },
                  password: { type: "string", example: "senha123" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login bem-sucedido",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    redirectTo: { type: "string", example: "/dashboard" },
                  },
                },
              },
            },
          },
          "401": { description: "Credenciais inválidas", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/auth/register/buyer": {
      post: {
        tags: ["Auth"],
        summary: "Registro de comprador",
        description: "Cria conta de comprador com organização associada.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password", "organizationName"],
                properties: {
                  name: { type: "string", example: "João Silva" },
                  email: { type: "string", format: "email", example: "joao@empresa.com.br" },
                  password: { type: "string", minLength: 6, example: "senha123" },
                  organizationName: { type: "string", example: "Empresa ABC Ltda" },
                  cnpj: { type: "string", example: "12.345.678/0001-90" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Conta criada com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Conta criada com sucesso! Faça login para continuar." },
                  },
                },
              },
            },
          },
          "409": { description: "E-mail já cadastrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/auth/register/supplier": {
      post: {
        tags: ["Auth"],
        summary: "Registro de fornecedor",
        description: "Cria conta de fornecedor com empresa associada.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password", "companyName"],
                properties: {
                  name: { type: "string", example: "Maria Fornecedora" },
                  email: { type: "string", format: "email", example: "maria@fornecedor.com.br" },
                  password: { type: "string", minLength: 6, example: "senha123" },
                  companyName: { type: "string", example: "Fornecedor XYZ Ltda" },
                  cnpj: { type: "string", example: "98.765.432/0001-10" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Conta de fornecedor criada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Conta de fornecedor criada com sucesso! Faça login para continuar." },
                  },
                },
              },
            },
          },
          "409": { description: "E-mail já cadastrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/auth/password/forgot": {
      post: {
        tags: ["Auth"],
        summary: "Solicitar redefinição de senha",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: { type: "string", format: "email", example: "usuario@empresa.com.br" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Solicitação processada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string", example: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha." },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/auth/password/reset": {
      post: {
        tags: ["Auth"],
        summary: "Redefinir senha",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token", "newPassword"],
                properties: {
                  token: { type: "string" },
                  newPassword: { type: "string", minLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Senha redefinida com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string", example: "Senha redefinida com sucesso! Faça login com sua nova senha." },
                  },
                },
              },
            },
          },
          "400": { description: "Token inválido ou expirado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/me": {
      get: {
        tags: ["Auth"],
        summary: "Usuário atual",
        description: "Retorna dados do usuário autenticado.",
        responses: {
          "200": {
            description: "Dados do usuário",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    id: { type: "string", format: "uuid" },
                    email: { type: "string", format: "email" },
                    name: { type: "string" },
                    role: { type: "string" },
                    department: { type: "string", nullable: true },
                    organizationId: { type: "string", format: "uuid" },
                    organization: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": { description: "Não autenticado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/requests": {
      get: {
        tags: ["Requests"],
        summary: "Listar requisições",
        description: "Retorna lista de requisições de compra da organização.",
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["draft", "published", "closed", "cancelled"] }, description: "Filtrar por status" },
          { name: "type", in: "query", schema: { type: "string", enum: ["rfp", "rfq", "rfi", "quotation"] }, description: "Filtrar por tipo" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Página" },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 }, description: "Itens por página" },
        ],
        responses: {
          "200": {
            description: "Lista de requisições",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Request" } } } },
          },
        },
      },
      post: {
        tags: ["Requests"],
        summary: "Criar requisição",
        description: "Cria uma nova requisição de compra (RFP/RFQ/RFI).",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "type"],
                properties: {
                  title: { type: "string", example: "Compra de materiais de escritório" },
                  description: { type: "string", example: "Aquisição de materiais para o departamento administrativo" },
                  type: { type: "string", enum: ["rfp", "rfq", "rfi", "quotation"], example: "rfp" },
                  priority: { type: "string", enum: ["low", "medium", "high", "critical"], example: "medium" },
                  categoryId: { type: "string", nullable: true },
                  deadline: { type: "string", format: "date-time", nullable: true },
                  currency: { type: "string", default: "BRL", example: "BRL" },
                  estimatedValue: { type: "string", example: "15000.00", nullable: true },
                  deliveryAddress: { type: "string", example: "Rua das Flores, 123 - São Paulo, SP", nullable: true },
                  paymentTerms: { type: "string", example: "30/60/90 dias", nullable: true },
                  notes: { type: "string", nullable: true },
                  visibility: { type: "string", enum: ["public", "private"], default: "private" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", example: "Resma de papel A4" },
                        description: { type: "string" },
                        quantity: { type: "integer", example: 100 },
                        unit: { type: "string", example: "Unidade" },
                        targetPrice: { type: "string", example: "25.00" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Requisição criada",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Request" } } },
          },
          "400": { description: "Dados inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/requests/{id}": {
      get: {
        tags: ["Requests"],
        summary: "Obter requisição por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados da requisição", content: { "application/json": { schema: { $ref: "#/components/schemas/Request" } } } },
          "404": { description: "Não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
      patch: {
        tags: ["Requests"],
        summary: "Atualizar requisição",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  type: { type: "string", enum: ["rfp", "rfq", "rfi", "quotation"] },
                  deadline: { type: "string", format: "date-time" },
                  visibility: { type: "string", enum: ["public", "private"] },
                  status: { type: "string", enum: ["draft", "published", "closed", "cancelled"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Requisição atualizada", content: { "application/json": { schema: { $ref: "#/components/schemas/Request" } } } },
          "404": { description: "Não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/requests/{id}/publish": {
      post: {
        tags: ["Requests"],
        summary: "Publicar requisição",
        description: "Altera o status da requisição para 'published' e notifica fornecedores.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Requisição publicada", content: { "application/json": { schema: { $ref: "#/components/schemas/Request" } } } },
          "404": { description: "Não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/request-items": {
      get: {
        tags: ["Request Items"],
        summary: "Listar itens de requisição",
        parameters: [
          { name: "requestId", in: "query", required: true, schema: { type: "string", format: "uuid" }, description: "ID da requisição" },
        ],
        responses: {
          "200": { description: "Lista de itens", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/RequestItem" } } } } },
        },
      },
      post: {
        tags: ["Request Items"],
        summary: "Criar item de requisição",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["requestId", "name", "quantity", "unit"],
                properties: {
                  requestId: { type: "string", format: "uuid" },
                  name: { type: "string", example: "Resma de papel A4" },
                  description: { type: "string", example: "Papel sulfite A4 75g/m²" },
                  quantity: { type: "integer", example: 100 },
                  unit: { type: "string", example: "Unidade" },
                  targetPrice: { type: "string", example: "25.00" },
                  ncmCode: { type: "string", example: "4802.56.10" },
                  specifications: { type: "object" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Item criado", content: { "application/json": { schema: { $ref: "#/components/schemas/RequestItem" } } } },
        },
      },
    },
    "/api/request-items/{id}": {
      patch: {
        tags: ["Request Items"],
        summary: "Atualizar item de requisição",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  quantity: { type: "integer" },
                  unit: { type: "string" },
                  targetPrice: { type: "string" },
                  ncmCode: { type: "string" },
                  specifications: { type: "object" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Item atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/RequestItem" } } } },
        },
      },
      delete: {
        tags: ["Request Items"],
        summary: "Excluir item de requisição",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Item excluído" },
          "404": { description: "Item não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/proposals": {
      get: {
        tags: ["Proposals"],
        summary: "Listar propostas",
        description: "Retorna propostas da organização. Fornecedores veem apenas suas próprias propostas.",
        parameters: [
          { name: "requestId", in: "query", schema: { type: "string", format: "uuid" }, description: "Filtrar por requisição" },
          { name: "status", in: "query", schema: { type: "string", enum: ["submitted", "under_review", "accepted", "rejected"] } },
        ],
        responses: {
          "200": { description: "Lista de propostas", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Proposal" } } } } },
        },
      },
      post: {
        tags: ["Proposals"],
        summary: "Criar proposta",
        description: "Fornecedor envia uma proposta para uma requisição.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["requestId", "companyId", "totalAmount"],
                properties: {
                  requestId: { type: "string", format: "uuid" },
                  companyId: { type: "string", format: "uuid" },
                  currency: { type: "string", default: "BRL" },
                  paymentTerms: { type: "string", example: "30/60/90 dias" },
                  validUntil: { type: "string", format: "date-time" },
                  freightType: { type: "string", enum: ["cif", "fob"], default: "cif" },
                  freightCost: { type: "string", example: "250.00" },
                  remarks: { type: "string", example: "Entrega em até 15 dias úteis" },
                  totalAmount: { type: "string", example: "12500.00" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Proposta criada", content: { "application/json": { schema: { $ref: "#/components/schemas/Proposal" } } } },
          "400": { description: "Dados inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/proposals/{id}": {
      get: {
        tags: ["Proposals"],
        summary: "Obter proposta por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados da proposta", content: { "application/json": { schema: { $ref: "#/components/schemas/Proposal" } } } },
          "404": { description: "Não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
      patch: {
        tags: ["Proposals"],
        summary: "Atualizar proposta",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  paymentTerms: { type: "string" },
                  validUntil: { type: "string", format: "date-time" },
                  freightType: { type: "string", enum: ["cif", "fob"] },
                  freightCost: { type: "string" },
                  remarks: { type: "string" },
                  totalAmount: { type: "string" },
                  status: { type: "string", enum: ["submitted", "under_review", "accepted", "rejected"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Proposta atualizada", content: { "application/json": { schema: { $ref: "#/components/schemas/Proposal" } } } },
        },
      },
    },
    "/api/proposal-items": {
      get: {
        tags: ["Proposal Items"],
        summary: "Listar itens de proposta",
        parameters: [
          { name: "proposalId", in: "query", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          "200": { description: "Lista de itens", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ProposalItem" } } } } },
        },
      },
      post: {
        tags: ["Proposal Items"],
        summary: "Criar item de proposta",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["proposalId", "requestItemId", "unitPrice", "quantity", "totalPrice"],
                properties: {
                  proposalId: { type: "string", format: "uuid" },
                  requestItemId: { type: "integer" },
                  unitPrice: { type: "string", example: "22.50" },
                  quantity: { type: "integer", example: 100 },
                  brandModel: { type: "string", example: "Chamex Multi A4" },
                  leadTime: { type: "string", example: "5 dias úteis" },
                  notes: { type: "string" },
                  totalPrice: { type: "string", example: "2250.00" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Item criado", content: { "application/json": { schema: { $ref: "#/components/schemas/ProposalItem" } } } },
        },
      },
    },
    "/api/companies": {
      get: {
        tags: ["Companies"],
        summary: "Listar empresas",
        parameters: [
          { name: "type", in: "query", schema: { type: "string", enum: ["supplier", "buyer", "both"] }, description: "Filtrar por tipo" },
          { name: "status", in: "query", schema: { type: "string", enum: ["active", "pending", "blocked"] } },
          { name: "search", in: "query", schema: { type: "string" }, description: "Busca por nome ou CNPJ" },
        ],
        responses: {
          "200": { description: "Lista de empresas", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Company" } } } } },
        },
      },
      post: {
        tags: ["Companies"],
        summary: "Criar empresa",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "type"],
                properties: {
                  name: { type: "string", example: "Fornecedor ABC Ltda" },
                  cnpj: { type: "string", example: "12.345.678/0001-90" },
                  type: { type: "string", enum: ["supplier", "buyer", "both"], example: "supplier" },
                  category: { type: "string", example: "Tecnologia" },
                  email: { type: "string", format: "email", example: "contato@fornecedorabc.com.br" },
                  phone: { type: "string", example: "+55 11 3000-0000" },
                  location: { type: "string", example: "São Paulo, SP" },
                  stateCode: { type: "string", example: "SP" },
                  fiscalRegime: { type: "string", enum: ["simples_nacional", "lucro_presumido", "lucro_real"] },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Empresa criada", content: { "application/json": { schema: { $ref: "#/components/schemas/Company" } } } },
          "400": { description: "Dados inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/companies/{id}": {
      get: {
        tags: ["Companies"],
        summary: "Obter empresa por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados da empresa", content: { "application/json": { schema: { $ref: "#/components/schemas/Company" } } } },
          "404": { description: "Não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/evaluations": {
      get: {
        tags: ["Evaluations"],
        summary: "Listar avaliações de propostas",
        parameters: [
          { name: "proposalId", in: "query", schema: { type: "string", format: "uuid" }, description: "Filtrar por proposta" },
        ],
        responses: {
          "200": { description: "Lista de avaliações", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ProposalEvaluation" } } } } },
        },
      },
      post: {
        tags: ["Evaluations"],
        summary: "Criar avaliação de proposta",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["proposalId", "priceScore", "qualityScore", "deliveryScore", "technicalScore"],
                properties: {
                  proposalId: { type: "string", format: "uuid" },
                  priceScore: { type: "integer", minimum: 1, maximum: 10, example: 8 },
                  qualityScore: { type: "integer", minimum: 1, maximum: 10, example: 9 },
                  deliveryScore: { type: "integer", minimum: 1, maximum: 10, example: 7 },
                  technicalScore: { type: "integer", minimum: 1, maximum: 10, example: 8 },
                  priceWeight: { type: "integer", example: 40 },
                  qualityWeight: { type: "integer", example: 30 },
                  deliveryWeight: { type: "integer", example: 15 },
                  technicalWeight: { type: "integer", example: 15 },
                  recommendation: { type: "string", enum: ["recommend", "not_recommend", "neutral"] },
                  notes: { type: "string", example: "Boa relação custo-benefício" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Avaliação criada", content: { "application/json": { schema: { $ref: "#/components/schemas/ProposalEvaluation" } } } },
        },
      },
    },
    "/api/evaluation-templates": {
      get: {
        tags: ["Evaluations"],
        summary: "Listar templates de avaliação",
        responses: {
          "200": {
            description: "Lista de templates",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", format: "uuid" },
                      name: { type: "string" },
                      description: { type: "string" },
                      category: { type: "string" },
                      status: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Evaluations"],
        summary: "Criar template de avaliação",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "Avaliação padrão de fornecedor" },
                  description: { type: "string" },
                  category: { type: "string", enum: ["technical", "financial", "compliance", "general"] },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Template criado" },
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Listar usuários da organização",
        responses: {
          "200": { description: "Lista de usuários", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/User" } } } } },
        },
      },
    },
    "/api/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Obter usuário por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados do usuário", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "404": { description: "Não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Atualizar usuário",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  role: { type: "string" },
                  department: { type: "string" },
                  status: { type: "string", enum: ["active", "inactive", "suspended"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Usuário atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
        },
      },
    },
    "/api/organizations": {
      get: {
        tags: ["Organizations"],
        summary: "Listar organizações",
        responses: {
          "200": { description: "Lista de organizações", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Organization" } } } } },
        },
      },
    },
    "/api/organizations/{id}": {
      get: {
        tags: ["Organizations"],
        summary: "Obter organização por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados da organização", content: { "application/json": { schema: { $ref: "#/components/schemas/Organization" } } } },
        },
      },
      patch: {
        tags: ["Organizations"],
        summary: "Atualizar organização",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  cnpj: { type: "string" },
                  sessionTimeoutMinutes: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Organização atualizada", content: { "application/json": { schema: { $ref: "#/components/schemas/Organization" } } } },
        },
      },
    },
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Listar notificações",
        parameters: [
          { name: "unreadOnly", in: "query", schema: { type: "boolean" }, description: "Apenas não lidas" },
        ],
        responses: {
          "200": { description: "Lista de notificações", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Notification" } } } } },
        },
      },
    },
    "/api/notifications/{id}/read": {
      patch: {
        tags: ["Notifications"],
        summary: "Marcar notificação como lida",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Notificação marcada como lida" },
        },
      },
    },
    "/api/notifications/read-all": {
      patch: {
        tags: ["Notifications"],
        summary: "Marcar todas notificações como lidas",
        responses: {
          "200": { description: "Todas notificações marcadas como lidas" },
        },
      },
    },
    "/api/reports/requests": {
      get: {
        tags: ["Reports"],
        summary: "Relatório de requisições",
        description: "Exporta relatório de requisições em CSV ou JSON.",
        parameters: [
          { name: "format", in: "query", schema: { type: "string", enum: ["csv", "json"], default: "json" }, description: "Formato de exportação" },
          { name: "status", in: "query", schema: { type: "string" }, description: "Filtrar por status" },
          { name: "startDate", in: "query", schema: { type: "string", format: "date" }, description: "Data inicial" },
          { name: "endDate", in: "query", schema: { type: "string", format: "date" }, description: "Data final" },
        ],
        responses: {
          "200": { description: "Relatório gerado (CSV ou JSON)" },
        },
      },
    },
    "/api/reports/proposals": {
      get: {
        tags: ["Reports"],
        summary: "Relatório de propostas",
        description: "Exporta relatório de propostas em CSV ou JSON.",
        parameters: [
          { name: "format", in: "query", schema: { type: "string", enum: ["csv", "json"], default: "json" }, description: "Formato de exportação" },
          { name: "requestId", in: "query", schema: { type: "string", format: "uuid" }, description: "Filtrar por requisição" },
          { name: "startDate", in: "query", schema: { type: "string", format: "date" } },
          { name: "endDate", in: "query", schema: { type: "string", format: "date" } },
        ],
        responses: {
          "200": { description: "Relatório gerado (CSV ou JSON)" },
        },
      },
    },
    "/api/audit": {
      get: {
        tags: ["Audit"],
        summary: "Listar logs de auditoria",
        parameters: [
          { name: "action", in: "query", schema: { type: "string" }, description: "Filtrar por ação (create, update, delete)" },
          { name: "entityType", in: "query", schema: { type: "string" }, description: "Filtrar por tipo de entidade (request, proposal, company)" },
          { name: "startDate", in: "query", schema: { type: "string", format: "date" }, description: "Data inicial" },
          { name: "endDate", in: "query", schema: { type: "string", format: "date" }, description: "Data final" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
        ],
        responses: {
          "200": { description: "Lista de logs de auditoria", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/AuditLog" } } } } },
        },
      },
    },
    "/api/audit/export": {
      get: {
        tags: ["Audit"],
        summary: "Exportar auditoria em CSV",
        parameters: [
          { name: "startDate", in: "query", schema: { type: "string", format: "date" } },
          { name: "endDate", in: "query", schema: { type: "string", format: "date" } },
          { name: "action", in: "query", schema: { type: "string" } },
          { name: "entityType", in: "query", schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Arquivo CSV de auditoria", content: { "text/csv": { schema: { type: "string" } } } },
        },
      },
    },
    "/api/ai/generate-rfp": {
      post: {
        tags: ["AI"],
        summary: "Gerar RFP com IA",
        description: "Utiliza IA para gerar automaticamente uma RFP baseada em um prompt.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["prompt"],
                properties: {
                  prompt: { type: "string", example: "Preciso comprar 500 notebooks para a empresa, com entrega em São Paulo" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "RFP gerada com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    type: { type: "string" },
                    items: { type: "array", items: { type: "object" } },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/approval-workflows": {
      get: {
        tags: ["Approval Workflows"],
        summary: "Listar fluxos de aprovação",
        responses: {
          "200": { description: "Lista de fluxos", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ApprovalWorkflow" } } } } },
        },
      },
      post: {
        tags: ["Approval Workflows"],
        summary: "Criar fluxo de aprovação",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "entityType"],
                properties: {
                  name: { type: "string", example: "Aprovação de compras acima de R$10.000" },
                  entityType: { type: "string", example: "request" },
                  description: { type: "string" },
                  isActive: { type: "boolean", default: true },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Fluxo criado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApprovalWorkflow" } } } },
        },
      },
    },
    "/api/approval-workflows/{id}": {
      get: {
        tags: ["Approval Workflows"],
        summary: "Obter fluxo de aprovação por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados do fluxo", content: { "application/json": { schema: { $ref: "#/components/schemas/ApprovalWorkflow" } } } },
        },
      },
    },
    "/api/auctions": {
      get: {
        tags: ["Auctions"],
        summary: "Listar pregões reversos",
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["draft", "scheduled", "active", "finished", "cancelled"] } },
        ],
        responses: {
          "200": { description: "Lista de pregões", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ReverseAuction" } } } } },
        },
      },
      post: {
        tags: ["Auctions"],
        summary: "Criar pregão reverso",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["requestId", "title", "startTime", "endTime"],
                properties: {
                  requestId: { type: "string", format: "uuid" },
                  title: { type: "string", example: "Pregão - Materiais de escritório" },
                  description: { type: "string" },
                  startTime: { type: "string", format: "date-time" },
                  endTime: { type: "string", format: "date-time" },
                  minBidDecrement: { type: "string", example: "100.00" },
                  extensionMinutes: { type: "integer", example: 5 },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Pregão criado", content: { "application/json": { schema: { $ref: "#/components/schemas/ReverseAuction" } } } },
        },
      },
    },
    "/api/auctions/{id}": {
      get: {
        tags: ["Auctions"],
        summary: "Obter pregão por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Dados do pregão", content: { "application/json": { schema: { $ref: "#/components/schemas/ReverseAuction" } } } },
        },
      },
    },
    "/api/auctions/{id}/bids": {
      get: {
        tags: ["Auctions"],
        summary: "Listar lances do pregão",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": {
            description: "Lista de lances",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", format: "uuid" },
                      auctionId: { type: "string", format: "uuid" },
                      companyId: { type: "string", format: "uuid" },
                      amount: { type: "string", example: "9500.00" },
                      createdAt: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Auctions"],
        summary: "Enviar lance",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["companyId", "amount"],
                properties: {
                  companyId: { type: "string", format: "uuid" },
                  amount: { type: "string", example: "9500.00" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Lance registrado" },
          "400": { description: "Lance inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
  },
};
