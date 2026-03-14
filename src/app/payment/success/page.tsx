'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getClient } from '@/lib/server';
import { useCart } from '@/lib';

const PROCESSED_PAYMENTS_KEY = 'processed_payments';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { refresh } = useCart();
  const confirmedRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderInfo, setOrderInfo] = useState<{
    order_number: string;
    status_label: string;
    payment?: {
      method_label: string;
      approved_at?: string;
      receipt_url?: string;
    };
  } | null>(null);

  useEffect(() => {
    const confirmPayment = async () => {
      // Prevent double execution
      if (confirmedRef.current) return;
      confirmedRef.current = true;

      const paymentKey = searchParams.get('paymentKey');
      const orderId = searchParams.get('orderId');
      const amount = searchParams.get('amount');

      if (!paymentKey || !orderId || !amount) {
        setError('Invalid payment information.');
        setLoading(false);
        return;
      }

      // Check if this payment was already processed
      const processedPayments = JSON.parse(localStorage.getItem(PROCESSED_PAYMENTS_KEY) || '[]');
      if (processedPayments.includes(orderId)) {
        // Payment was already confirmed, show simple success
        setOrderInfo({
          order_number: orderId,
          status_label: 'Payment Complete',
        });
        setLoading(false);
        return;
      }

      try {
        const client = getClient();
        const result = await client.shop.tossPaymentConfirm({
          payment_key: paymentKey,
          order_id: orderId,
          amount: parseInt(amount),
        });

        setOrderInfo(result);

        // Mark this payment as processed
        processedPayments.push(orderId);
        localStorage.setItem(PROCESSED_PAYMENTS_KEY, JSON.stringify(processedPayments.slice(-20)));

        // Clear cart after successful payment
        await refresh();
      } catch (err: any) {
        console.error('Payment confirm error:', err);

        // If payment is already processed, show success instead of error
        const errorMessage = err.message || '';
        if (errorMessage.includes('already processed') || errorMessage.includes('already')) {
          setOrderInfo({
            order_number: orderId,
            status_label: 'Payment Complete',
          });
          // Mark as processed
          processedPayments.push(orderId);
          localStorage.setItem(PROCESSED_PAYMENTS_KEY, JSON.stringify(processedPayments.slice(-20)));
        } else {
          setError(errorMessage || 'Error confirming payment.');
        }
      } finally {
        setLoading(false);
      }
    };

    confirmPayment();
  }, [searchParams, refresh]);

  if (loading) {
    return (
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-lg">Verifying payment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
        <p className="text-zinc-400 mb-6">{error}</p>
        <div className="flex justify-center gap-4">
          <Link href="/shop/cart" className="btn-primary">
            Return to Cart
          </Link>
          <Link href="/" className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors">
            Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center max-w-md mx-auto px-4">
      {/* Success Icon */}
      <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold mb-2">Payment Complete!</h1>
      <p className="text-zinc-400 mb-8">Thank you for your order!</p>

      {/* Order Info */}
      {orderInfo && (
        <div className="card p-6 mb-8 text-left">
          <h2 className="font-semibold mb-4 text-center">Order Information</h2>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-zinc-400">Order Number</dt>
              <dd className="font-mono">{orderInfo.order_number}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Status</dt>
              <dd className="text-green-500">{orderInfo.status_label}</dd>
            </div>
            {orderInfo.payment && (
              <>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Payment Method</dt>
                  <dd>{orderInfo.payment.method_label}</dd>
                </div>
                {orderInfo.payment.approved_at && (
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Payment Date</dt>
                    <dd>{new Date(orderInfo.payment.approved_at).toLocaleString('en-US')}</dd>
                  </div>
                )}
              </>
            )}
          </dl>

          {orderInfo.payment?.receipt_url && (
            <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
              <a
                href={orderInfo.payment.receipt_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                View Receipt
              </a>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Link
          href={`/my/orders`}
          className="btn-primary px-6 py-3"
        >
          View Order History
        </Link>
        <Link
          href="/"
          className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="text-center">
      <div className="animate-spin w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
      <p className="text-lg">Verifying payment...</p>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Suspense fallback={<LoadingFallback />}>
        <PaymentSuccessContent />
      </Suspense>
    </div>
  );
}
