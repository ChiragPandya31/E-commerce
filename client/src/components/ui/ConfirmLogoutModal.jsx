import { X } from "lucide-react";

export default function ConfirmLogoutModal({
  open,
  onClose,
  onConfirm,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl w-[90%] max-w-sm shadow-lg">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-base font-semibold">Confirm logout</h2>
          <button onClick={onClose}>
            <X className="text-gray-600 hover:text-red-600 transition cursor-pointer" size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="px-5 py-4 text-sm text-gray-600">
          Are you sure you want to logout from your account?
        </div>

        {/* ACTIONS */}
        <div className="flex gap-3 px-5 py-4 border-t mt-2">
          <button
            onClick={onClose}
            className="flex-1 border rounded-lg py-2 text-sm hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
