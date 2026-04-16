import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from './Sidebar';

// interface SidebarProps {
//   isMobileOpen: boolean;
//   toggleMobileMenu: () => void;
// }

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        closeMobileMenu();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) return null;

  return (
    <>
      {/* Mobile Header with Toggle Button - Left Side */}
      <div className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 lg:hidden p-4 border-b">
        <div className="flex items-center justify-start space-x-4">
          <button
            onClick={toggleMobileMenu}
            className="p-2 rounded-md hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {isMobileOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
          <h1 className="text-xl font-bold text-gray-900">ERP</h1>
        </div>
      </div>

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}
      <div className="h-screen flex overflow-hidden">
        <Sidebar isMobileOpen={isMobileOpen} toggleMobileMenu={toggleMobileMenu} />
        <div className="flex-1 transition-all duration-200 lg:ml-64 overflow-hidden h-screen">
          <main className="h-full overflow-y-auto">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </>
  );
};

export default Layout;

