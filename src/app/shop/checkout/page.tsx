'use client';

import { useCart, useAuth, useCurrency, useClient } from '@/lib';
import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

declare global {
  interface Window {
    TossPayments: any;
  }
}

export default function CheckoutPage() {
  const { cart, loading, refresh } = useCart();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { formatPrice } = useCurrency();
  const client = useClient();
  const router = useRouter();

  const [formData, setFormData] = useState({
    orderer_name: '',
    orderer_email: '',
    orderer_phone: '',
    shipping_name: '',
    shipping_phone: '',
    shipping_zipcode: '',
    shipping_address: '',
    shipping_address_detail: '',
    shipping_memo: '',
  });

  const [sameAsOrderer, setSameAsOrderer] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tossReady, setTossReady] = useState(false);

  // Check if Toss SDK is already loaded
  useEffect(() => {
    if (typeof window !== 'undefined' && window.TossPayments) {
      setTossReady(true);
    }
  }, []);

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        orderer_name: user.name || '',
        orderer_email: user.email || '',
        orderer_phone: user.phone || '',
        shipping_name: user.name || '',
        shipping_phone: user.phone || '',
      }));
    }
  }, [user]);

  // Sync shipping info with orderer when checkbox is checked
  useEffect(() => {
    if (sameAsOrderer) {
      setFormData((prev) => ({
        ...prev,
        shipping_name: prev.orderer_name,
        shipping_phone: prev.orderer_phone,
      }));
    }
  }, [sameAsOrderer, formData.orderer_name, formData.orderer_phone]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-theme-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-zinc-500 mb-6">Please log in to place an order.</p>
          <Link href="/auth/login" className="btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }


  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-zinc-500 mb-6">Please add products to your cart.</p>
          <Link href="/" className="btn-primary">
            Go Shopping
          </Link>
        </div>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // 1. Create order
      const order = await client.shop.createOrder({
        orderer_name: formData.orderer_name,
        orderer_email: formData.orderer_email,
        orderer_phone: formData.orderer_phone,
        shipping_name: formData.shipping_name,
        shipping_phone: formData.shipping_phone,
        shipping_zipcode: formData.shipping_zipcode,
        shipping_address: formData.shipping_address,
        shipping_address_detail: formData.shipping_address_detail,
        shipping_memo: formData.shipping_memo,
        payment_method: 'toss',
      });

      // 2. Prepare Toss payment
      const baseUrl = window.location.origin;
      const paymentData = await client.shop.tossPaymentReady({
        order_number: order.order_number,
        success_url: `${baseUrl}/payment/success`,
        fail_url: `${baseUrl}/payment/fail`,
      });

      // 3. Initialize Toss Payments SDK
      if (!window.TossPayments) {
        throw new Error('Failed to load payment module.');
      }

      const tossPayments = window.TossPayments(paymentData.client_key);

      // 4. Request payment
      await tossPayments.requestPayment('카드', {
        amount: paymentData.amount,
        orderId: paymentData.order_id,
        orderName: paymentData.order_name,
        customerName: paymentData.customer_name,
        customerEmail: paymentData.customer_email,
        successUrl: paymentData.success_url,
        failUrl: paymentData.fail_url,
      });

    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'An error occurred during payment.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Load Toss Payments SDK */}
      <Script
        src="https://js.tosspayments.com/v1/payment"
        strategy="afterInteractive"
        onLoad={() => setTossReady(true)}
        onError={() => console.error('Failed to load Toss Payments SDK')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Shipping Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Orderer Info */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold mb-4">Orderer Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Name *</label>
                    <input
                      type="text"
                      name="orderer_name"
                      value={formData.orderer_name}
                      onChange={handleInputChange}
                      required
                      className="input"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Email *</label>
                    <input
                      type="email"
                      name="orderer_email"
                      value={formData.orderer_email}
                      onChange={handleInputChange}
                      required
                      className="input"
                      placeholder="email@example.com"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-zinc-400 mb-2">Phone *</label>
                    <input
                      type="tel"
                      name="orderer_phone"
                      value={formData.orderer_phone}
                      onChange={handleInputChange}
                      required
                      className="input"
                      placeholder="010-1234-5678"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Shipping Information</h2>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsOrderer}
                      onChange={(e) => setSameAsOrderer(e.target.checked)}
                      className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="text-sm text-zinc-400">Same as orderer</span>
                  </label>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">Recipient *</label>
                      <input
                        type="text"
                        name="shipping_name"
                        value={formData.shipping_name}
                        onChange={handleInputChange}
                        required
                        disabled={sameAsOrderer}
                        className="input disabled:opacity-50"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">Phone *</label>
                      <input
                        type="tel"
                        name="shipping_phone"
                        value={formData.shipping_phone}
                        onChange={handleInputChange}
                        required
                        disabled={sameAsOrderer}
                        className="input disabled:opacity-50"
                        placeholder="010-1234-5678"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Zip Code *</label>
                    <input
                      type="text"
                      name="shipping_zipcode"
                      value={formData.shipping_zipcode}
                      onChange={handleInputChange}
                      required
                      className="input"
                      placeholder="12345"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Address *</label>
                    <input
                      type="text"
                      name="shipping_address"
                      value={formData.shipping_address}
                      onChange={handleInputChange}
                      required
                      className="input"
                      placeholder="123 Main Street"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Address Details</label>
                    <input
                      type="text"
                      name="shipping_address_detail"
                      value={formData.shipping_address_detail}
                      onChange={handleInputChange}
                      className="input"
                      placeholder="Apt 101"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">Delivery Notes</label>
                    <textarea
                      name="shipping_memo"
                      value={formData.shipping_memo}
                      onChange={handleInputChange}
                      className="input min-h-[100px] resize-none"
                      placeholder="Enter delivery instructions"
                    />
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold mb-4">Order Items</h2>
                <div className="space-y-4">
                  {cart.items.map((item: any) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-16 h-16 bg-zinc-800 rounded-lg overflow-hidden relative flex-shrink-0">
                        {item.thumbnail || (item.product?.images && item.product.images.length > 0) ? (
                          <Image
                            src={item.thumbnail || item.product.images[0]}
                            alt={item.product_name || item.product?.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium line-clamp-1">{item.product_name || item.product?.name}</h3>
                        {item.variant_name && (
                          <p className="text-sm text-zinc-400">{item.variant_name}</p>
                        )}
                        <p className="text-sm text-zinc-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24">
                <h2 className="text-lg font-semibold mb-4">Payment Amount</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Subtotal</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Shipping</span>
                    {cart.shipping_fee > 0 ? (
                      <span>{formatPrice(cart.shipping_fee)}</span>
                    ) : (
                      <span className="text-green-500">Free</span>
                    )}
                  </div>
                </div>

                <hr className="my-4 border-zinc-800" />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-500">{formatPrice(cart.total)}</span>
                </div>

                {/* Payment Method */}
                <div className="mt-6 p-4 bg-zinc-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium">Toss Payments</p>
                      <p className="text-xs text-zinc-400">Card, Bank Transfer, Easy Pay</p>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || !tossReady}
                  className="btn-primary w-full mt-6 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing payment...
                    </span>
                  ) : !tossReady ? (
                    'Loading payment module...'
                  ) : (
                    `Pay ${formatPrice(cart.total)}`
                  )}
                </button>

                <p className="text-xs text-zinc-500 mt-4 text-center">
                  By clicking Pay, you agree to our Terms of Service.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
