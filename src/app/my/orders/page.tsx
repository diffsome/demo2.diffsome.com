'use client';

import { Suspense } from 'react';
import { useAuth, useOrders } from '@diffsome/react';
import { OrderCard, Loading, EmptyState } from '@/themes/hoodie';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function OrdersContent() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { orders, loading, error } = useOrders();
  const searchParams = useSearchParams();
  const successOrder = searchParams.get('success');

  if (authLoading) {
    return <Loading fullScreen />;
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Login Required"
        description="Please log in to view your orders."
        actionLabel="Login"
        actionHref="/auth/login"
      />
    );
  }

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold mb-8">Order History</h1>

        {/* Success Message */}
        {successOrder && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div>
                <p className="font-medium text-green-400">Order placed successfully!</p>
                <p className="text-sm text-green-400/80">Order Number: {successOrder}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
            {error.message}
          </div>
        )}

        {orders.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
            title="No orders yet"
            description="Place your first order!"
            actionLabel="Go Shopping"
            actionHref="/"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<Loading fullScreen />}>
      <OrdersContent />
    </Suspense>
  );
}
