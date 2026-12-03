import { LogOut, MapPin, Package, User as UserIcon } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import { Button } from '@/components/ui';
import { useLogout } from '@/features/auth/useAuth';
import { getUserRole, useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

export function AccountLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role = getUserRole(user);
  const logout = useLogout();

  const navItems = [
    { to: '/account', label: 'Profile', icon: UserIcon, end: true },
    { to: '/account/orders', label: 'Orders', icon: Package, end: false },
    ...(role === 'customer'
      ? [{ to: '/account/addresses', label: 'Addresses', icon: MapPin, end: false }]
      : []),
  ];

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 pb-20 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Account"
        title={user ? `${user.first_name} ${user.last_name}` : 'My Account'}
        description={user ? user.email : undefined}
        actions={
          <Button
            variant="outline"
            size="sm"
            pill
            isLoading={logout.isPending}
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={handleLogout}
          >
            Sign out
          </Button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Account sections"
            className="flex flex-wrap gap-1.5 rounded-[20px] bg-[#F5F5F7] p-2 lg:sticky lg:top-20 lg:flex-col"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-[14px] font-medium transition-all duration-150',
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
                          'h-4 w-4',
                          isActive ? 'text-[#0071E3]' : 'text-[#86868B]'
                        )}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <section className="lg:col-span-9">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
