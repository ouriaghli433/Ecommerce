import { CheckCircle2, ChevronRight, Mail, MapPin, Package, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '@/components/common';
import {
  Alert,
  Badge,
  Button,
  buttonStyles,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/components/ui';
import { useMe, useResendVerification } from '@/features/auth/useAuth';
import { formatDate } from '@/utils/format';

export function AccountProfilePage() {
  const meQuery = useMe();
  const resendVerification = useResendVerification();
  const user = meQuery.data;

  if (meQuery.isLoading) {
    return <Skeleton className="h-72 w-full rounded-[24px]" />;
  }

  if (meQuery.isError) {
    return (
      <ErrorState
        title="Could not load profile"
        error={meQuery.error}
        onRetry={() => meQuery.refetch()}
      />
    );
  }

  if (!user) return null;

  const initials =
    `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || 'U';
  const isVerified = Boolean(user.email_verified_at);

  return (
    <div className="space-y-6">
      {!isVerified && (
        <Alert
          variant="warning"
          title="Email verification pending"
          action={
            <Button
              variant="outline"
              size="sm"
              pill
              isLoading={resendVerification.isPending}
              leftIcon={<Mail className="h-3.5 w-3.5" />}
              onClick={() => resendVerification.mutate()}
            >
              Resend Link
            </Button>
          }
        >
          Verify your email address to unlock checkout and Stripe payment sessions.
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-black/[0.06] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1D1D1F] text-[18px] font-semibold text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <CardTitle className="truncate text-[20px]">
                  {user.first_name} {user.last_name}
                </CardTitle>
                <p className="mt-0.5 truncate text-[13px] text-[#6E6E73]">{user.email}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isVerified ? (
                <Badge variant="success" dot>
                  Verified
                </Badge>
              ) : (
                <Badge variant="warning" dot>
                  Unverified
                </Badge>
              )}
              <Badge variant={user.role === 'admin' ? 'primary' : 'info'} className="capitalize">
                {user.role ?? 'customer'}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          <dl className="grid gap-3.5 sm:grid-cols-2">
            <div className="rounded-[16px] bg-[#F5F5F7] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                Full Name
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-[#1D1D1F]">
                {user.first_name} {user.last_name}
              </dd>
            </div>
            <div className="rounded-[16px] bg-[#F5F5F7] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                Email Address
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-[#1D1D1F]">
                <span className="truncate">{user.email}</span>
                {isVerified && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D8348]" aria-label="Verified" />
                )}
              </dd>
            </div>
            <div className="rounded-[16px] bg-[#F5F5F7] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                Account Role
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold capitalize text-[#1D1D1F]">
                <Shield className="h-4 w-4 shrink-0 text-[#0071E3]" />
                {user.role ?? 'customer'}
              </dd>
            </div>
            <div className="rounded-[16px] bg-[#F5F5F7] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                Member Since
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-[#1D1D1F]">
                {formatDate(user.created_at)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="transition-all hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.08)]">
          <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
                <Package className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Order History</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                  Track payments, fulfillment stages, and receipts.
                </p>
              </div>
            </div>
            <div>
              <Link
                to="/account/orders"
                className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}
              >
                <span>View Orders</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {user.role !== 'admin' && (
          <Card className="transition-all hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.08)]">
            <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0071E3]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Saved Addresses</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                    Manage delivery destinations for fast checkout.
                  </p>
                </div>
              </div>
              <div>
                <Link
                  to="/account/addresses"
                  className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}
                >
                  <span>Manage Addresses</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
