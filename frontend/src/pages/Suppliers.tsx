import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

interface Supplier {
  id?: number;
  name: string;
  contact?: string;
  address?: string;
}

const Suppliers = () => {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState<Supplier>({
    name: '',
    contact: '',
    address: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSuppliers = async () => {
    try {
      console.log('Loading suppliers...');
      const response = await api.get('/v1/suppliers');
      console.log('Suppliers response:', response.data);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadSuppliers();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/v1/suppliers/${editingId}`, form);
      } else {
        await api.post('/v1/suppliers', form);
      }
      loadSuppliers();
      setShowModal(false);
      setEditingId(null);
      setIsEdit(false);
      setForm({ name: '', contact: '', address: '' });
    } catch (error) {
      console.error('Error saving supplier:', error);
    }
    setLoading(false);
  };

  const editSupplier = (supplier: Supplier) => {
    setForm(supplier);
    setEditingId(supplier.id!);
    setIsEdit(true);
    setShowModal(true);
  };

  const openAddModal = () => {
    setForm({ name: '', contact: '', address: '' });
    setEditingId(null);
    setIsEdit(false);
    setShowModal(true);
  };

  const deleteSupplier = async (id: number) => {
    if (confirm('Are you sure you want to delete this supplier?')) {
      try {
        await api.delete(`/v1/suppliers/${id}`);
        loadSuppliers();
      } catch (error) {
        console.error('Error deleting supplier:', error);
      }
    }
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Suppliers</h1>
          <button
            onClick={openAddModal}
            className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add New Supplier</span>
          </button>
        </div>

        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
            setIsEdit(false);
            setForm({ name: '', contact: '', address: '' });
          }}
          title={isEdit ? 'Edit Supplier' : 'Add New Supplier'}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Contact</label>
                <input
                  type="text"
                  value={form.contact || ''}
                  onChange={(e) => setForm({...form, contact: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Address</label>
                <textarea
                  value={form.address || ''}
                  onChange={(e) => setForm({...form, address: e.target.value})}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                {loading ? 'Saving...' : (isEdit ? 'Update Supplier' : 'Add Supplier')}
              </button>
            </div>
          </form>
        </Modal>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{supplier.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.contact || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{supplier.address || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => editSupplier(supplier)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteSupplier(supplier.id!)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {suppliers.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No suppliers found. Add your first supplier above!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Suppliers;

