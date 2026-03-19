export default function ConfirmPopup({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm">
        <h2 className="font-semibold mb-2">{title}</h2>
        <p className="text-sm mb-6">{message}</p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 border rounded-md bg-slate-200 cursor-pointer">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded cursor-pointer "
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
