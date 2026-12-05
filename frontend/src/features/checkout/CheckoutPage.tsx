import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  MailCheck,
  MapPin,
  Plus,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/app/providers/ToastProvider';
import { ErrorState, MoneyDisplay, PageHeader } from '@/components/common';
import {
  Alert,
  Badge,
  Button,
  buttonStyles,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Skeleton,
} from '@/components/ui';
import { AddressFormModal } from '@/features/addresses/AddressFormModal';
import { useAddresses } from '@/features/addresses/useAddresses';
import { useResendVerification } from '@/features/auth/useAuth';
import { useCart } from '@/features/cart/useCart';
import {
  saveLastCheckoutOrderId,
  useStripeCheckout,
} from '@/features/payments/useStripeCheckout';
import { useProducts } from '@/features/products/useProducts';
import { checkoutApi } from '@/services/api';
import { queryKeys } from '@/services/api/queryKeys';
import { parseApiError } from '@/services/http/errorParser';
import type { Address, CheckoutPreviewResponse, Order } from '@/types';
import { cn } from '@/utils/cn';
import { getProductTitle } from '@/utils/catalogDisplay';
import { getPrimaryProductImage } from '@/utils/product';

type Step = 1 | 2 | 3;

export function CheckoutPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const { cartLines, isLoading: cartLoading } = useCart(true);
  const { data: catalogProducts } = useProducts();
  const addressesQuery = useAddresses(true);
  const resendVerification = useResendVerification();
  const { startStripeSession, isRedirecting, errorMessage: stripeError } = useStripeCheckout();

  const [step, setStep] = useState<Step>(1);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [previewData, setPreviewData] = useState<CheckoutPreviewResponse | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placeOrderError, setPlaceOrderError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const addresses = addressesQuery.data ?? previewData?.addresses ?? [];

  const runPreview = useCallback(
    async (addressId: string | null, couponCode: string | null, clearCouponOnError = false) => {
      setIsPreviewLoading(true);
      setAddressError(null);
      setCouponError(null);
      setPreviewError(null);
      setNeedsVerification(false);

      try {
        const res = await checkoutApi.preview({
          address_id: addressId ?? undefined,
          coupon_code: couponCode ?? undefined,
        });
        setPreviewData(res);
        if (!addressId && res.selected_address) {
          setSelectedAddressId(res.selected_address.id);
        }
        return true;
      } catch (error) {
        const parsed = parseApiError(error);
        if (parsed.isForbidden && /verif/i.test(parsed.message)) {
          setNeedsVerification(true);
        }
        if (parsed.fieldErrors.address_id?.[0]) {
          setAddressError(parsed.fieldErrors.address_id[0]);
        }
        if (parsed.fieldErrors.coupon_code?.[0]) {
          setCouponError(parsed.fieldErrors.coupon_code[0]);
          if (clearCouponOnError) {
            setAppliedCoupon(null);
          }
        }
        if (!parsed.fieldErrors.address_id && !parsed.fieldErrors.coupon_code) {
          setPreviewError(parsed.message);
        }
        return false;
      } finally {
        setIsPreviewLoading(false);
      }
    },
    []
  );

  // Initial checkout preview load when cart has items
  useEffect(() => {
    if (cartLines.length > 0 && !createdOrder) {
      runPreview(selectedAddressId, appliedCoupon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartLines.length, selectedAddressId, appliedCoupon]);

  const handleApplyCoupon = async () => {
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setCouponInput(normalized);
    const ok = await runPreview(selectedAddressId, normalized, true);
    if (ok) {
      setAppliedCoupon(normalized);
      toast.success('Coupon applied', `Code ${normalized} applied to your order.`);
    }
  };

  const handleClearCoupon = () => {
    setCouponInput('');
    setAppliedCoupon(null);
    setCouponError(null);
  };

  const handlePlaceOrderAndPay = async () => {
    if (createdOrder) {
      await startStripeSession(createdOrder.id);
      return;
    }

    if (!selectedAddressId) {
      setAddressError('Please select or add a shipping address before placing your order.');
      setStep(2);
      return;
    }

    setIsPlacingOrder(true);
    setPlaceOrderError(null);
    setNeedsVerification(false);

    try {
      const orderRes = await checkoutApi.placeOrder({
        address_id: selectedAddressId,
        coupon_code: appliedCoupon ?? undefined,
      });

      const order = orderRes.order;
      setCreatedOrder(order);
      saveLastCheckoutOrderId(order.id);
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders.all(1) });

      await startStripeSession(order.id);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.isForbidden && /verif/i.test(parsed.message)) {
        setNeedsVerification(true);
      }
      if (parsed.fieldErrors.address_id?.[0]) {
        setAddressError(parsed.fieldErrors.address_id[0]);
        setStep(2);
      } else if (parsed.fieldErrors.coupon_code?.[0]) {
        setCouponError(parsed.fieldErrors.coupon_code[0]);
      } else {
        setPlaceOrderError(parsed.message);
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleAddressCreated = (address: Address) => {
    setSelectedAddressId(address.id);
    setAddressError(null);
  };

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-12 w-56" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-[24px] lg:col-span-8" />
          <Skeleton className="h-72 rounded-[24px] lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (cartLines.length === 0 && !createdOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your bag is empty."
          description="Add products to your shopping bag before starting checkout."
          action={
            <Link to="/products" className={buttonStyles({ variant: 'secondary', pill: true })}>
              Browse Products
            </Link>
          }
        />
      </div>
    );
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? null;
  const fallbackSubtotal = cartLines.reduce((sum, l) => sum + l.unit_price * l.quantity, 0);
  const subtotal = previewData?.subtotal ?? fallbackSubtotal;
  const shippingCost = addressError ? 0 : (previewData?.shipping_cost ?? 0);
  const discount = previewData?.discount ?? 0;
  const total = previewData?.total ?? Math.max(0, subtotal + shippingCost - discount);
  const isBusy = isPlacingOrder || isRedirecting;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 pb-20 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Checkout"
        title="Complete your order."
        description="Confirm your bag, select your delivery city, and pay securely via Stripe."
        actions={
          <Link
            to="/cart"
            className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bag</span>
          </Link>
        }
      />

      {/* Apple Segmented Stepper */}
      <ol
        className="grid gap-2.5 rounded-[20px] bg-[#F5F5F7] p-2 sm:grid-cols-3"
        aria-label="Checkout steps"
      >
        {[
          { num: 1 as Step, title: 'Review Cart' },
          { num: 2 as Step, title: 'Shipping Address' },
          { num: 3 as Step, title: 'Confirm & Pay' },
        ].map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <li key={item.num}>
              <button
                type="button"
                disabled={Boolean(createdOrder)}
                onClick={() => setStep(item.num)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-[14px] px-4 py-3 text-left text-[14px] font-medium transition-all duration-150',
                  isCurrent
                    ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : isDone
                      ? 'text-[#1D8348] hover:bg-white/60'
                      : 'text-[#6E6E73] hover:bg-white/50 hover:text-[#1D1D1F]'
                )}
              >
                {isDone ? (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EBF9F0] text-[#1D8348]">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                ) : (
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums',
                      isCurrent
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-black/[0.06] text-[#6E6E73]'
                    )}
                  >
                    {item.num}
                  </span>
                )}
                <span>{item.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {createdOrder && (
        <Alert
          variant="info"
          title={`Order #${createdOrder.id.slice(0, 8)} created and inventory reserved`}
        >
          Your order is saved with status <strong>pending payment</strong>. Complete Stripe payment
          below to finalize it.
        </Alert>
      )}

      {(placeOrderError || stripeError || previewError) && (
        <Alert
          variant="error"
          title="Checkout notice"
          action={
            needsVerification ? (
              <Button
                variant="outline"
                size="sm"
                pill
                isLoading={resendVerification.isPending}
                leftIcon={<MailCheck className="h-3.5 w-3.5" />}
                onClick={() => resendVerification.mutate()}
              >
                Resend Verification
              </Button>
            ) : undefined
          }
        >
          {placeOrderError || stripeError || previewError}
        </Alert>
      )}

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Steps Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Step 1: Cart Review */}
          {step === 1 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Cart Items ({cartLines.length})</CardTitle>
                <Link to="/cart" className="text-[13px] font-medium text-[#0071E3] hover:underline">
                  Edit bag
                </Link>
              </CardHeader>
              <CardContent className="divide-y divide-black/[0.06]">
                {cartLines.map((line) => {
                  const enriched =
                    catalogProducts?.find((p) => p.id === line.product_id) ?? line.product;
                  const img = getPrimaryProductImage(enriched);
                  const productTitle = enriched ? getProductTitle(enriched) : 'Product';
                  return (
                    <div key={line.id} className="flex items-center justify-between gap-4 py-4">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[#F5F5F7] p-2">
                          {img ? (
                            <img
                              src={img.image_url}
                              alt={productTitle}
                              className="max-h-full max-w-full object-contain mix-blend-multiply"
                            />
                          ) : (
                            <ShoppingBag className="h-5 w-5 text-[#C5C5CA]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold text-[#1D1D1F]">
                            {productTitle}
                          </p>
                          <p className="mt-0.5 text-[13px] text-[#6E6E73]">
                            Qty {line.quantity} &times;{' '}
                            <MoneyDisplay amountInCentimes={line.unit_price} />
                          </p>
                        </div>
                      </div>
                      <MoneyDisplay
                        amountInCentimes={line.unit_price * line.quantity}
                        className="shrink-0 text-[15px] font-semibold text-[#1D1D1F]"
                      />
                    </div>
                  );
                })}
                <div className="flex justify-end pt-5">
                  <Button
                    variant="secondary"
                    size="lg"
                    pill
                    onClick={() => setStep(2)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Continue to Shipping
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Shipping Address */}
          {step === 2 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#0071E3]" />
                  Select Shipping Address
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  pill
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setAddressModalOpen(true)}
                >
                  New Address
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                {addressError && (
                  <Alert variant="error" title="Shipping unavailable">
                    {addressError}
                  </Alert>
                )}

                {addressesQuery.isLoading ? (
                  <Skeleton className="h-36 w-full rounded-[18px]" />
                ) : addressesQuery.isError ? (
                  <ErrorState
                    title="Could not load addresses"
                    error={addressesQuery.error}
                    onRetry={() => addressesQuery.refetch()}
                  />
                ) : addresses.length === 0 ? (
                  <EmptyState
                    icon={<MapPin className="h-5 w-5" />}
                    title="No shipping addresses"
                    description="Add a shipping address to calculate delivery cost and continue."
                    action={
                      <Button variant="secondary" pill onClick={() => setAddressModalOpen(true)}>
                        Add Shipping Address
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {addresses.map((address) => {
                      const isSelected = selectedAddressId === address.id;
                      return (
                        <button
                          key={address.id}
                          type="button"
                          onClick={() => setSelectedAddressId(address.id)}
                          className={cn(
                            'relative rounded-[18px] border p-4 text-left transition-all duration-150',
                            isSelected
                              ? 'border-[#0071E3] bg-[#F5F9FF] ring-[3px] ring-[#0071E3]/15'
                              : 'border-black/[0.08] bg-white hover:border-black/20'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[15px] font-semibold text-[#1D1D1F]">
                              {address.full_name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {address.is_default && <Badge variant="success">Default</Badge>}
                              <span
                                className={cn(
                                  'flex h-5 w-5 items-center justify-center rounded-full border transition-colors',
                                  isSelected
                                    ? 'border-[#0071E3] bg-[#0071E3] text-white'
                                    : 'border-[#D2D2D7] bg-white'
                                )}
                              >
                                {isSelected && <Check className="h-3 w-3" />}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 text-[13px] text-[#424245]">
                            {address.address_line}
                          </p>
                          <p className="text-[13px] text-[#6E6E73]">
                            {address.city}
                            {address.postal_code ? `, ${address.postal_code}` : ''} &middot;{' '}
                            {address.country}
                          </p>
                          <p className="mt-1.5 text-[12px] text-[#86868B]">{address.phone}</p>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-black/[0.06] pt-5">
                  <Button
                    variant="outline"
                    pill
                    onClick={() => setStep(1)}
                    leftIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    Back
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    pill
                    disabled={!selectedAddressId || Boolean(addressError) || isPreviewLoading}
                    onClick={() => setStep(3)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Continue to Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Coupon & Payment */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Review &amp; Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {addressError && (
                  <Alert variant="error" title="Shipping unavailable">
                    {addressError}
                  </Alert>
                )}

                {selectedAddress && (
                  <div className="flex items-start justify-between gap-4 rounded-[18px] bg-[#F5F5F7] p-5">
                    <div className="space-y-1 text-[14px]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
                        Delivering To
                      </p>
                      <p className="font-semibold text-[#1D1D1F]">{selectedAddress.full_name}</p>
                      <p className="text-[#424245]">
                        {selectedAddress.address_line}, {selectedAddress.city},{' '}
                        {selectedAddress.country}
                      </p>
                      <p className="text-[12px] text-[#6E6E73]">{selectedAddress.phone}</p>
                    </div>
                    {!createdOrder && (
                      <Button variant="ghost" size="sm" pill onClick={() => setStep(2)}>
                        Change
                      </Button>
                    )}
                  </div>
                )}

                {/* Promo Coupon */}
                {!createdOrder && (
                  <div className="space-y-2.5 rounded-[18px] border border-black/[0.07] p-5">
                    <label className="flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F]">
                      <Tag className="h-4 w-4 text-[#0071E3]" />
                      Promo Coupon
                    </label>
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <Input
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value);
                            if (couponError) setCouponError(null);
                          }}
                          placeholder="Enter coupon code (e.g. SAVE10)"
                          error={couponError ?? undefined}
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="md"
                        className="h-11"
                        onClick={handleApplyCoupon}
                        isLoading={isPreviewLoading}
                      >
                        Apply
                      </Button>
                      {appliedCoupon && (
                        <Button
                          variant="ghost"
                          className="h-11 px-3"
                          onClick={handleClearCoupon}
                          aria-label="Remove coupon"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {appliedCoupon && !couponError && (
                      <p className="text-[12px] font-medium text-[#1D8348]">
                        Coupon <strong>{appliedCoupon}</strong> applied.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-5">
                  {!createdOrder ? (
                    <Button
                      variant="outline"
                      pill
                      onClick={() => setStep(2)}
                      disabled={isBusy}
                      leftIcon={<ArrowLeft className="h-4 w-4" />}
                    >
                      Back
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button
                    variant="secondary"
                    size="lg"
                    pill
                    isLoading={isBusy}
                    disabled={
                      isPreviewLoading ||
                      (!createdOrder && (!selectedAddressId || Boolean(addressError)))
                    }
                    onClick={handlePlaceOrderAndPay}
                    leftIcon={<CreditCard className="h-4 w-4" />}
                  >
                    {createdOrder ? 'Retry Stripe Payment' : 'Place Order & Pay with Stripe'}
                  </Button>
                </div>

                <p className="flex items-center gap-2 text-[12px] text-[#86868B]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    Final order status is confirmed authoritatively by the Stripe webhook after payment.
                  </span>
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-4">
          <Card surface="tinted" className="sticky top-20 p-2">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-[14px]">
              <div className="flex justify-between text-[#6E6E73]">
                <span>Items ({cartLines.reduce((sum, l) => sum + l.quantity, 0)})</span>
                <MoneyDisplay amountInCentimes={subtotal} className="font-medium text-[#1D1D1F]" />
              </div>

              <div className="flex justify-between text-[#6E6E73]">
                <span>Shipping</span>
                {isPreviewLoading ? (
                  <span className="text-[#86868B]">Calculating...</span>
                ) : addressError ? (
                  <span className="font-medium text-[#D70015]">Unavailable</span>
                ) : selectedAddressId ? (
                  <MoneyDisplay
                    amountInCentimes={shippingCost}
                    className="font-medium text-[#1D1D1F]"
                  />
                ) : (
                  <span className="text-[#86868B]">Select address</span>
                )}
              </div>

              {discount > 0 && (
                <div className="flex justify-between font-medium text-[#1D8348]">
                  <span>Discount {appliedCoupon ? `(${appliedCoupon})` : ''}</span>
                  <span>
                    -<MoneyDisplay amountInCentimes={discount} />
                  </span>
                </div>
              )}

              <div className="flex justify-between border-t border-black/[0.08] pt-4 text-[17px] font-semibold text-[#1D1D1F]">
                <span>Total</span>
                <MoneyDisplay amountInCentimes={total} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AddressFormModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSaved={handleAddressCreated}
      />
    </div>
  );
}
