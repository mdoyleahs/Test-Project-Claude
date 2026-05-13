
import React from "react";
import { Toaster } from "@/shared/components/ui/toaster";
import { Toaster as Sonner } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { clearMockData } from "@/shared/utils/clearMockData";
import Router from "./Router";

const queryClient = new QueryClient();

// Clear mock data if we're using real Supabase
if (import.meta.env.VITE_USE_MOCK === 'false') {
  clearMockData();
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Router />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
