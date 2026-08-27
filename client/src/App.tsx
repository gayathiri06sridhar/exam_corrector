import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import { AppShell } from "./components/AppShell";
import ErrorBoundary from "./components/ErrorBoundary";
import { PrototypeSessionProvider, usePrototypeSession } from "./contexts/PrototypeSessionContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import DashboardPage from "./pages/DashboardPage";
import SetupPage from "./pages/SetupPage";
import StudentsPage from "./pages/StudentsPage";
import EvaluatePage from "./pages/EvaluatePage";
import ResultsPage from "./pages/ResultsPage";
import WorkspacePlaceholder from "./pages/WorkspacePlaceholder";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session } = usePrototypeSession();
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!session) setLocation("/");
  }, [session, setLocation]);
  if (!session) {
    return null;
  }
  return <AppShell>{children}</AppShell>;
}

function RoutedApp() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard">{() => <ProtectedRoute><DashboardPage /></ProtectedRoute>}</Route>
      <Route path="/setup">{() => <ProtectedRoute><SetupPage /></ProtectedRoute>}</Route>
      <Route path="/students">{() => <ProtectedRoute><StudentsPage /></ProtectedRoute>}</Route>
      <Route path="/evaluate">{() => <ProtectedRoute><EvaluatePage /></ProtectedRoute>}</Route>
      <Route path="/results">{() => <ProtectedRoute><ResultsPage /></ProtectedRoute>}</Route>
      <Route>{() => <Home />}</Route>
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <PrototypeSessionProvider>
            <Toaster />
            <RoutedApp />
          </PrototypeSessionProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
