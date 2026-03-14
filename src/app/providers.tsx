'use client';

import { ReactNode } from 'react';
import { DiffsomeProvider } from '@diffsome/react';
import '@diffsome/react/chat.css';
import { RootLayout } from '@/themes/hoodie';
import { ChatSupport } from '@/components/ChatSupport';

interface ProvidersProps {
  children: ReactNode;
}

const config = {
  tenantId: process.env.NEXT_PUBLIC_DIFFSOME_TENANT_ID!,
  apiKey: process.env.NEXT_PUBLIC_DIFFSOME_API_KEY!,
  baseUrl: process.env.NEXT_PUBLIC_DIFFSOME_BASE_URL,
  persistToken: true,
};

export function Providers({ children }: ProvidersProps) {
  return (
    <DiffsomeProvider config={config}>
      <RootLayout>
        {children}
      </RootLayout>
      <ChatSupport />
    </DiffsomeProvider>
  );
}
