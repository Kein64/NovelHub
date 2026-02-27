import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const redirect = params.get("redirect");

  async function loginUser(e) {
    e.preventDefault();
    if (!email || !password) {
      toast.warn("Please fill in all fields.");
      return;
    }
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Login successful!");
        localStorage.setItem("token", result.token);
        localStorage.setItem("username", result.user.username);
        localStorage.setItem("role", result.user.role);
        if (typeof result.user.isBlacklisted !== "undefined") {
          localStorage.setItem("isBlacklisted", String(result.user.isBlacklisted));
        } else {
          localStorage.removeItem("isBlacklisted");
        }
        if (result.user.blacklistReason) {
          localStorage.setItem("blacklistReason", result.user.blacklistReason);
        } else {
          localStorage.removeItem("blacklistReason");
        }
        if (redirect) {
          navigate(redirect);
        } else {
          navigate("/");
        }
      } else {
        toast.error(result.message || "Login failed.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  return (
    <div className="login-container">
      <h1 className="login-title">🔐 Login</h1>
      <form onSubmit={loginUser} className="login-form">
        <input
          type="email"
          placeholder="Email"
          className="login-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="login-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          className="login-button"
        >
          Login
        </button>
      </form>
      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <span style={{ color: "#374151" }}>Don't have an account? </span>
        <Link to="/signup" style={{ color: "#2563eb", fontWeight: 500, textDecoration: "underline" }}>
          Sign up
        </Link>
      </div>
    </div>
  );
}
