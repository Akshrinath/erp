import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import useApi from '../hooks/useApi';

import { Item, Customer } from '../types';
import Modal from '../components/Modal';
import PrintModal from '../components/PrintModal';
import SaleInvoice from '../components/SaleInvoice';

const SalePage = () => {
  const { user } = useAuth();
  const { get, post, put, del } = useApi();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<number | null>(null);
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const [sale, setSale] = useState({ customer_id: '', total: 0 });
  const [saleItems, setSaleItems] = useState([{ item_id: '', qty: 1, price: 0 }]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);

  const { data: salesData } = useQuery({ 
    queryKey: ['sales'], 
    queryFn: () => get('/v1/sales').then(res => res.data),
    enabled: !!user 
  });

  const saleMutation = useMutation({
    mutationFn: () => {
      const validItems = saleItems.map(item => ({
        item_id: parseInt(item.item_id),
        qty: item.qty,
        price: item.price
      })).filter(item => item.item_id && item.qty > 0);
      const payload = {
        customer_id: parseInt(sale.customer_id),
        total: sale.total,
        items: validItems
      };
      if (editingSaleId) {
        return put(`/v1/sales/${editingSaleId}`, payload);
      }
      return post('/v1/sales', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      setShowModal(false);
      setEditingSaleId(null);
      setSale({ customer_id: '', total: 0 });
      setSaleItems([{ item_id: '', qty: 1, price: 0 }]);
    }
  });

  const deleteSaleMutation = useMutation({
    mutationFn: (id: number) => del(`/v1/sales/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sales'] })
  });

  useEffect(() => {
    if (!user) return;
    get('/v1/customers').then(res => setCustomers(res.data));
    get('/v1/items').then(res => setItems(res.data));
  }, [user]);

  useEffect(() => {
    if (editingSaleId) {
      get(`/v1/sales/${editingSaleId}`).then(res => {
        const data = res.data;
        setSale({ customer_id: data.sale.customer_id.toString(), total: data.sale.total });
        setSaleItems(data.items.map((item: any) => ({
          item_id: item.item_id.toString(),
          qty: item.qty,
          price: item.price
        })));
      });
    }
  }, [editingSaleId]);

  const handleAddItem = () => {
    setSaleItems([...saleItems, { item_id: '', qty: 1, price: 0 }]);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...saleItems];
    if (field === 'item_id') {
      const selectedItem = items.find(item => item.id === parseInt(value));
      newItems[index] = { ...newItems[index], item_id: value, price: selectedItem?.price || 0 };
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    setSaleItems(newItems);
    
    const total = newItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
    setSale(prev => ({ ...prev, total }));
  };

  const handleSubmit = () => {
    saleMutation.mutate();
  };

  const handleNewSale = () => {
    setEditingSaleId(null);
    setSale({ customer_id: '', total: 0 });
    setSaleItems([{ item_id: '', qty: 1, price: 0 }]);
    setShowModal(true);
  };

  const handleEditSale = (sale: any) => {
    setEditingSaleId(sale.id);
    setShowModal(true);
  };

  const handleViewInvoice = async (sale: any) => {
    try {
      const response = await get(`/v1/sales/${sale.id}`);
      setSelectedSale(response.data);
      setShowInvoiceModal(true);
    } catch (error) {
      console.error('Error loading invoice:', error);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Sales</h1>
        <button 
          onClick={handleNewSale}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
        >
          New Sale
        </button>
      </div>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {salesData?.map((sale: any) => (
                <tr key={sale.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.customer_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${sale.total.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => handleEditSale(sale)}
                      className="text-blue-600 hover:text-blue-900 mr-2"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => deleteSaleMutation.mutate(sale.id)}
                      className="text-red-600 hover:text-red-900 mr-2"
                      title="Delete"
                    >
                      🗑️
                    </button>
                    <button 
                      onClick={() => handleViewInvoice(sale)}
                      className="text-green-600 hover:text-green-900"
                      title="View Invoice"
                    >
                      👁️
                    </button>
                  </td>
                </tr>
              )) || <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No sales</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => {
        setShowModal(false);
        setEditingSaleId(null);
      }} title={editingSaleId ? 'Edit Sale' : 'New Sale'}>
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Customer</label>
            <select 
              value={sale.customer_id} 
              onChange={(e) => setSale(prev => ({ ...prev, customer_id: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Customer</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
            {saleItems.map((item, index) => (
              <div key={index} className="flex space-x-2 mb-2">
                <select 
                  value={item.item_id} 
                  onChange={(e) => handleItemChange(index, 'item_id', e.target.value)}
                  className="flex-1 p-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Item</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.stock} in stock)</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Qty"
                  value={item.qty}
                  onChange={(e) => handleItemChange(index, 'qty', parseInt(e.target.value))}
                  className="w-20 p-2 border border-gray-300 rounded-md"
                  min="1"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={item.price}
                  onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value))}
                  className="w-24 p-2 border border-gray-300 rounded-md"
                  step="0.01"
                />
                <button
                  onClick={() => setSaleItems(saleItems.filter((_, i) => i !== index))}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-md"
                >
                  Remove
                </button>
              </div>
            ))}
            <button 
              onClick={handleAddItem}
              className="text-blue-600 hover:underline text-sm"
            >
              + Add Item
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Total: ${sale.total.toFixed(2)}</label>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => {
              setShowModal(false);
              setEditingSaleId(null);
            }}
            className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={saleMutation.isPending || !sale.customer_id || saleItems.every(item => !item.item_id)}
            className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {saleMutation.isPending ? 'Saving...' : 'Save Sale'}
          </button>
        </div>
      </Modal>

      <PrintModal isOpen={showInvoiceModal} onClose={() => setShowInvoiceModal(false)} title="Sales Invoice">
        {selectedSale && (
          <SaleInvoice 
            id={selectedSale.sale?.id || selectedSale.id || 0}
            date={selectedSale.sale?.date || selectedSale.date || ''}
            customerName={selectedSale.sale?.customer_name || selectedSale.customer_name || ''}
            items={selectedSale.items.map((item: any) => ({
              item_id: item.item_id,
              name: item.item_name || 'Item',
              qty: item.qty,
              price: item.price
            })) || []}
            total={selectedSale.sale?.total || selectedSale.total || 0}
          />
        )}
      </PrintModal>
    </div>
  );
};

export default SalePage;
