import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/app/providers/ToastProvider';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@/components/ui';
import { applyLaravelFieldErrors } from '@/services/http/errorParser';
import { useCartStore } from '@/store/cartStore';
import { loginSchema, type LoginFormValues } from './schemas';
import { useLogin } from './useAuth';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const loginMutation = useLogin();
  const guestToken = useCartStore((s) => s.guestToken);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const from = (location.state as { from?: string } | null)?.from;

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await loginMutation.mutateAsync(values);
      toast.success('Welcome back', `Signed in as ${response.user.first_name}`);
      if (from && from.startsWith('/')) {
        navigate(from, { replace: true });
      } else if (response.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      const parsed = applyLaravelFieldErrors(error, setError);
      setServerError(parsed.message);
    }
  };

  return (
    <Card className="rounded-[28px] border-black/[0.06] p-2 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.08)]">
      <CardHeader className="space-y-1.5 pb-4 text-center">
        <CardTitle className="text-[26px] font-semibold tracking-[-0.025em]">
          Sign in to your account
        </CardTitle>
        <CardDescription className="text-[14px]">
          Access your orders, saved addresses, and seamless checkout.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {guestToken && (
          <Alert variant="info">
            Your guest bag will be merged into your account automatically when you sign in.
          </Alert>
        )}

        {serverError && (
          <Alert variant="error" title="Sign in failed">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-[#86868B] transition-colors hover:text-[#1D1D1F]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            {...register('password')}
          />

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            pill
            className="mt-2 w-full"
            isLoading={loginMutation.isPending}
            leftIcon={<LogIn className="h-4 w-4" />}
          >
            Sign in
          </Button>
        </form>

        <p className="pt-2 text-center text-[14px] text-[#6E6E73]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-medium text-[#0071E3] hover:underline"
          >
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
