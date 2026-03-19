import React from 'react';
import { AlertCircle, X } from 'lucide-react';

const Modal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", type = "danger" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1e293b] border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-700/50">
          <div className="flex items-center gap-3 text-white font-bold">
            <AlertCircle className={type === 'danger' ? 'text-red-500' : 'text-indigo-500'} size={20} />
            {title}
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6 text-slate-300 text-sm leading-relaxed">{message}</div>
        <div className="p-6 flex gap-3 justify-end bg-slate-900/500 rounded-b-2xl">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-black-400 bg-white text-black rounded-lg hover:text-black">Cancel</button>
          <button 
            onClick={() => { onConfirm(); onClose(); }}
            className={`px-4 py-2 text-sm font-bold text-white rounded-lg shadow-lg transition-all ${
              type === 'danger' ? 'bg-red-600 hover:bg-red-500 shadow-red-900/20' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/20'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;