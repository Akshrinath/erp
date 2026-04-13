import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import useApi from '../hooks/useApi';
import { Item, Supplier } from '../types';
import Modal from '../components/Modal';

const PurchasePage = () => {
  const { user } = useAuth();
  const api = useApi();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);

  const [purchase, setPurchase] = useState({ supplier_id: '', total: 0 });
  const [purchaseItems, setPurchaseItems] = useState([{ item_id: '', qty: 1, price: 0 }]);

  const { data: purchasesData } = useQuery({ 
    queryKey: ['purchases'], 
    queryFn: () => api.get('/v1/purchases').then(res => res.data),
    enabled: !!user 
  });

  const { data: suppliersData } = useQuery({
    queryKey: ['suppliers'],
    queryFn: () => api.get('/v1/suppliers').then(res => res.data),
    enabled: !!user
  });
  const suppliers: Supplier[] = suppliersData || [];

  const { data: itemsData } = useQuery({
    queryKey: ['items'],
    queryFn: () => api.get('/v1/items').then(res => res.data),
    enabled: !!user
  });
  const items: Item[] = itemsData || [];

  const createPurchaseMutation = useMutation({
    mutationFn: () => api.post('/v1/purchases', { 
      supplier_id: parseInt(purchase.supplier_id), 
      total: purchase.total, 
      items: purchaseItems.map(item => ({
        item_id: parseInt(item.item_id as string),
        qty: item.qty,
        price: item.price
      })).filter(item => item.item_id && item.qty > 0) 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setShowModal(false);
      setPurchase({ supplier_id: '', total: 0 });
      setPurchaseItems([{ item_id: '', qty: 1, price: 0 }]);
    }
  });

  const handleAddItem = () => {
    setPurchaseItems(prev => [...prev, { item_id: '', qty: 1, price: 0 }]);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...purchaseItems];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'item_id' && value) {
      const selectedItem = items.find(item => item.id === parseInt(value));
      newItems[index].price = selectedItem?.price || 0;
    }
    
    setPurchaseItems(newItems);
    
    const total = newItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
    setPurchase(prev => ({ ...prev, total }));
  };

  const removeItem = (index: number) => {
    setPurchaseItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!purchase.supplier_id || purchaseItems.every(item => !item.item_id)) return;
    createPurchaseMutation.mutate();
  };

  if (!user) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Purchase</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600"
        >
          New Purchase
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {purchasesData?.map((purchase: any) => (
              <tr key={purchase.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{purchase.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{purchase.supplier_name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${purchase.total.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{purchase.date}</td>
              </tr>
            )) || <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">No purchases</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Purchase">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Supplier *</label>
            <select 
              value={purchase.supplier_id} 
              onChange={(e) => setPurchase(prev => ({ ...prev, supplier_id: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Supplier</option>
              {suppliers.map(supplier => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
            <div className="space-y-3">
              {purchaseItems.map((item, index) => (
                <div key={index} className="flex space-x-3 items-end">
                  <select 
                    value={item.item_id} 
                    onChange={(e) => handleItemChange(index, 'item_id', e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Item</option>
                    {items.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Qty"
                    value={item.qty}
                    onChange={(e) => handleItemChange(index, 'qty', parseInt(e.target.value) || 1)}
                    className="w-20 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    min="1"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                    className="w-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    step="0.01"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-md border border-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button 
                type="button"
                onClick={handleAddItem}
                className="text-green-600 hover:underline text-sm font-medium"
              >
                + Add Item
              </button>
            </div>
          </div>

          <div className="text-right">
            <label className="block text-lg font-bold text-gray-900 mb-2">Total: ${purchase.total.toFixed(2)}</label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-6 border-t">
          <button 
            type="button"
            onClick={() => setShowModal(false)}
            className="px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleSubmit}
            disabled={createPurchaseMutation.isPending || !purchase.supplier_id || purchaseItems.every(item => !item.item_id)}
            className="px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 font-medium"
          >
            {createPurchaseMutation.isPending ? 'Saving...' : 'Save Purchase'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default PurchasePage;
