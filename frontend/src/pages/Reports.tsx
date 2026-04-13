// import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, TrendingUp, DollarSign, PackageCheck } from 'lucide-react';

const ReportsPage = () => {
  const { user } = useAuth();

  if (!user) return null;

  const stats = [
    { title: 'Total Sales', value: '₹1,25,450', change: '+12%', icon: DollarSign, color: 'from-blue-500 to-blue-600' },
    { title: 'Total Purchases', value: '₹98,230', change: '+8%', icon: DollarSign, color: 'from-green-500 to-green-600' },
    { title: 'Stock Value', value: '₹4,52,780', change: '+3%', icon: PackageCheck, color: 'from-purple-500 to-purple-600' },
    { title: 'Profit Margin', value: '28.5%', change: '+2.3%', icon: TrendingUp, color: 'from-emerald-500 to-emerald-600' }
  ];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div className={`p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center">
              <span className={`text-sm font-semibold ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {stat.change}
              </span>
              <span className="ml-1 text-xs text-gray-500">from last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Report */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Sales Report</h3>
            <select className="border border-gray-300 rounded-lg px-4 py-2">
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>Last year</option>
            </select>
          </div>
          <div className="h-80 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold">Sales Chart Coming Soon</p>
              <p className="text-sm">Full analytics dashboard under development</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Reports</h3>
          <button className="w-full flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <DollarSign className="w-5 h-5 text-blue-500" />
            <span>Sales Summary</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <PackageCheck className="w-5 h-5 text-green-500" />
            <span>Stock Report</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            <span>Profit/Loss</span>
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-8 bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
        </div>
        <div className="divide-y divide-gray-200">
          <div className="px-6 py-4 hover:bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900">Sale #123</p>
                <p className="text-sm text-gray-500">Customer ABC - 5 items</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-600">₹12,500</p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-4 hover:bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900">Purchase #456</p>
                <p className="text-sm text-gray-500">Supplier XYZ - 20 items</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">₹8,250</p>
                <p className="text-xs text-gray-500">1 day ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

