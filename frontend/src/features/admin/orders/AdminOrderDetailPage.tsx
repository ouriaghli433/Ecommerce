import { useState } from 'react';
import { ArrowLeft, Check, CreditCard, MapPin, RotateCcw, Truck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useToast } from '@/app/providers/ToastProvider';
import {
  ErrorState,
  MoneyDisplay,
  OrderStatusBadge,
  PageHeader,
  PaymentStatusBadge,
  RefundStatusBadge,
} from '@/components/common';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Modal,
  Select,
  Skeleton,
} from '@/components/ui';
import { useOrder } from '@/features/orders/useOrders';
import { parseApiError } from '@/services/http/errorParser';
import type {
  AdminUpdatableOrderStatus,
  OrderStatus,
  Payment,
  Refund,
  RefundReason,
} from '@/types';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';
import { getProductTitle } from '@/utils/catalogDisplay';
import { useCreateRefund, useUpdateOrderStatus } from '../useAdminQueries';

const nextAllowedStatus: Partial<Record<OrderStatus, AdminUpdatableOrderStatus>> = {
  paid: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

const ADMIN_PIPELINE: { key: OrderStatus; label: string }[] = [
  { key: 'paid', label: 'Paid' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const orderQuery = useOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const createRefund = useCreateRefund();

  const [refundingPayment, setRefundingPayment] = useState<Payment | null>(null);
  const [refundReason, setRefundReason] = useState<RefundReason>('admin');
  const [refundError, setRefundError] = useState<string | null>(null);
  const [issuedRefunds, setIssuedRefunds] = useState<Record<string, Refund>>({});

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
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

  const nextStatus = nextAllowedStatus[order.status];
  const pipelineIndex = ADMIN_PIPELINE.findIndex((s) => s.key === order.status);

  const handleAdvanceStatus = async () => {
    if (!nextStatus) return;
    try {
      await updateStatus.mutateAsync({
        orderId: order.id,
        payload: { status: nextStatus },
      });
    } catch (error) {
      toast.error('Status update failed', parseApiError(error).message);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundingPayment) return;
    setRefundError(null);
    try {
      const res = await createRefund.mutateAsync({
        paymentId: refundingPayment.id,
        payload: { reason: refundReason },
      });
      setIssuedRefunds((prev) => ({ ...prev, [refundingPayment.id]: res.refund }));
      setRefundingPayment(null);
    } catch (error) {
      setRefundError(parseApiError(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071E3] hover:text-[#0066CC]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Orders</span>
      </Link>

      <PageHeader
        eyebrow="Order Details"
        title={`Order #${order.id.slice(0, 8)}`}
        description={`Placed ${formatDateTime(order.created_at)} · Customer: ${order.user?.first_name ?? ''} ${order.user?.last_name ?? ''} (${order.user?.email ?? ''})`}
        actions={
          <div className="flex items-center gap-3">
            <OrderStatusBadge status={order.status} />
            {nextStatus && (
              <Button
                variant="secondary"
                pill
                isLoading={updateStatus.isPending}
                leftIcon={<Truck className="h-4 w-4" />}
                onClick={handleAdvanceStatus}
              >
                Mark as {nextStatus}
              </Button>
            )}
          </div>
        }
      />

      {pipelineIndex >= 0 && (
        <div className="rounded-[20px] bg-[#F5F5F7] px-6 py-5">
          <ol className="grid grid-cols-4 gap-3" aria-label="Fulfillment pipeline">
            {ADMIN_PIPELINE.map((item, index) => {
              const completed = index <= pipelineIndex;
              return (
                <li key={item.key} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                      completed
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-white text-[#86868B] ring-1 ring-black/[0.08]'
                    )}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={cn(
                      'text-[13px] font-medium',
                      completed ? 'text-[#1D1D1F]' : 'text-[#86868B]'
                    )}
                  >
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Order Lines</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-black/[0.06]">
              {(order.order_lines ?? []).map((line) => (
                <div key={line.id} className="flex items-center justify-between py-4 text-[14px]">
                  <div>
                    <p className="font-semibold text-[#1D1D1F]">
                      {line.product ? getProductTitle(line.product) : line.product_id}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6E6E73]">
                      SKU: {line.product?.sku ?? '-'} &middot; Qty {line.quantity} &times;{' '}
                      <MoneyDisplay amountInCentimes={line.unit_price} currency={order.currency} />
                    </p>
                  </div>
                  <MoneyDisplay
                    amountInCentimes={line.unit_price * line.quantity}
                    currency={order.currency}
                    className="font-semibold text-[#1D1D1F]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#0071E3]" />
                Payments &amp; Refunds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!order.payments || order.payments.length === 0 ? (
                <p className="text-[14px] text-[#6E6E73]">No payments attached to this order.</p>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {order.payments.map((payment) => {
                    const localRefund = issuedRefunds[payment.id];
                    const canRefund =
                      payment.status === 'succeeded' &&
                      payment.provider === 'stripe' &&
                      !localRefund;

                    return (
                      <div key={payment.id} className="space-y-3 py-4 text-[14px]">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold capitalize text-[#1D1D1F]">
                                {payment.provider}
                              </span>
                              <PaymentStatusBadge status={payment.status} />
                            </div>
                            <p className="font-mono text-[12px] text-[#86868B]">
                              Ref: {payment.provider_ref ?? '-'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <MoneyDisplay
                              amountInCentimes={payment.amount}
                              currency={payment.currency}
                              className="font-semibold text-[#1D1D1F]"
                            />
                            {canRefund && (
                              <Button
                                size="sm"
                                variant="danger"
                                pill
                                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                                onClick={() => {
                                  setRefundError(null);
                                  setRefundReason('admin');
                                  setRefundingPayment(payment);
                                }}
                              >
                                Issue Refund
                              </Button>
                            )}
                          </div>
                        </div>
                        {localRefund && (
                          <div className="flex items-center justify-between rounded-[14px] bg-[#EBF9F0] px-4 py-2.5 text-[13px]">
                            <span className="font-medium text-[#1D8348]">
                              Refund #{localRefund.id.slice(0, 8)} ({localRefund.reason})
                            </span>
                            <RefundStatusBadge status={localRefund.status} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card surface="tinted">
            <CardHeader>
              <CardTitle>Financial Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-[14px]">
              <div className="flex justify-between text-[#6E6E73]">
                <span>Subtotal</span>
                <MoneyDisplay amountInCentimes={order.subtotal} currency={order.currency} />
              </div>
              <div className="flex justify-between font-medium text-[#1D8348]">
                <span>Discount</span>
                <span>
                  -
                  <MoneyDisplay
                    amountInCentimes={order.discount_amount}
                    currency={order.currency}
                  />
                </span>
              </div>
              <div className="flex justify-between text-[#6E6E73]">
                <span>Shipping</span>
                <MoneyDisplay amountInCentimes={order.shipping_amount} currency={order.currency} />
              </div>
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
                Shipping Address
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

      <Modal
        isOpen={Boolean(refundingPayment)}
        onClose={() => setRefundingPayment(null)}
        title="Issue Stripe Refund"
        description="Submit a full refund for the selected payment via the backend Stripe Refunds integration."
      >
        <div className="space-y-4">
          {refundError && <Alert variant="error">{refundError}</Alert>}

          {refundingPayment && (
            <div className="rounded-[16px] bg-[#F5F5F7] p-4 text-[14px]">
              <p className="text-[#6E6E73]">
                Refund Amount:{' '}
                <strong className="text-[#1D1D1F]">
                  <MoneyDisplay
                    amountInCentimes={refundingPayment.amount}
                    currency={refundingPayment.currency}
                  />
                </strong>
              </p>
            </div>
          )}

          <Select
            label="Refund reason"
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value as RefundReason)}
            options={[
              { value: 'admin', label: 'Admin decision' },
              { value: 'customer_request', label: 'Customer request' },
              { value: 'order_cancelled', label: 'Order cancelled' },
              { value: 'late_payment', label: 'Late payment' },
            ]}
          />

          <div className="flex justify-end gap-2.5 border-t border-black/[0.06] pt-5">
            <Button
              variant="outline"
              pill
              onClick={() => setRefundingPayment(null)}
              disabled={createRefund.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              pill
              isLoading={createRefund.isPending}
              onClick={handleConfirmRefund}
            >
              Confirm Refund
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
