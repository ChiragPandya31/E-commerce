import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import api from "../../services/api"

export default function LoginPage() {
  const { login } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

 const submit = async (e) => {
  e.preventDefault();

  try {
  console.log("LOGIN PAYLOAD:", form);

  const res = await api.post("/auth/login", form);

  console.log("LOGIN RESPONSE:", res);

  login({
    token: res.data.token,
    user: res.data.user,
  });

  navigate("/");
} catch (err) {
  console.log("AXIOS ERROR FULL:", err);
  console.log("AXIOS REQUEST:", err.request);
  console.log("AXIOS RESPONSE:", err.response);
  notify("error","Login failed, Please Provide valid credentials");
}
 }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-md border rounded-xl p-6 bg-white"
      >
        <h1 className="text-2xl font-semibold mb-6">Login</h1>

        <input
          type="text"
          placeholder="Email"
          className="w-full border px-4 py-3 mb-4 bg-[#FAF8F4]"
          value={form.username}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border px-4 py-3 mb-4 bg-[#FAF8F4]"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          required
        />

        <button className="w-full bg-black text-white py-3 rounded">
          Login
        </button>

        <p className="text-sm mt-4 text-center">
          Don’t have an account?{" "}
          <Link to="/register" className="underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
