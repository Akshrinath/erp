import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  PackagePlus, 
  PackageMinus, 
  Users, 
  FileBarChart, 
  LogOut 
} from 'lucide-react';

interface SidebarProps {
  isMobileOpen: boolean;
  toggleMobileMenu: () => void;
}

const Sidebar = ({ isMobileOpen, toggleMobileMenu }: SidebarProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/sale', icon: ShoppingBag, label: 'Sale' },
    { path: '/purchase', icon: ShoppingBag, label: 'Purchase' },
    { path: '/inward', icon: PackagePlus, label: 'Inward' },
    { path: '/outward', icon: PackageMinus, label: 'Outward' },
    { path: '/customers', icon: Users, label: 'Customers' },
    { path: '/suppliers', icon: Users, label: 'Suppliers' },
    { path: '/items', icon: Package, label: 'Item Master' },
    { path: '/stock-master', icon: Package, label: 'Stock Master' },
    { path: '/reports', icon: FileBarChart, label: 'Reports' },

  ];

  return (
    <div className={`fixed left-0 top-0 h-full w-64 bg-white shadow-lg z-40 transform transition-transform duration-200 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="flex items-center justify-between p-6 border-b">
        <h2 className="text-2xl font-bold text-gray-900">ERP</h2>
        <button 
          className="lg:hidden p-2 rounded-md hover:bg-gray-100" 
          onClick={toggleMobileMenu}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <nav className="mt-8 px-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 mb-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
              onClick={toggleMobileMenu} // Toggle on menu click (mobile)
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 w-full p-6 border-t">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">{user?.username.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.username}</p>
            <p className="text-xs text-gray-500">Admin</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-4 w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

