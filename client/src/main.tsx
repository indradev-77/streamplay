import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/premium.css";
import "./styles/shorts.css";
// The player skin is used by two routes (`/watch` and `/shorts`); loading it up
// front keeps the drama player from rendering as unstyled controls.
import "./styles/player.css";
import "./styles/royal.css";
import "./styles/emerald.css";
import "./styles/gold.css";
import "./styles/noir.css";

// One shared cache for all reads. Metadata is stable, so a generous staleTime cuts
// refetch churn; retry is modest because our backend already fans out/falls back.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60_000, gcTime: 30 * 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
