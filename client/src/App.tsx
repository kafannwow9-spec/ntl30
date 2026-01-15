import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Warnings from "@/pages/Warnings";
import Login from "@/pages/auth/Login";
import SelectGuild from "@/pages/auth/SelectGuild";

function Router() {
  const [location, setLocation] = useLocation();
  const token = localStorage.getItem("auth_token");
  const guildId = localStorage.getItem("selected_guild_id");

  useEffect(() => {
    if (!token && location !== "/login") {
      setLocation("/login");
    } else if (token && !guildId && location !== "/select-guild") {
      setLocation("/select-guild");
    }
  }, [token, guildId, location, setLocation]);

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/select-guild" component={SelectGuild} />
      <Route path="/" component={Home} />
      <Route path="/warnings" component={Warnings} />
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
