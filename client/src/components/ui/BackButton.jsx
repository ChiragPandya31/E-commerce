import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BackButton({ label = "Back" }) {
  const navigate = useNavigate();

  return (
    
    <button
    type="button"
      onClick={() => navigate(-1)}
      className="inline-flex items-center gap-2 text-md font-medium text-white bg-blue-600 px-3 mb-10 py-2 rounded-lg"
    >
      <ArrowLeft size={18} />
      {label}
    </button>
  );
}
