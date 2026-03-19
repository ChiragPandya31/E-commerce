import { useNavigate } from "react-router-dom";

export default function LoginPromptModal({ open, onClose }) {
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-transparent/50 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white rounded-xl p-6 w-[90%] max-w-sm">
        <h2 className="text-lg font-semibold mb-2">Login required</h2>

        <p className="text-sm text-gray-600 mb-6">
          Please login to complete your shopping.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/login")}
            className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-md text-sm"
          >
            Login
          </button>

          <button
            onClick={onClose}
            className="flex-1 border border-indigo-500 hover:bg-indigo-50 py-2 rounded-md text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
