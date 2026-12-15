'use client';

import { ThemeProvider } from 'next-themes';
import { AuthProvider } from '@/components/auth/auth-provider';
import { Provider } from 'react-redux';
import { store } from '@/lib/store';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="eventease:event-theme">
      <Provider store={store}>
        <AuthProvider>{children}</AuthProvider>
      </Provider>
    </ThemeProvider>
  );
}