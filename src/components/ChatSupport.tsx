'use client';

import { ChatBubble, useClient, useAuth } from '@diffsome/react';

export function ChatSupport() {
  const client = useClient();
  const { user } = useAuth();

  // Get member token from client if authenticated
  const memberToken = client.getToken() || undefined;

  return (
    <ChatBubble
      client={client}
      title="Customer Support"
      subtitle="We typically reply within minutes"
      primaryColor="#000000"
      position="bottom-right"
      memberToken={memberToken}
      showLoginPrompt={true}
      loginUrl="/auth/login"
      loginPromptMessage="Login to save chat history"
    />
  );
}
