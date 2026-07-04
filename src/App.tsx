// import * as Sentry from "@sentry/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./providers/AuthProvider";
import { SiteBrandingProvider } from "./providers/SiteBrandingProvider";
import { AppRoutes } from "./routes";
// import { useHotjarRouteTracking } from "./hooks/useHotjar";
import "./styles/nprogress.css";

function AppContent() {
  // Track route changes in Hotjar for accurate session replays
  // useHotjarRouteTracking();

  return <AppRoutes />;
}

function App() {
  return (
    // <Sentry.ErrorBoundary fallback={<div>Something went wrong</div>} showDialog>
    <BrowserRouter>
      <SiteBrandingProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </SiteBrandingProvider>
    </BrowserRouter>
    // </Sentry.ErrorBoundary>
  );
}

export default App;
