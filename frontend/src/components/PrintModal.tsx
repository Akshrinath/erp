interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const PrintModal = ({ isOpen, onClose, title, children }: PrintModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto print:max-w-none">
        <div className="p-6 border-b print:border-b-2 print:border-gray-300">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 print:text-3xl print:font-bold">{title}</h2>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => window.print()}
                className="px-6 py-2 text-white bg-green-500 border border-green-500 rounded-md hover:bg-green-600 transition-colors font-medium shadow-md"
              >
                🖨️ Print / PDF
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200 print:hidden"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="p-6 print:p-8">
          {children}
        </div>
        <div className="p-6 border-t bg-gray-50 flex justify-end space-x-3 print:hidden">
          <button
            onClick={() => window.print()}
            className="px-6 py-2 text-white bg-green-500 border border-green-500 rounded-md hover:bg-green-600 transition-colors font-medium shadow-md"
          >
            🖨️ Print / PDF
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrintModal;
