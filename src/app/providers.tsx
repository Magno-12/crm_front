import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/hooks/useTheme';
import { AuthProvider } from '@/features/auth/hooks/useAuth';
import { MarcaProvider } from '@/features/marcas/hooks/useMarca';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          {/* Va dentro de Auth (necesita sesión para leer las marcas) y por
              fuera de todo lo demás: la marca elegida decide qué datos pide
              cada pantalla. */}
          <MarcaProvider>
            <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          </MarcaProvider>
          <Toaster richColors position="bottom-right" closeButton />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
