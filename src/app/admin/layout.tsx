'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  ShoppingBag,
  TicketPercent,
  FileText,
  Settings,
  LogOut,
  ExternalLink,
  Shield,
  Menu,
  X,
  BellRing,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // If on /admin/login, don't show the dashboard shell
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setIsAuthenticated(true);
      return;
    }

    // Check auth cookie or token
    const cookies = document.cookie;
    const hasAuth = cookies.includes('kairo_admin_auth=');
    if (!hasAuth) {
      router.push('/admin/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    document.cookie = 'kairo_admin_auth=; Max-Age=0; path=/;';
    router.push('/admin/login');
  };

  if (isLoginPage) {
    return <div className="min-h-screen bg-[#08080a]">{children}</div>;
  }

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#08080a] flex items-center justify-center text-brand-gold">
        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Bestellungen', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Gerichte / Produkte', href: '/admin/products', icon: UtensilsCrossed },
    { label: 'Kategorien', href: '/admin/categories', icon: Layers },
    { label: 'Gutscheine / Rabatte', href: '/admin/coupons', icon: TicketPercent },
    { label: 'Nachrichten & VIP', href: '/admin/messages', icon: BellRing },
    { label: 'Website-Inhalte', href: '/admin/content', icon: FileText },
    { label: 'Einstellungen', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#09090d] text-gray-200 flex flex-col md:flex-row">
      
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#121218] border-b border-white/10 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-gold" />
          <span className="font-serif font-bold text-white tracking-wider">KALKAN ADMIN</span>
        </div>
        <button
          onClick={() => setMobileSidebar(!mobileSidebar)}
          className="p-2 text-gray-300 hover:text-white"
        >
          {mobileSidebar ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        className={`${
          mobileSidebar ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-[#0e0e13] border-r border-white/10 flex-shrink-0 flex flex-col justify-between p-5 sticky top-0 md:h-screen z-30`}
      >
        <div className="space-y-6">
          {/* Brand Logo in Admin */}
          <div className="hidden md:flex items-center justify-between pb-4 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-brand-gold text-black flex items-center justify-center font-serif font-bold text-sm shadow-gold">
                KF
              </div>
              <div>
                <div className="font-serif font-bold text-white tracking-wider text-sm">
                  Kalkan Restaurant
                </div>
                <div className="text-[10px] text-brand-gold uppercase tracking-widest font-mono">
                  Admin Panel
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebar(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-gold text-black shadow-gold font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-400 hover:text-brand-gold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Website öffnen</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-brand-red hover:bg-brand-red/10 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Abmelden</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10 overflow-y-auto max-w-7xl">
        {children}
      </main>
    </div>
  );
}

