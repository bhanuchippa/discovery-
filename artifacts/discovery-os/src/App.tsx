import React, { useEffect, useRef } from 'react';
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClientProvider, useQueryClient, QueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

import LandingPage from '@/pages/landing';
import DashboardPage from '@/pages/dashboard';
import ResearchPage from '@/pages/research';
import ResearchDetailPage from '@/pages/research/detail';
import InsightsPage from '@/pages/insights';
import PainPointsPage from '@/pages/pain-points';
import ThemesPage from '@/pages/themes';
import SegmentsPage from '@/pages/segments';
import RoadmapPage from '@/pages/roadmap';
import ReportsPage from '@/pages/reports';
import AnalyticsPage from '@/pages/analytics';
import SearchPage from '@/pages/search';
import SettingsPage from '@/pages/settings';
import { AppLayout } from '@/components/layout/app-layout';
import { ThemeProvider } from '@/components/theme-provider';

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || '/' : path;
}

const queryClient = new QueryClient();

// ClerkQueryClientCacheInvalidator: clears React Query cache on user change
function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);
  return null;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: 'hsl(262 80% 60%)',
    colorForeground: 'hsl(240 10% 98%)',
    colorMutedForeground: 'hsl(240 5% 65%)',
    colorDanger: 'hsl(0 62% 50%)',
    colorBackground: 'hsl(240 10% 6%)',
    colorInput: 'hsl(240 10% 15%)',
    colorInputForeground: 'hsl(0 0% 98%)',
    colorNeutral: 'hsl(240 10% 15%)',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    borderRadius: '0.5rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-card border-border shadow-xl rounded-xl w-[440px] max-w-full overflow-hidden border',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-2xl font-bold tracking-tight text-foreground',
    headerSubtitle: 'text-muted-foreground',
    socialButtonsBlockButtonText: 'text-foreground font-medium',
    formFieldLabel: 'text-foreground font-medium',
    footerActionLink: 'text-primary hover:text-primary/80 font-medium',
    footerActionText: 'text-muted-foreground',
    dividerText: 'text-muted-foreground bg-background px-2',
    identityPreviewEditButton: 'text-primary',
    formFieldSuccessText: 'text-green-500',
    alertText: 'text-destructive-foreground',
    logoBox: 'mb-4',
    logoImage: 'h-8 w-auto',
    socialButtonsBlockButton: 'border-border hover:bg-muted/50 bg-background text-foreground',
    formButtonPrimary:
      'bg-primary text-primary-foreground hover:bg-primary/90 font-medium shadow-sm transition-colors h-10',
    formFieldInput:
      'bg-background border-border text-foreground flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    footerAction: 'bg-muted/50 py-4 px-8 border-t border-border',
    dividerLine: 'bg-border',
    alert: 'bg-destructive/20 border-destructive/50 border text-destructive-foreground',
    otpCodeFieldInput: 'border-border text-foreground bg-background',
    formFieldRow: 'mb-4',
    main: 'p-8',
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  );
}

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>; [key: string]: any }) {
  return (
    <>
      <Show when="signed-in">
        <AppLayout>
          <Component {...rest} />
        </AppLayout>
      </Show>
      <Show when="signed-out">
        <Redirect to="/sign-in" />
      </Show>
    </>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center flex-col gap-4 text-center px-4">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <p className="text-xl text-muted-foreground">This page does not exist.</p>
      <a href="/" className="text-primary hover:underline mt-4">
        Go back home
      </a>
    </div>
  );
}

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />

      <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardPage} />} />
      <Route path="/research" component={() => <ProtectedRoute component={ResearchPage} />} />
      <Route path="/research/:id" component={() => <ProtectedRoute component={ResearchDetailPage} />} />
      <Route path="/insights" component={() => <ProtectedRoute component={InsightsPage} />} />
      <Route path="/pain-points" component={() => <ProtectedRoute component={PainPointsPage} />} />
      <Route path="/themes" component={() => <ProtectedRoute component={ThemesPage} />} />
      <Route path="/segments" component={() => <ProtectedRoute component={SegmentsPage} />} />
      <Route path="/roadmap" component={() => <ProtectedRoute component={RoadmapPage} />} />
      <Route path="/reports" component={() => <ProtectedRoute component={ReportsPage} />} />
      <Route path="/analytics" component={() => <ProtectedRoute component={AnalyticsPage} />} />
      <Route path="/search" component={() => <ProtectedRoute component={SearchPage} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={SettingsPage} />} />

      <Route component={NotFound} />
    </Switch>
  );
}

// Inner component that has WouterRouter context — safe to call useLocation here
function ClerkProviderWithRouter() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ClerkQueryClientCacheInvalidator />
      <AppRoutes />
    </ClerkProvider>
  );
}

function App() {
  if (!clerkPubKey) {
    return <div>Missing Clerk Publishable Key</div>;
  }

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={basePath}>
            <ClerkProviderWithRouter />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
