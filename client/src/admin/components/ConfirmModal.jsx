import { X } from "lucide-react";

export default function ConfirmModal({ open, title, message, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-xl w-[380px] p-5 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold text-slate-800">{title}</h2>
          <X className="cursor-pointer text-slate-500" onClick={onCancel} />
        </div>

        <p className="text-sm text-slate-600 mb-5">{message}</p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700 active:scale-95"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
