import { useState } from 'react';
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { VeranLogo } from '@/components/brand/VeranLogo';
import { Button, buttonStyles, Drawer } from '@/components/ui';
import { useLogout } from '@/features/auth/useAuth';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package, end: false },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree, end: false },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes, end: false },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, end: false },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag, end: false },
  { to: '/admin/shipping-prices', label: 'Shipping Prices', icon: Truck, end: false },
];

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  const currentSection =
    adminLinks.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    )?.label ?? 'Admin Console';

  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || 'A'
    : 'A';

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/login');
  };

  const renderLinks = (onClick?: () => void) => (
    <nav className="space-y-1" aria-label="Admin navigation">
      {adminLinks.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClick}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[14px] font-medium transition-all duration-150',
                isActive
                  ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                  : 'text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F]'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-[17px] w-[17px] transition-colors',
                    isActive ? 'text-[#0071E3]' : 'text-[#86868B] group-hover:text-[#1D1D1F]'
                  )}
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#FBFBFD] text-[#1D1D1F]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-black/[0.06] bg-[#F5F5F7] lg:flex">
        <div className="flex h-16 items-center gap-3 px-5">
          <VeranLogo variant="monogram" size="md" className="text-[#1D1D1F]" />
          <div className="space-y-0.5">
            <VeranLogo variant="wordmark" size="sm" className="text-[#1D1D1F]" />
            <p className="text-[11px] font-medium text-[#86868B]">Admin Console</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">{renderLinks()}</div>

        <div className="space-y-1.5 border-t border-black/[0.06] p-3">
          <Link
            to="/"
            className={buttonStyles({
              variant: 'outline',
              size: 'sm',
              className: 'w-full justify-start border-black/[0.08] bg-white',
            })}
          >
            <Store className="h-4 w-4 text-[#6E6E73]" />
            <span>View Storefront</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-[#D70015] hover:bg-[#FFF0F0] hover:text-[#D70015]"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={handleLogout}
          >
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/[0.06] bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-[14px]">
              <span className="hidden text-[#86868B] sm:inline">Console</span>
              <span className="hidden text-[#D2D2D7] sm:inline">/</span>
              <span className="font-semibold text-[#1D1D1F]">{currentSection}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2.5 rounded-full bg-[#F5F5F7] py-1 pr-3.5 pl-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D1D1F] text-[11px] font-semibold text-white">
                  {initials}
                </span>
                <div className="hidden text-left sm:block">
                  <p className="text-[12px] font-semibold leading-tight text-[#1D1D1F]">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-[11px] leading-tight text-[#6E6E73]">{user.email}</p>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <Drawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        position="left"
        title="Admin Console"
      >
        <div className="space-y-6">
          {renderLinks(() => setMobileOpen(false))}
          <div className="space-y-2 border-t border-black/[0.06] pt-4">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={buttonStyles({ variant: 'outline', pill: true, className: 'w-full' })}
            >
              <Store className="h-4 w-4" />
              <span>View Storefront</span>
            </Link>
            <Button
              variant="ghost"
              pill
              className="w-full text-[#D70015] hover:bg-[#FFF0F0]"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={handleLogout}
            >
              Sign out
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
