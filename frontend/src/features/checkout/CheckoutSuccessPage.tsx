import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorState, MoneyDisplay, OrderStatusBadge } from '@/components/common';
import {
  Alert,
  Button,
  buttonStyles,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/components/ui';
import { useOrder } from '@/features/orders/useOrders';
import { getLastCheckoutOrderId } from '@/features/payments/useStripeCheckout';
import { orderApi } from '@/services/api';
import { queryKeys } from '@/services/api/queryKeys';
import { clearOrderIdempotencyKey } from '@/services/http/idempotency';

const MAX_POLLS = 8;

export function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const sessionId = searchParams.get('session_id');

  const [resolvedOrderId, setResolvedOrderId] = useState<string | null>(() =>
    getLastCheckoutOrderId()
  );
  const [isLookingUpOrder, setIsLookingUpOrder] = useState(!getLastCheckoutOrderId());
  const [pollCount, setPollCount] = useState(0);

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
  }, [queryClient]);

  // Fallback lookup by matching Stripe session_id against user's recent orders if sessionStorage was empty
  useEffect(() => {
    if (resolvedOrderId || !sessionId) {
      setIsLookingUpOrder(false);
      return;
    }

    let cancelled = false;
    setIsLookingUpOrder(true);

    (async () => {
      try {
        const list = await orderApi.list(1);
        for (const candidate of list.data.slice(0, 10)) {
          const detail = await orderApi.show(candidate.id);
          if (detail.payments?.some((p) => p.provider_ref === sessionId)) {
            if (!cancelled) {
              setResolvedOrderId(detail.id);
            }
            break;
          }
        }
      } catch {
        // Handled cleanly in fallback UI below
      } finally {
        if (!cancelled) {
          setIsLookingUpOrder(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resolvedOrderId, sessionId]);

  const shouldPoll = Boolean(resolvedOrderId) && pollCount < MAX_POLLS;
  const orderQuery = useOrder(resolvedOrderId ?? undefined, shouldPoll ? 2500 : false);
  const order = orderQuery.data;

  useEffect(() => {
    if (!order) return;
    if (order.status === 'pending_payment' && pollCount < MAX_POLLS) {
      const timer = window.setTimeout(() => setPollCount((c) => c + 1), 2500);
      return () => window.clearTimeout(timer);
    }
    if (order.status === 'paid') {
      clearOrderIdempotencyKey(order.id);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all(1) });
    }
  }, [order, pollCount, queryClient]);

  if (isLookingUpOrder || (resolvedOrderId && orderQuery.isLoading)) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-16 sm:px-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-64 w-full rounded-[24px]" />
      </div>
    );
  }

  if (orderQuery.isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Could not verify order status"
          error={orderQuery.error}
          onRetry={() => orderQuery.refetch()}
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="p-2">
          <CardHeader>
            <CardTitle className="text-[22px]">Returned from Stripe Checkout</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <Alert variant="info">
              Check your order history to verify authoritative payment confirmation from the Stripe
              webhook.
            </Alert>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/account/orders"
                className={buttonStyles({ variant: 'secondary', pill: true })}
              >
                View My Orders
              </Link>
              <Link to="/products" className={buttonStyles({ variant: 'outline', pill: true })}>
                Continue Shopping
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isConfirmedPaid = ['paid', 'processing', 'shipped', 'delivered'].includes(order.status);
  const isTerminalUnpaid = ['cancelled', 'expired'].includes(order.status);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <Card className="overflow-hidden rounded-[28px] shadow-[0_12px_40px_-14px_rgba(0,0,0,0.08)]">
        <CardHeader className="border-b border-black/[0.06] bg-[#FBFBFD] py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {isConfirmedPaid ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF9F0] text-[#1D8348]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              ) : isTerminalUnpaid ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0F0] text-[#D70015]">
                  <XCircle className="h-6 w-6" />
                </div>
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF6E6] text-[#B25000]">
                  <Clock className="h-6 w-6" />
                </div>
              )}
              <div>
                <CardTitle className="text-[22px]">
                  {isConfirmedPaid
                    ? 'Payment Confirmed'
                    : isTerminalUnpaid
                      ? 'Order Not Completed'
                      : 'Awaiting Payment Confirmation'}
                </CardTitle>
                <p className="mt-0.5 font-mono text-[12px] text-[#86868B]">
                  Order #{order.id.slice(0, 8)}
                </p>
              </div>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          {!isConfirmedPaid && !isTerminalUnpaid && (
            <Alert variant="warning">
              You have returned from Stripe Checkout, and we are waiting for webhook confirmation.
              Status checks refresh automatically, or you can refresh below.
            </Alert>
          )}

          {isTerminalUnpaid && (
            <Alert variant="error">
              This order is currently marked as <strong>{order.status}</strong>. If Stripe charged a
              late payment, an automatic refund is initiated by the webhook.
            </Alert>
          )}

          <div className="space-y-2.5 rounded-[18px] bg-[#F5F5F7] p-5 text-[14px]">
            <div className="flex justify-between text-[#6E6E73]">
              <span>Subtotal</span>
              <MoneyDisplay amountInCentimes={order.subtotal} currency={order.currency} />
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between font-medium text-[#1D8348]">
                <span>Discount</span>
                <span>
                  -<MoneyDisplay amountInCentimes={order.discount_amount} currency={order.currency} />
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#6E6E73]">
              <span>Shipping ({order.shipping_city})</span>
              <MoneyDisplay amountInCentimes={order.shipping_amount} currency={order.currency} />
            </div>
            <div className="flex justify-between border-t border-black/[0.08] pt-3 text-[17px] font-semibold text-[#1D1D1F]">
              <span>Total</span>
              <MoneyDisplay amountInCentimes={order.total_amount} currency={order.currency} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isConfirmedPaid && (
              <Button
                variant="outline"
                pill
                isLoading={orderQuery.isFetching}
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => orderQuery.refetch()}
              >
                Refresh Status
              </Button>
            )}
            <Link
              to={`/account/orders/${order.id}`}
              className={buttonStyles({ variant: 'secondary', pill: true })}
            >
              View Order Details
            </Link>
            <Link to="/products" className={buttonStyles({ variant: 'ghost', pill: true })}>
              Continue Shopping
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
