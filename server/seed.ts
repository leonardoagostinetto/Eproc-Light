// Seed script to populate database with demo data for Ahlex E-proc
import { db } from "./db";
import { 
  organizations, 
  users, 
  companies, 
  costCenters, 
  requests,
  requestItems,
  proposals,
  proposalItems
} from "@shared/schema";

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // ============ CREATE DEMO ORGANIZATION ============
    console.log("Creating organization...");
    const [org] = await db.insert(organizations).values({
      name: "Acme Corporation Brasil",
      cnpj: "12.345.678/0001-90",
      address: "Av. Paulista, 1000 - São Paulo, SP",
    }).returning();
    console.log(`✓ Organization created: ${org.name} (${org.id})`);

    // ============ CREATE COST CENTERS ============
    console.log("Creating cost centers...");
    const [cc1] = await db.insert(costCenters).values({
      organizationId: org.id,
      code: "CC-100",
      name: "TI e Infraestrutura",
      budgetTotal: "500000.00",
      budgetUsed: "125000.00",
    }).returning();

    const [cc2] = await db.insert(costCenters).values({
      organizationId: org.id,
      code: "CC-200",
      name: "Marketing",
      budgetTotal: "300000.00",
      budgetUsed: "75000.00",
    }).returning();

    const [cc3] = await db.insert(costCenters).values({
      organizationId: org.id,
      code: "CC-300",
      name: "Recursos Humanos",
      budgetTotal: "200000.00",
      budgetUsed: "50000.00",
    }).returning();
    console.log(`✓ Created ${3} cost centers`);

    // ============ CREATE USERS ============
    console.log("Creating users...");
    const [admin] = await db.insert(users).values({
      organizationId: org.id,
      username: "admin",
      email: "admin@acme.com.br",
      password: "demo123", // In production, this would be hashed
      name: "Carlos Silva",
      role: "admin",
      department: "Administração",
      status: "active",
    }).returning();

    const [buyer] = await db.insert(users).values({
      organizationId: org.id,
      username: "comprador1",
      email: "maria.santos@acme.com.br",
      password: "demo123",
      name: "Maria Santos",
      role: "comprador",
      department: "Compras",
      costCenterId: cc1.id,
      status: "active",
    }).returning();

    const [approver] = await db.insert(users).values({
      organizationId: org.id,
      username: "aprovador1",
      email: "joao.oliveira@acme.com.br",
      password: "demo123",
      name: "João Oliveira",
      role: "aprovador",
      department: "Gerência",
      costCenterId: cc1.id,
      status: "active",
    }).returning();

    console.log(`✓ Created ${3} users`);

    // ============ CREATE SUPPLIER COMPANIES ============
    console.log("Creating supplier companies...");
    const suppliers = await db.insert(companies).values([
      {
        organizationId: org.id,
        name: "Tech Solutions Brasil Ltda",
        type: "supplier",
        category: "Tecnologia",
        cnpj: "98.765.432/0001-10",
        location: "São Paulo, SP",
        email: "contato@techsolutions.com.br",
        phone: "+55 11 3456-7890",
        rating: "4.50",
        verified: true,
        status: "active",
      },
      {
        organizationId: org.id,
        name: "Office Supplies S/A",
        type: "supplier",
        category: "Material de Escritório",
        cnpj: "11.222.333/0001-44",
        location: "Rio de Janeiro, RJ",
        email: "vendas@officesupplies.com.br",
        phone: "+55 21 2345-6789",
        rating: "4.20",
        verified: true,
        status: "active",
      },
      {
        organizationId: org.id,
        name: "Green Energy Soluções",
        type: "supplier",
        category: "Energia",
        cnpj: "22.333.444/0001-55",
        location: "Curitiba, PR",
        email: "comercial@greenenergy.com.br",
        phone: "+55 41 3333-4444",
        rating: "4.80",
        verified: true,
        status: "active",
      },
      {
        organizationId: org.id,
        name: "Fast Logistics Transporte",
        type: "supplier",
        category: "Logística",
        cnpj: "33.444.555/0001-66",
        location: "Belo Horizonte, MG",
        email: "contato@fastlog.com.br",
        phone: "+55 31 4444-5555",
        rating: "3.90",
        verified: false,
        status: "active",
      },
      {
        organizationId: org.id,
        name: "Premium Furniture Ind.",
        type: "supplier",
        category: "Mobiliário",
        cnpj: "44.555.666/0001-77",
        location: "Porto Alegre, RS",
        email: "vendas@premiumfurniture.com.br",
        phone: "+55 51 5555-6666",
        rating: "4.60",
        verified: true,
        status: "active",
      },
    ]).returning();
    console.log(`✓ Created ${suppliers.length} supplier companies`);

    // ============ CREATE SAMPLE REQUESTS ============
    console.log("Creating sample requests...");
    
    // Request 1 - Published
    const [req1] = await db.insert(requests).values({
      organizationId: org.id,
      createdById: buyer.id,
      code: "RFP-2026-001",
      title: "Aquisição de Notebooks para TI",
      description: "Necessitamos de 50 notebooks para renovação do parque de TI da empresa",
      type: "rfp",
      costCenterId: cc1.id,
      currency: "BRL",
      deadline: new Date("2026-02-15"),
      desiredDeliveryDate: new Date("2026-03-01"),
      deliveryLocation: "São Paulo, SP - Matriz",
      deliveryFlexible: false,
      visibility: "public",
      status: "published",
      publishedAt: new Date(),
    }).returning();

    await db.insert(requestItems).values([
      {
        requestId: req1.id,
        name: "Notebook Dell Latitude 5540",
        description: "Intel Core i7 13ª Gen, 16GB RAM, 512GB SSD, Tela 15.6\"",
        category: "Hardware",
        quantity: 30,
        unit: "Unidade",
        targetPrice: "4500.00",
        specifications: {
          processor: "Intel Core i7-1355U",
          ram: "16GB DDR4",
          storage: "512GB SSD NVMe",
          display: "15.6\" Full HD",
          os: "Windows 11 Pro",
        },
      },
      {
        requestId: req1.id,
        name: "Notebook Lenovo ThinkPad E14",
        description: "Intel Core i5 13ª Gen, 16GB RAM, 256GB SSD, Tela 14\"",
        category: "Hardware",
        quantity: 20,
        unit: "Unidade",
        targetPrice: "3800.00",
        specifications: {
          processor: "Intel Core i5-1335U",
          ram: "16GB DDR4",
          storage: "256GB SSD NVMe",
          display: "14\" Full HD",
          os: "Windows 11 Pro",
        },
      },
    ]);

    // Request 2 - Draft
    const [req2] = await db.insert(requests).values({
      organizationId: org.id,
      createdById: buyer.id,
      code: "RFQ-2026-002",
      title: "Contratação de Serviços de Marketing Digital",
      description: "Busca por agência especializada em marketing digital e gestão de redes sociais",
      type: "rfq",
      costCenterId: cc2.id,
      currency: "BRL",
      deadline: new Date("2026-02-28"),
      visibility: "private",
      status: "draft",
    }).returning();

    await db.insert(requestItems).values([
      {
        requestId: req2.id,
        name: "Gestão de Redes Sociais",
        description: "Pacote mensal incluindo criação de conteúdo e gestão de 3 redes",
        category: "Serviços",
        quantity: 12,
        unit: "Mês",
        targetPrice: "8000.00",
      },
    ]);

    // Request 3 - Published with proposals
    const [req3] = await db.insert(requests).values({
      organizationId: org.id,
      createdById: buyer.id,
      code: "RFP-2026-003",
      title: "Mobiliário para Novo Escritório",
      description: "Aquisição de mesas, cadeiras e armários para nova filial",
      type: "rfp",
      costCenterId: cc3.id,
      currency: "BRL",
      deadline: new Date("2026-02-20"),
      desiredDeliveryDate: new Date("2026-03-15"),
      deliveryLocation: "Campinas, SP",
      deliveryFlexible: true,
      visibility: "public",
      status: "published",
      publishedAt: new Date("2026-01-10"),
    }).returning();

    const [reqItem1] = await db.insert(requestItems).values([
      {
        requestId: req3.id,
        name: "Mesa de Escritório L",
        description: "Mesa em formato L, 1.60m x 1.40m, com gaveteiro",
        category: "Mobiliário",
        quantity: 15,
        unit: "Unidade",
        targetPrice: "1200.00",
      },
      {
        requestId: req3.id,
        name: "Cadeira Ergonômica",
        description: "Cadeira presidente com apoio lombar e regulagem de altura",
        category: "Mobiliário",
        quantity: 20,
        unit: "Unidade",
        targetPrice: "800.00",
      },
    ]).returning();

    console.log(`✓ Created ${3} sample requests with items`);

    // ============ CREATE SAMPLE PROPOSALS ============
    console.log("Creating sample proposals...");
    
    const furnitureSupplier = suppliers.find(s => s.name === "Premium Furniture Ind.");
    if (furnitureSupplier) {
      const [proposal1] = await db.insert(proposals).values({
        requestId: req3.id,
        companyId: furnitureSupplier.id,
        code: "PROP-2026-001",
        currency: "BRL",
        paymentTerms: "30/60/90 dias",
        validUntil: new Date("2026-03-01"),
        freightType: "cif",
        freightCost: "2500.00",
        remarks: "Prazo de entrega: 25 dias úteis. Garantia de 2 anos.",
        totalAmount: "35500.00",
        status: "submitted",
        submittedAt: new Date(),
      }).returning();

      await db.insert(proposalItems).values([
        {
          proposalId: proposal1.id,
          requestItemId: reqItem1.id,
          unitPrice: "1150.00",
          quantity: 15,
          brandModel: "Premium Office Desk L-Shape",
          leadTime: "20 dias úteis",
          totalPrice: "17250.00",
        },
      ]);

      console.log(`✓ Created 1 sample proposal with items`);
    }

    console.log("✅ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`- Organization: ${org.name}`);
    console.log(`- Users: 3 (admin, comprador, aprovador)`);
    console.log(`- Cost Centers: 3`);
    console.log(`- Suppliers: ${suppliers.length}`);
    console.log(`- Requests: 3 (1 draft, 2 published)`);
    console.log(`- Proposals: 1`);
    console.log("\n🔑 Login credentials:");
    console.log("Username: admin | Password: demo123");
    console.log("Username: comprador1 | Password: demo123");
    console.log("Username: aprovador1 | Password: demo123");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seed
seed()
  .then(() => {
    console.log("\n✨ Seed process finished");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
