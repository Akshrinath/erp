import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import useApi from '../hooks/useApi';
import Modal from '../components/Modal';

interface InwardRecord {
  id: number;
  item_name: string;
  qty: number;
  date: string;
  notes: string;
}

interface Item {
  id: number;
  name: string;
  stock: number;
}

const InwardPage = () => {
  const { user } = useAuth();
  const api = useApi();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ item_id: '', qty: 1, notes: '' });

  const { data: recordsData, refetch: refetchRecords } = useQuery({
    queryKey: ['inwards'],
    queryFn: () => api.get('/v1/inwards').then(res => res.data),
    enabled: !!user 
  });
  const records: InwardRecord[] = recordsData || [];

  const { data: itemsData } = useQuery({
    queryKey: ['items'],
    queryFn: () => api.get('/v1/items').then(res => res.data),
    enabled: !!user 
  });
  const items: Item[] = itemsData || [];

  const crudMutation = useMutation({
    mutationFn: (data: any) => editingId 
      ? api.put(`/v1/inwards/${editingId}`, data)
      : api.post('/v1/inwards', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inwards'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setShowModal(false);
      setEditingId(null);
      setForm({ item_id: '', qty: 1, notes: '' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/v1/inwards/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inwards'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    }
  });

  const editInward = (record: InwardRecord) => {
    const itemMatch = items.find(item => item.name === record.item_name);
    setForm({ item_id: itemMatch?.id?.toString() || '', qty: record.qty, notes: record.notes });
    setEditingId(record.id);
    setShowModal(true);
  };

  const openAddModal = () => {
    setForm({ item_id: '', qty: 1, notes: '' });
    setEditingId(null);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    crudMutation.mutate(form);
  };

  const handleDelete = (id: number) => {
    if (confirm('Delete this inward? Stock will be adjusted.')) {
      deleteMutation.mutate(id);
    }
  };

  if (!user) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Stock Inward</h1>
          <button
            onClick={openAddModal}
            className="bg-green-500 text-white px-8 py-3 rounded-xl hover:bg-green-600 shadow-lg font-semibold flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span>Add Inward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Today:</span>
                  <span className="font-bold text-green-600">+156</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">This Month:</span>
                  <span className="font-bold text-green-600">+1,245</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 border-b bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900">Recent Inwards</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Notes</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {records.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{record.item_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-3 py-1 text-sm font-semibold bg-green-100 text-green-800 rounded-full">
                            +{record.qty}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.date}</td>
                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{record.notes}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => editInward(record)}
                            className="text-indigo-600 hover:text-indigo-900 px-2 py-1 rounded"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="text-red-600 hover:text-red-900 px-2 py-1 rounded"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {records.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                          No inward records yet. Add your first entry above!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <Modal isOpen={showModal} onClose={() => {
          setShowModal(false);
          setEditingId(null);
          setForm({ item_id: '', qty: 1, notes: '' });
        }} title={editingId ? 'Edit Inward' : 'Add Stock Inward'}>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Select Item *</label>
              <select
                value={form.item_id}
                onChange={(e) => setForm({ ...form, item_id: e.target.value })}
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Choose item...</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id.toString()}>
                    {item.name} (Stock: {item.stock})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Quantity *</label>
              <input
                type="number"
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: parseInt(e.target.value) || 1 })}
                min="1"
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Notes (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-vertical"
                placeholder="Additional notes..."
              />
            </div>
            <div className="flex space-x-4 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={crudMutation.isPending}
                className="flex-1 px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 font-semibold shadow-lg"
              >
                {crudMutation.isPending ? 'Saving...' : (editingId ? 'Update' : 'Add Inward')}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default InwardPage;
