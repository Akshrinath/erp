import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../contexts/AuthContext';

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar />
      <div className="lg:ml-64 flex-1 transition-all duration-200 ml-0 lg:ml-64">
        <main className="min-h-screen">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default Layout;

