import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import PackagesPage from "@/pages/packages";
import TeamPage from "@/pages/team";
import ContactPage from "@/pages/contact";
import AdminLoginPage from "@/pages/admin/login";
import DashboardPage from "@/pages/admin/dashboard";
import AdminPackagesPage from "@/pages/admin/packages";
import AdminTeamPage from "@/pages/admin/team";
import AdminSettingsPage from "@/pages/admin/settings";
import AdminAdminsPage from "@/pages/admin/admins";
import AdminChatPage from "@/pages/admin/chat";
import AdminChatAgentsPage from "@/pages/admin/chat-agents";
import ChatAgentLoginPage from "@/pages/chat-agent/login";
import ChatAgentDashboard from "@/pages/chat-agent/dashboard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={HomePage} />
      <Route path="/packages" component={PackagesPage} />
      <Route path="/team" component={TeamPage} />
      <Route path="/contact" component={ContactPage} />

      {/* Admin Routes */}
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={DashboardPage} />
      <Route path="/admin/packages" component={AdminPackagesPage} />
      <Route path="/admin/team" component={AdminTeamPage} />
      <Route path="/admin/settings" component={AdminSettingsPage} />
      <Route path="/admin/admins" component={AdminAdminsPage} />
      <Route path="/admin/chat" component={AdminChatPage} />
      <Route path="/admin/chat-agents" component={AdminChatAgentsPage} />

      {/* Chat Agent Routes */}
      <Route path="/chat-agent/login" component={ChatAgentLoginPage} />
      <Route path="/chat-agent/dashboard" component={ChatAgentDashboard} />

      {/* Catch-all */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
