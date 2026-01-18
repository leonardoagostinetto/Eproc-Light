import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/MainLayout";
import LoginPage from "@/pages/auth/LoginPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import RequestsPage from "@/pages/requests/RequestsPage";
import CompaniesPage from "@/pages/companies/CompaniesPage";
import ProposalsPage from "@/pages/proposals/ProposalsPage";
import ProposalDetailPage from "@/pages/proposals/ProposalDetailPage";
import NotificationsPage from "@/pages/notifications/NotificationsPage";
import CreateRequestPage from "@/pages/requests/CreateRequestPage";
import BudgetPage from "@/pages/budget/BudgetPage";
import TemplatesPage from "@/pages/templates/TemplatesPage";
import SearchPage from "@/pages/search/SearchPage";
import CatalogPage from "@/pages/catalog/CatalogPage";
import CartPage from "@/pages/cart/CartPage";
import SupplierDashboardPage from "@/pages/supplier/SupplierDashboardPage";
import SupplierOpportunitiesPage from "@/pages/supplier/SupplierOpportunitiesPage";
import SupplierOpportunityDetailsPage from "@/pages/supplier/SupplierOpportunityDetailsPage";
import SupplierProposalPage from "@/pages/supplier/SupplierProposalPage";
import SupplierOrdersPage from "@/pages/supplier/SupplierOrdersPage";
import SupplierProfilePage from "@/pages/supplier/SupplierProfilePage";
import OrganizationPage from "@/pages/settings/OrganizationPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AdminWorkflowPage from "@/pages/admin/AdminWorkflowPage";
import AdminFiscalPage from "@/pages/admin/AdminFiscalPage";
import AdminMasterDataPage from "@/pages/admin/AdminMasterDataPage";
import AdminContentPage from "@/pages/admin/AdminContentPage";
import AdminSupplierConfigPage from "@/pages/admin/AdminSupplierConfigPage";
import AdminAuditPage from "@/pages/admin/AdminAuditPage";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/login" component={LoginPage} />
      
      {/* Protected Routes (Buyer) */}
      <Route path="/dashboard">
        <MainLayout>
          <DashboardPage />
        </MainLayout>
      </Route>

      <Route path="/catalog">
        <MainLayout>
          <CatalogPage />
        </MainLayout>
      </Route>

      <Route path="/cart">
        <MainLayout>
          <CartPage />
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

      <Route path="/companies">
        <MainLayout>
          <CompaniesPage />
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

      <Route path="/search">
        <MainLayout>
          <SearchPage />
        </MainLayout>
      </Route>

      <Route path="/settings/organization">
        <MainLayout>
          <OrganizationPage />
        </MainLayout>
      </Route>

      {/* Admin Routes */}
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
      <Route path="/admin/master-data">
        <MainLayout>
          <AdminMasterDataPage />
        </MainLayout>
      </Route>
      <Route path="/admin/content">
        <MainLayout>
          <AdminContentPage />
        </MainLayout>
      </Route>
      <Route path="/admin/supplier-config">
        <MainLayout>
          <AdminSupplierConfigPage />
        </MainLayout>
      </Route>
      <Route path="/admin/audit">
        <MainLayout>
          <AdminAuditPage />
        </MainLayout>
      </Route>

      {/* Protected Routes (Supplier) */}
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

      {/* Default Redirect */}
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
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
