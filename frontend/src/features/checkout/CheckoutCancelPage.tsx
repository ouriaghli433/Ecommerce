import { CreditCard, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Button, buttonStyles, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import {
  getLastCheckoutOrderId,
  useStripeCheckout,
} from '@/features/payments/useStripeCheckout';

export function CheckoutCancelPage() {
  const lastOrderId = getLastCheckoutOrderId();
  const { startStripeSession, isRedirecting, errorMessage } = useStripeCheckout();

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Card className="overflow-hidden rounded-[28px] shadow-[0_12px_40px_-14px_rgba(0,0,0,0.08)]">
        <CardHeader className="flex flex-row items-center gap-4 border-b border-black/[0.06] bg-[#FBFBFD] py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF6E6] text-[#B25000]">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-[20px]">Checkout Cancelled</CardTitle>
            <p className="mt-0.5 text-[13px] text-[#6E6E73]">
              No payment was finalized on Stripe.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-6">
          <p className="text-[14px] leading-relaxed text-[#424245]">
            Your Stripe Checkout session was cancelled before completion. If your order reservation
            window has not expired yet, you can resume payment directly below or from your order
            details.
          </p>

          {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

          <div className="flex flex-wrap gap-3 pt-1">
            {lastOrderId && (
              <Button
                variant="secondary"
                pill
                isLoading={isRedirecting}
                leftIcon={<CreditCard className="h-4 w-4" />}
                onClick={() => startStripeSession(lastOrderId)}
              >
                Resume Payment
              </Button>
            )}
            <Link
              to="/account/orders"
              className={buttonStyles({ variant: 'primary', pill: true })}
            >
              View My Orders
            </Link>
            <Link to="/products" className={buttonStyles({ variant: 'outline', pill: true })}>
              Back to Storefront
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
