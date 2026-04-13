import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/LoginForm';
import Layout from './components/Layout';
import ItemMaster from './pages/ItemMaster';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import SalePage from './pages/Sale';
import PurchasePage from './pages/Purchase';
import InwardPage from './pages/Inward';
import OutwardPage from './pages/Outward';
import StockMaster from './pages/StockMaster';
import ReportsPage from './pages/Reports';

const ProtectedRoute = ({ children }: any) => {
  const { user, loading } = useAuth();
  console.log('ProtectedRoute user:', user);
  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  return user ? <>{children}</> : <Navigate to="/login" />;
};

const Dashboard = () => (
  <div className="min-h-screen bg-gray-100 p-8">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Dashboard</h1>
      <p className="text-xl text-gray-600">Welcome to ERP Dashboard. All sections available via sidebar.</p>
    </div>
  </div>
);

function AppContent() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/items" element={<ProtectedRoute><Layout><ItemMaster /></Layout></ProtectedRoute>} />
        <Route path="/stock-master" element={<ProtectedRoute><Layout><StockMaster /></Layout></ProtectedRoute>} />
        <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
        <Route path="/suppliers" element={<ProtectedRoute><Layout><Suppliers /></Layout></ProtectedRoute>} />
        <Route path="/sale" element={<ProtectedRoute><Layout><SalePage /></Layout></ProtectedRoute>} />
        <Route path="/purchase" element={<ProtectedRoute><Layout><PurchasePage /></Layout></ProtectedRoute>} />
        <Route path="/inward" element={<ProtectedRoute><Layout><InwardPage /></Layout></ProtectedRoute>} />
        <Route path="/outward" element={<ProtectedRoute><Layout><OutwardPage /></Layout></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Layout><ReportsPage /></Layout></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;

