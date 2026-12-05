import { ArrowLeft, Check, CreditCard, MapPin, Package } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  ErrorState,
  MoneyDisplay,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/common';
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/components/ui';
import { useStripeCheckout } from '@/features/payments/useStripeCheckout';
import { getUserRole, useAuthStore } from '@/store/authStore';
import type { OrderStatus } from '@/types';
import { cn } from '@/utils/cn';
import { getProductTitle } from '@/utils/catalogDisplay';
import { formatDateTime } from '@/utils/format';
import { useOrder } from './useOrders';

const FULFILLMENT_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending_payment', label: 'Placed' },
  { key: 'paid', label: 'Paid' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const role = getUserRole(user);

  const orderQuery = useOrder(id);
  const { startStripeSession, isRedirecting, errorMessage } = useStripeCheckout();

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full rounded-[24px]" />
      </div>
    );
  }

  if (orderQuery.isError) {
    return (
      <ErrorState
        title="Could not load order"
        error={orderQuery.error}
        onRetry={() => orderQuery.refetch()}
      />
    );
  }

  const order = orderQuery.data;
  if (!order) return null;

  const isExpired = order.expires_at ? new Date(order.expires_at).getTime() <= Date.now() : false;
  const canPay = role === 'customer' && order.status === 'pending_payment' && !isExpired;
  const activeStepIndex = FULFILLMENT_STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071E3] hover:text-[#0066CC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[24px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
              Order #{order.id.slice(0, 8)}
            </h2>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-[13px] text-[#6E6E73]">
            Placed on {formatDateTime(order.created_at)}
            {order.paid_at && ` · Paid on ${formatDateTime(order.paid_at)}`}
          </p>
        </div>

        {canPay && (
          <Button
            variant="secondary"
            pill
            isLoading={isRedirecting}
            leftIcon={<CreditCard className="h-4 w-4" />}
            onClick={() => startStripeSession(order.id)}
          >
            Pay Now with Stripe
          </Button>
        )}
      </div>

      {/* Fulfillment Progress Tracker */}
      {activeStepIndex >= 0 && (
        <div className="rounded-[20px] bg-[#F5F5F7] px-5 py-5">
          <ol className="grid grid-cols-5 gap-2" aria-label="Order progress">
            {FULFILLMENT_STEPS.map((stepItem, index) => {
              const completed = index <= activeStepIndex;
              return (
                <li key={stepItem.key} className="flex flex-col items-center text-center">
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold transition-colors',
                      completed
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-white text-[#86868B] ring-1 ring-black/[0.08]'
                    )}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={cn(
                      'mt-2 text-[11px] font-medium sm:text-[12px]',
                      completed ? 'text-[#1D1D1F]' : 'text-[#86868B]'
                    )}
                  >
                    {stepItem.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {errorMessage && (
        <Alert variant="error" title="Unable to initiate payment">
          {errorMessage}
        </Alert>
      )}

      {order.status === 'pending_payment' && (
        <Alert variant={isExpired ? 'warning' : 'info'}>
          {isExpired
            ? 'This order reservation window has expired and is awaiting backend verification.'
            : `Reserved stock expires at ${formatDateTime(order.expires_at)}. Complete Stripe payment before expiration.`}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Order Items & Payments */}
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#0071E3]" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-black/[0.06]">
              {(order.order_lines ?? []).map((line) => (
                <div key={line.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <Link
                      to={`/products/${line.product_id}`}
                      className="text-[15px] font-semibold text-[#1D1D1F] transition-colors hover:text-[#0071E3]"
                    >
                      {line.product
                        ? getProductTitle(line.product)
                        : `Product ${line.product_id.slice(0, 8)}`}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-[#6E6E73]">
                      Qty {line.quantity} &times;{' '}
                      <MoneyDisplay amountInCentimes={line.unit_price} currency={order.currency} />
                    </p>
                  </div>
                  <MoneyDisplay
                    amountInCentimes={line.unit_price * line.quantity}
                    currency={order.currency}
                    className="text-[15px] font-semibold text-[#1D1D1F]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#0071E3]" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!order.payments || order.payments.length === 0 ? (
                <p className="text-[14px] text-[#6E6E73]">No payment attempts recorded yet.</p>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {order.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-[14px]"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold capitalize text-[#1D1D1F]">
                            {payment.provider}
                          </span>
                          <PaymentStatusBadge status={payment.status} />
                        </div>
                        <p className="text-[12px] text-[#6E6E73]">
                          {payment.succeeded_at
                            ? `Succeeded ${formatDateTime(payment.succeeded_at)}`
                            : `Created ${formatDateTime(payment.created_at)}`}
                        </p>
                        {payment.failure_reason && (
                          <p className="text-[12px] text-[#D70015]">{payment.failure_reason}</p>
                        )}
                      </div>
                      <MoneyDisplay
                        amountInCentimes={payment.amount}
                        currency={payment.currency}
                        className="font-semibold text-[#1D1D1F]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary & Shipping */}
        <div className="space-y-6 lg:col-span-4">
          <Card surface="tinted">
            <CardHeader>
              <CardTitle>Totals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-[14px]">
              <div className="flex justify-between text-[#6E6E73]">
                <span>Subtotal</span>
                <MoneyDisplay amountInCentimes={order.subtotal} currency={order.currency} />
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between font-medium text-[#1D8348]">
                  <span>Discount{order.coupon ? ` (${order.coupon.code})` : ''}</span>
                  <span>
                    -
                    <MoneyDisplay
                      amountInCentimes={order.discount_amount}
                      currency={order.currency}
                    />
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6E73]">
                <span>Shipping</span>
                <MoneyDisplay amountInCentimes={order.shipping_amount} currency={order.currency} />
              </div>
              {order.tax_amount > 0 && (
                <div className="flex justify-between text-[#6E6E73]">
                  <span>Tax</span>
                  <MoneyDisplay amountInCentimes={order.tax_amount} currency={order.currency} />
                </div>
              )}
              <div className="flex justify-between border-t border-black/[0.08] pt-3.5 text-[17px] font-semibold text-[#1D1D1F]">
                <span>Total</span>
                <MoneyDisplay amountInCentimes={order.total_amount} currency={order.currency} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0071E3]" />
                Shipping Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-[14px] text-[#424245]">
              <p className="font-semibold text-[#1D1D1F]">{order.shipping_full_name}</p>
              <p>{order.shipping_address_line}</p>
              <p>
                {order.shipping_city}
                {order.shipping_postal_code ? `, ${order.shipping_postal_code}` : ''}
              </p>
              <p>{order.shipping_country}</p>
              <p className="pt-1.5 text-[12px] text-[#86868B]">Phone: {order.shipping_phone}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
