import { ChevronLeft } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { VeranLogo } from '@/components/brand/VeranLogo';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'VERAN';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBFBFD] text-[#1D1D1F]">
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label={`${APP_NAME} Home`}
            className="inline-flex items-center text-[#1D1D1F] transition-opacity hover:opacity-75"
          >
            <VeranLogo variant="lockup" size="md" />
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] transition-colors hover:text-[#0066CC]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-[440px]">
          <Outlet />
        </div>
      </main>

      <footer className="py-6 text-center text-[12px] text-[#86868B]">
        &copy; {new Date().getFullYear()} {APP_NAME}. Secure authentication powered by Laravel Sanctum.
      </footer>
    </div>
  );
}
