import React from 'react';

interface PurchaseInvoiceItem {
  item_id: number;
  name: string;
  qty: number;
  price: number;
}

interface PurchaseInvoiceProps {
  id: number;
  date: string;
  supplierName: string;
  supplierContact?: string;
  supplierAddress?: string;
  items: PurchaseInvoiceItem[];
  total: number;
  companyName?: string;
  companyAddress?: string;
  companyPhone?: string;
}

const PurchaseInvoice: React.FC<PurchaseInvoiceProps> = ({
  id,
  date,
  supplierName,
  supplierContact,
  supplierAddress,
  items,
  total,
  companyName = "ERP Solutions",
  companyAddress = "123 Business Street, City, State 12345",
  companyPhone = "(555) 123-4567"
}) => {
  const subTotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const tax = subTotal * 0.1; // 10% tax
  const grandTotal = total; // Backend calculated

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 shadow-lg print:p-1 print:shadow-none print:bg-white">
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            body * { visibility: hidden; }
            .print-invoice, .print-invoice * { visibility: visible; }
            .print-invoice { position: absolute; left: 0; top: 0; }
            @page { margin: 0.5in; size: A4; }
            .print-hidden { display: none !important; }
          }
          @media screen {
            .print-only { display: none; }
          }
        `
      }} />
      
      <div className="print-invoice">
        {/* Header */}
        <div className="flex justify-between items-start mb-8 border-b pb-8 print:border-b-2 print:pb-12">
          <div>
            <h1 className="text-4xl font-black text-green-900 tracking-tight">PURCHASE ORDER</h1>
            <p className="text-2xl font-bold text-gray-700 mt-2">PO #{id.toString().padStart(6, '0')}</p>
            <p className="text-lg text-gray-600 mt-1">Date: {new Date(date).toLocaleDateString('en-US', { 
              year: 'numeric', month: 'long', day: 'numeric' 
            })}</p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-bold text-gray-900">{companyName}</h2>
            <p className="text-xl font-semibold text-gray-700 mt-1">{companyAddress}</p>
            <p className="text-lg text-gray-600">Phone: {companyPhone}</p>
          </div>
        </div>

        {/* Supplier Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 print:mb-16">
          <div className="border-l-4 border-green-500 pl-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wide border-b pb-2">Supplier:</h3>
            <div className="space-y-1 text-lg">
              <p className="font-bold text-gray-900">{supplierName}</p>
              {supplierContact && <p>Phone: {supplierContact}</p>}
              {supplierAddress && <p>{supplierAddress}</p>}
            </div>
          </div>
          <div className="border-l-4 border-blue-500 pl-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wide border-b pb-2">Payment Terms</h3>
            <div className="space-y-1 text-lg">
              <p><strong>Due Date:</strong> {new Date(date).toLocaleDateString('en-US', { 
                year: 'numeric', month: 'long', day: 'numeric' 
              })}</p>
              <p><strong>Terms:</strong> Net 30 days</p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-12 overflow-x-auto print:mb-16">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-green-50 to-emerald-50 border-b-4 border-gray-200">
                <th className="border border-gray-300 px-6 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Description</th>
                <th className="border border-gray-300 px-6 py-4 text-right text-sm font-bold text-gray-900 uppercase tracking-wider w-20">Qty</th>
                <th className="border border-gray-300 px-6 py-4 text-right text-sm font-bold text-gray-900 uppercase tracking-wider w-28">Unit Price</th>
                <th className="border border-gray-300 px-6 py-4 text-right text-sm font-bold text-gray-900 uppercase tracking-wider w-28">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-6 py-4 text-sm font-medium text-gray-900">
                    <div className="font-semibold text-gray-900">Item ID: #{item.item_id}</div>
                    <div>{item.name}</div>
                  </td>
                  <td className="border border-gray-300 px-6 py-4 text-right text-lg font-semibold">{item.qty}</td>
                  <td className="border border-gray-300 px-6 py-4 text-right text-lg">${item.price.toFixed(2)}</td>
                  <td className="border border-gray-300 px-6 py-4 text-right text-lg font-bold">${(item.qty * item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t-4 border-gray-300">
              <tr>
                <td colSpan={3} className="border border-gray-300 px-6 py-4 text-right text-xl font-bold text-gray-900">Subtotal:</td>
                <td className="border border-gray-300 px-6 py-4 text-right text-xl font-bold text-gray-900">${subTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-gray-300 px-6 py-4 text-right text-xl font-semibold text-gray-700">Tax (10%):</td>
                <td className="border border-gray-300 px-6 py-4 text-right text-xl font-semibold text-gray-700">${tax.toFixed(2)}</td>
              </tr>
              <tr className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                <td colSpan={3} className="border border-gray-300 px-6 py-6 text-right text-2xl font-black uppercase tracking-widest">Grand Total:</td>
                <td className="border border-gray-300 px-6 py-6 text-right text-2xl font-black">${grandTotal.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Notes & Signature */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-16 print:mt-20">
          <div className="border-t pt-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase">Notes:</h3>
            <p className="text-lg leading-relaxed text-gray-700">
              Please deliver items as per specifications. Any discrepancies must be reported within 48 hours.
              Payment terms: Net 30 days from delivery date.
            </p>
          </div>
          <div className="border-t pt-6">
            <div className="flex justify-end">
              <div className="text-right w-48">
                <p className="text-sm text-gray-500 mb-8 print:mb-12">Authorized Signature</p>
                <div className="border-t pt-4 print:border-t-2">
                  <p className="font-bold text-lg">________________________</p>
                  <p className="text-sm font-medium">ERP Solutions - Procurement</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-xs text-gray-500 print:mt-16 print:text-sm print-only:block">
          <p>Page 1 of 1 | Generated by ERP System | {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};

export default PurchaseInvoice;
