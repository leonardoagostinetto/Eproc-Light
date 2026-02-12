import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/MainLayout";
import LoginPage from "@/pages/auth/LoginPage";
import SignupPage from "@/pages/auth/SignupPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import LandingPage from "@/pages/LandingPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import { useAuth } from "@/hooks/use-auth";
import RequestsPage from "@/pages/requests/RequestsPage";
import CompaniesPage from "@/pages/companies/CompaniesPage";
import ProposalsPage from "@/pages/proposals/ProposalsPage";
import ProposalDetailPage from "@/pages/proposals/ProposalDetailPage";
import NotificationsPage from "@/pages/notifications/NotificationsPage";
import CreateRequestPage from "@/pages/requests/CreateRequestPage";
import AICreateRequestPage from "@/pages/requests/AICreateRequestPage";
import CompareProposalsPage from "@/pages/requests/CompareProposalsPage";
import RequestDetailPage from "@/pages/requests/RequestDetailPage";
import BudgetPage from "@/pages/budget/BudgetPage";
import TemplatesPage from "@/pages/templates/TemplatesPage";
import FavoriteListsPage from "@/pages/favorites/FavoriteListsPage";
import FavoriteListDetailPage from "@/pages/favorites/FavoriteListDetailPage";
import SearchPage from "@/pages/search/SearchPage";
import ProductCatalogPage from "@/pages/catalog/ProductCatalogPage";
import CartPage from "@/pages/cart/CartPage";
import OrdersPage from "@/pages/orders/OrdersPage";
import SuppliersPage from "@/pages/suppliers/SuppliersPage";
import SupplierDashboardPage from "@/pages/supplier/SupplierDashboardPage";
import SupplierOpportunitiesPage from "@/pages/supplier/SupplierOpportunitiesPage";
import SupplierOpportunityDetailsPage from "@/pages/supplier/SupplierOpportunityDetailsPage";
import SupplierProposalPage from "@/pages/supplier/SupplierProposalPage";
import SupplierOrdersPage from "@/pages/supplier/SupplierOrdersPage";
import SupplierProfilePage from "@/pages/supplier/SupplierProfilePage";
import SupplierQuestionnairesPage from "@/pages/supplier/SupplierQuestionnairesPage";
import QuestionnaireResponsePage from "@/pages/supplier/QuestionnaireResponsePage";
import SupplierDocumentsPage from "@/pages/supplier/SupplierDocumentsPage";
import SupplierMyProposalsPage from "@/pages/supplier/SupplierMyProposalsPage";
import OrganizationPage from "@/pages/settings/OrganizationPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AdminWorkflowPage from "@/pages/admin/AdminWorkflowPage";
import AdminFiscalPage from "@/pages/admin/AdminFiscalPage";
import AdminTenantsPage from "@/pages/admin/AdminTenantsPage";
import AdminNetworkPage from "@/pages/admin/AdminNetworkPage";
import AdminBillingPage from "@/pages/admin/AdminBillingPage";
import AdminAIOpsPage from "@/pages/admin/AdminAIOpsPage";
import AdminCRMPage from "@/pages/admin/AdminCRMPage";
import AdminCatalogPage from "@/pages/admin/AdminCatalogPage";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";
import AdminQuestionnairesPage from "@/pages/admin/AdminQuestionnairesPage";
import AdminEvaluationCriteriaPage from "@/pages/admin/AdminEvaluationCriteriaPage";
import AdminAuditPage from "@/pages/admin/AdminAuditPage";
import AdminWidgetPage from "@/pages/admin/AdminWidgetPage";
import AdminHelpPage from "@/pages/admin/AdminHelpPage";
import BudgetDashboardPage from "@/pages/admin/BudgetDashboardPage";
import BusinessUnitsPage from "@/pages/admin/BusinessUnitsPage";
import BusinessUnitDetailPage from "@/pages/admin/BusinessUnitDetailPage";
import ApprovalsPage from "@/pages/approvals/ApprovalsPage";
import ContractsPage from "@/pages/contracts/ContractsPage";
import AuctionsPage from "@/pages/auctions/AuctionsPage";
import AuctionDetailPage from "@/pages/auctions/AuctionDetailPage";
import CreateAuctionPage from "@/pages/auctions/CreateAuctionPage";
import SupplierAuctionsPage from "@/pages/supplier/SupplierAuctionsPage";
import SupplierAuctionBidPage from "@/pages/supplier/SupplierAuctionBidPage";
import ImportPage from "@/pages/import/ImportPage";
import ReportsPage from "@/pages/reports/ReportsPage";
import HelpCenterPage from "@/pages/help/HelpCenterPage";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      
      {/* Protected Routes (Buyer) */}
      <Route path="/dashboard">
        <MainLayout>
          <DashboardPage />
        </MainLayout>
      </Route>

      <Route path="/catalog">
        <MainLayout>
          <ProductCatalogPage />
        </MainLayout>
      </Route>

      <Route path="/cart">
        <MainLayout>
          <CartPage />
        </MainLayout>
      </Route>

      <Route path="/orders">
        <MainLayout>
          <OrdersPage />
        </MainLayout>
      </Route>

      <Route path="/requests">
        <MainLayout>
          <RequestsPage />
        </MainLayout>
      </Route>

      <Route path="/requests/new">
        <MainLayout>
          <CreateRequestPage />
        </MainLayout>
      </Route>

      <Route path="/requests/new/ai">
        <MainLayout>
          <AICreateRequestPage />
        </MainLayout>
      </Route>

      <Route path="/requests/:id/compare">
        <MainLayout>
          <CompareProposalsPage />
        </MainLayout>
      </Route>

      <Route path="/requests/:id">
        <MainLayout>
          <RequestDetailPage />
        </MainLayout>
      </Route>

      <Route path="/proposals">
        <MainLayout>
          <ProposalsPage />
        </MainLayout>
      </Route>

      <Route path="/proposals/:id">
        <MainLayout>
          <ProposalDetailPage />
        </MainLayout>
      </Route>

      <Route path="/approvals">
        <MainLayout>
          <ApprovalsPage />
        </MainLayout>
      </Route>

      <Route path="/companies">
        <MainLayout>
          <CompaniesPage />
        </MainLayout>
      </Route>

      <Route path="/suppliers">
        <MainLayout>
          <SuppliersPage />
        </MainLayout>
      </Route>

      <Route path="/notifications">
        <MainLayout>
          <NotificationsPage />
        </MainLayout>
      </Route>

      <Route path="/budget">
        <MainLayout>
          <BudgetPage />
        </MainLayout>
      </Route>

      <Route path="/templates">
        <MainLayout>
          <TemplatesPage />
        </MainLayout>
      </Route>

      <Route path="/favorites/:id">
        <MainLayout>
          <FavoriteListDetailPage />
        </MainLayout>
      </Route>

      <Route path="/favorites">
        <MainLayout>
          <FavoriteListsPage />
        </MainLayout>
      </Route>

      <Route path="/search">
        <MainLayout>
          <SearchPage />
        </MainLayout>
      </Route>

      <Route path="/import">
        <MainLayout>
          <ImportPage />
        </MainLayout>
      </Route>

      <Route path="/reports">
        <MainLayout>
          <ReportsPage />
        </MainLayout>
      </Route>

      <Route path="/help">
        <MainLayout>
          <HelpCenterPage />
        </MainLayout>
      </Route>

      <Route path="/auctions/new">
        <MainLayout>
          <CreateAuctionPage />
        </MainLayout>
      </Route>

      <Route path="/auctions/:id">
        <MainLayout>
          <AuctionDetailPage />
        </MainLayout>
      </Route>

      <Route path="/auctions">
        <MainLayout>
          <AuctionsPage />
        </MainLayout>
      </Route>

      <Route path="/settings/organization">
        <MainLayout>
          <OrganizationPage />
        </MainLayout>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <Redirect to="/admin/dashboard" />
      </Route>
      <Route path="/admin/dashboard">
        <MainLayout>
          <AdminDashboardPage />
        </MainLayout>
      </Route>
      <Route path="/admin/users">
        <MainLayout>
          <AdminUsersPage />
        </MainLayout>
      </Route>
      <Route path="/admin/workflows">
        <MainLayout>
          <AdminWorkflowPage />
        </MainLayout>
      </Route>
      <Route path="/admin/fiscal">
        <MainLayout>
          <AdminFiscalPage />
        </MainLayout>
      </Route>
      <Route path="/admin/tenants">
        <MainLayout>
          <AdminTenantsPage />
        </MainLayout>
      </Route>
      <Route path="/admin/catalog">
        <MainLayout>
          <AdminCatalogPage />
        </MainLayout>
      </Route>
      <Route path="/admin/network">
        <MainLayout>
          <AdminNetworkPage />
        </MainLayout>
      </Route>
      <Route path="/admin/billing">
        <MainLayout>
          <AdminBillingPage />
        </MainLayout>
      </Route>
      <Route path="/admin/ai-ops">
        <MainLayout>
          <AdminAIOpsPage />
        </MainLayout>
      </Route>
      <Route path="/admin/crm">
        <MainLayout>
          <AdminCRMPage />
        </MainLayout>
      </Route>
      <Route path="/admin/settings">
        <MainLayout>
          <AdminSettingsPage />
        </MainLayout>
      </Route>
      <Route path="/admin/questionnaires">
        <MainLayout>
          <AdminQuestionnairesPage />
        </MainLayout>
      </Route>
      <Route path="/admin/evaluation-criteria">
        <MainLayout>
          <AdminEvaluationCriteriaPage />
        </MainLayout>
      </Route>
      <Route path="/admin/audit">
        <MainLayout>
          <AdminAuditPage />
        </MainLayout>
      </Route>
      <Route path="/admin/budget-dashboard">
        <MainLayout>
          <BudgetDashboardPage />
        </MainLayout>
      </Route>
      <Route path="/admin/business-units/:id">
        <MainLayout>
          <BusinessUnitDetailPage />
        </MainLayout>
      </Route>
      <Route path="/admin/business-units">
        <MainLayout>
          <BusinessUnitsPage />
        </MainLayout>
      </Route>
      <Route path="/admin/contracts">
        <MainLayout>
          <ContractsPage />
        </MainLayout>
      </Route>
      <Route path="/admin/widget">
        <MainLayout>
          <AdminWidgetPage />
        </MainLayout>
      </Route>
      <Route path="/admin/help">
        <MainLayout>
          <AdminHelpPage />
        </MainLayout>
      </Route>

      {/* Protected Routes (Supplier) */}
      <Route path="/supplier">
        <Redirect to="/supplier/dashboard" />
      </Route>
      <Route path="/supplier/dashboard">
        <MainLayout>
          <SupplierDashboardPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/opportunities/:id">
        <MainLayout>
          <SupplierOpportunityDetailsPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/opportunities">
        <MainLayout>
          <SupplierOpportunitiesPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/opportunities/:id/proposal">
        <MainLayout>
          <SupplierProposalPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/my-proposals">
        <MainLayout>
          <SupplierMyProposalsPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/orders">
        <MainLayout>
          <SupplierOrdersPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/profile">
        <MainLayout>
          <SupplierProfilePage />
        </MainLayout>
      </Route>

      <Route path="/supplier/questionnaires/:assignmentId">
        <MainLayout>
          <QuestionnaireResponsePage />
        </MainLayout>
      </Route>

      <Route path="/supplier/questionnaires">
        <MainLayout>
          <SupplierQuestionnairesPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/documents">
        <MainLayout>
          <SupplierDocumentsPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/auctions/:id">
        <MainLayout>
          <SupplierAuctionBidPage />
        </MainLayout>
      </Route>

      <Route path="/supplier/auctions">
        <MainLayout>
          <SupplierAuctionsPage />
        </MainLayout>
      </Route>

      {/* Root Route - conditional based on auth */}
      <Route path="/">
        <HomePage />
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#003467]"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <MainLayout>
        <DashboardPage />
      </MainLayout>
    );
  }

  return <LandingPage />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
