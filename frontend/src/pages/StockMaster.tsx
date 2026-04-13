import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

interface Item {
  id: number;
  name: string;
  code: string;
  unit: string;
  price: number;
  stock: number;
}

const StockMaster = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [qty, setQty] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadItems = async () => {
    try {
      const response = await api.get('/v1/items');
      setItems(response.data);
    } catch (error) {
      console.error('Error loading items:', error);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadItems();
  }, [user]);

  const handleAddStock = async () => {
    if (!selectedItem || qty <= 0) return;

    setLoading(true);
    try {
      await api.patch(`/v1/items/${selectedItem.id}/stock`, { qty });
      loadItems();
      setShowModal(false);
      setSelectedItem(null);
      setQty(0);
    } catch (error) {
      console.error('Error adding stock:', error);
    }
    setLoading(false);
  };

  const openAddStockModal = (item: Item) => {
    setSelectedItem(item);
    setQty(0);
    setShowModal(true);
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Stock Master</h1>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.code || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.stock}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => openAddStockModal(item)}
                      className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    >
                      Add Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedItem && (
          <Modal isOpen={showModal} onClose={() => {
            setShowModal(false);
            setSelectedItem(null);
            setQty(0);
          }} title={`Add Stock - ${selectedItem.name}`}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Stock</label>
                <input
                  type="number"
                  value={selectedItem.stock}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded-md bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Add Quantity *</label>
                <input
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-6">
              <button 
                onClick={() => {
                  setShowModal(false);
                  setSelectedItem(null);
                  setQty(0);
                }}
                className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddStock}
                disabled={loading || qty <= 0}
                className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Stock'}
              </button>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default StockMaster;

