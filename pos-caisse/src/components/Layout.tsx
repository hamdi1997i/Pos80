import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Package, 
  History, 
  BarChart3, 
  Settings, 
  TrendingUp,
  ShoppingCart
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navigation = [
    { name: 'Accueil', href: '/', icon: Home },
    { name: 'Produits', href: '/products', icon: Package },
    { name: 'Historique', href: '/history', icon: History },
    { name: 'Stock', href: '/stock', icon: BarChart3 },
    { name: 'Rapports', href: '/reports', icon: TrendingUp },
    { name: 'Paramètres', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between">
            <div className="flex space-x-7">
              {/* Logo */}
              <div className="flex items-center py-4">
                <ShoppingCart className="h-8 w-8 text-blue-600 mr-2" />
                <span className="font-semibold text-gray-500 text-lg">POS Caisse</span>
              </div>
              
              {/* Primary Nav */}
              <div className="hidden md:flex items-center space-x-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`py-4 px-2 text-gray-500 font-semibold hover:text-blue-500 transition duration-300 flex items-center ${
                        isActive ? 'text-blue-500 border-b-4 border-blue-500' : ''
                      }`}
                    >
                      <Icon className="h-4 w-4 mr-1" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          
          {/* Mobile menu */}
          <div className="md:hidden flex flex-wrap justify-center pb-3">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 py-2 text-sm font-medium flex items-center ${
                    isActive ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-1" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};