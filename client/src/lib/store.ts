import { create } from 'zustand';

export interface Request {
  id: string;
  title: string;
  type: 'RFQ' | 'RFP' | 'RFI' | 'Requisição';
  supplier: string;
  status: 'Rascunho' | 'Aberta' | 'Em Negociação' | 'Em Avaliação' | 'Em Revisão' | 'Aprovado' | 'Fechado';
  amount: string;
  created: string;
  owner: string;
  description?: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  contract: boolean;
  image: string;
}

export interface CartItem extends Product {
  quantity: number;
}

interface AppState {
  // Requests
  requests: Request[];
  addRequest: (request: Omit<Request, 'id' | 'created'>) => void;
  updateRequestStatus: (id: string, status: Request['status']) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartTotal: () => number;

  // Dashboard Metrics (Calculated)
  getMetrics: () => {
    totalRequests: number;
    pendingApproval: number;
    totalSavings: number;
    activeSuppliers: number;
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial Mock Data
  requests: [
    { id: "RFQ-2026-001", title: "Migração Nuvem Corporativa", type: "RFQ", supplier: "TechCorp Inc.", status: "Em Negociação", amount: "R$ 120.000", created: "15/01/2026", owner: "Sarah Connor" },
    { id: "RFP-2026-002", title: "Parceiro Logística Global", type: "RFP", supplier: "DHL Express", status: "Em Avaliação", amount: "R$ 850.000", created: "14/01/2026", owner: "John Smith" },
    { id: "REQ-2026-003", title: "Suprimentos Escritório Q1", type: "Requisição", supplier: "OfficeDepot", status: "Aprovado", amount: "R$ 4.500", created: "14/01/2026", owner: "Mike Ross" },
    { id: "RFI-2026-004", title: "Ferramentas Analytics IA", type: "RFI", supplier: "Múltiplos", status: "Aberta", amount: "N/A", created: "12/01/2026", owner: "Sarah Connor" },
    { id: "REQ-2026-005", title: "Contrato Agência Marketing", type: "Requisição", supplier: "Pendente", status: "Em Revisão", amount: "R$ 35.000", created: "12/01/2026", owner: "Jessica Pearson" },
    { id: "REQ-2026-006", title: "Notebooks Funcionários - Lote 2", type: "Requisição", supplier: "Dell Enterprise", status: "Rascunho", amount: "R$ 45.000", created: "10/01/2026", owner: "Mike Ross" },
    { id: "RFQ-2026-007", title: "Serviços Auditoria Segurança", type: "RFQ", supplier: "SecureOne", status: "Fechado", amount: "R$ 25.000", created: "05/01/2026", owner: "Harvey Specter" },
  ],

  addRequest: (newRequest) => set((state) => {
    const id = `REQ-2026-${String(state.requests.length + 1).padStart(3, '0')}`;
    const created = new Date().toLocaleDateString('pt-BR');
    return {
      requests: [{ ...newRequest, id, created }, ...state.requests]
    };
  }),

  updateRequestStatus: (id, status) => set((state) => ({
    requests: state.requests.map(req => 
      req.id === id ? { ...req, status } : req
    )
  })),

  // Cart Logic
  cart: [],
  addToCart: (product) => set((state) => {
    const existing = state.cart.find(item => item.id === product.id);
    if (existing) {
      return {
        cart: state.cart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      };
    }
    return { cart: [...state.cart, { ...product, quantity: 1 }] };
  }),
  removeFromCart: (productId) => set((state) => ({
    cart: state.cart.filter(item => item.id !== productId)
  })),
  clearCart: () => set({ cart: [] }),
  cartTotal: () => {
    const state = get();
    return state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  getMetrics: () => {
    const state = get();
    return {
      totalRequests: state.requests.length,
      pendingApproval: state.requests.filter(r => r.status === 'Em Revisão' || r.status === 'Em Avaliação').length,
      totalSavings: 342000, // Mocked for now, could be calculated
      activeSuppliers: 156
    };
  }
}));