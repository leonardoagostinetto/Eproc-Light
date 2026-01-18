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

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/login" component={LoginPage} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <MainLayout>
          <DashboardPage />
        </MainLayout>
      </Route>

      <Route path="/requests">
        <MainLayout>
          <RequestsPage />
        </MainLayout>
      </Route>

      <Route path="/companies">
        <MainLayout>
          <CompaniesPage />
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
