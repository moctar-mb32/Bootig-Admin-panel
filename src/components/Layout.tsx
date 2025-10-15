import { ReactNode } from 'react';
import { LayoutDashboard, Store, Package, ShoppingBag, Users, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

type LayoutProps = {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
};

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
    { name: 'Users', icon: Users, page: 'users' },
    { name: 'Sellers', icon: Store, page: 'sellers' },
    { name: 'Products', icon: Package, page: 'products' },
    { name: 'Orders', icon: ShoppingBag, page: 'orders' },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="lg:flex lg:h-screen">
        <aside className={`
          fixed inset-y-0 left-0 z-50 w-72 bg-black transform transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-8 py-8 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white flex items-center justify-center">
                  <Store className="w-7 h-7 text-black" />
                </div>
                <div>
                  <h1 className="text-white font-bold text-xl tracking-tight">BOOTIG</h1>
                  <p className="text-zinc-500 text-xs uppercase tracking-wider">Admin</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 px-6 py-8 space-y-1 overflow-y-auto">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.page;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      onNavigate(item.page);
                      setMobileMenuOpen(false);
                    }}
                    className={`
                      w-full flex items-center gap-4 px-5 py-4 transition-all duration-200
                      ${isActive
                        ? 'bg-white text-black'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium tracking-wide text-sm uppercase">{item.name}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-6 border-t border-zinc-800">
              <div className="bg-zinc-900 p-5 mb-4">
                <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Account</div>
                <div className="text-white font-medium truncate text-sm">{profile?.email}</div>
                <div className="text-xs text-zinc-500 mt-1.5 uppercase tracking-wide">{profile?.role}</div>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-3 px-5 py-4 bg-white text-black hover:bg-zinc-100 transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium text-sm uppercase tracking-wide">Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto bg-neutral-50">
          <div className="lg:hidden bg-white border-b border-neutral-200 px-6 py-5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="text-black hover:text-neutral-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 lg:p-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
