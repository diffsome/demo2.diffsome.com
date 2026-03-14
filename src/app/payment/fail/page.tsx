'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function PaymentFailContent() {
  const searchParams = useSearchParams();

  const errorCode = searchParams.get('code');
  const errorMessage = searchParams.get('message');
  const orderId = searchParams.get('orderId');

  // Translate common error codes
  const getErrorDescription = (code: string | null): string => {
    switch (code) {
      case 'PAY_PROCESS_CANCELED':
        return 'Payment was cancelled.';
      case 'PAY_PROCESS_ABORTED':
        return 'Payment was interrupted.';
      case 'REJECT_CARD_COMPANY':
        return 'Card company declined the payment.';
      case 'EXCEED_MAX_DAILY_PAYMENT_COUNT':
        return 'Daily payment limit exceeded.';
      case 'EXCEED_MAX_PAYMENT_AMOUNT':
        return 'Payment limit exceeded.';
      case 'INVALID_CARD_NUMBER':
        return 'Invalid card number.';
      case 'INVALID_CARD_EXPIRATION':
        return 'Invalid card expiration.';
      case 'INVALID_STOPPED_CARD':
        return 'Card is suspended.';
      case 'INVALID_CARD_LOST_OR_STOLEN':
        return 'Card is reported lost or stolen.';
      case 'NOT_SUPPORTED_INSTALLMENT_PLAN_CARD_OR_MERCHANT':
        return 'Installment not supported for this card.';
      default:
        return errorMessage || 'An error occurred during payment.';
    }
  };

  return (
    <div className="text-center max-w-md mx-auto px-4">
      {/* Error Icon */}
      <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold mb-2">Payment Failed</h1>
      <p className="text-zinc-400 mb-6">{getErrorDescription(errorCode)}</p>

      {/* Error Details */}
      <div className="card p-4 mb-8 text-left text-sm">
        <dl className="space-y-2">
          {errorCode && (
            <div className="flex justify-between">
              <dt className="text-zinc-500">Error Code</dt>
              <dd className="font-mono text-zinc-300">{errorCode}</dd>
            </div>
          )}
          {orderId && (
            <div className="flex justify-between">
              <dt className="text-zinc-500">Order ID</dt>
              <dd className="font-mono text-zinc-300">{orderId}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Link
          href="/shop/checkout"
          className="btn-primary px-6 py-3"
        >
          Try Again
        </Link>
        <Link
          href="/shop/cart"
          className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
        >
          Return to Cart
        </Link>
      </div>

      {/* Help */}
      <p className="text-sm text-zinc-500 mt-8">
        If the problem persists, please contact support.
      </p>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="text-center">
      <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto" />
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Suspense fallback={<LoadingFallback />}>
        <PaymentFailContent />
      </Suspense>
    </div>
  );
}
