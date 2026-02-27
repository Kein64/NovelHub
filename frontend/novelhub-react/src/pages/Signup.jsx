import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "reader",
  });
  const navigate = useNavigate();

  function updateForm(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function registerUser(e) {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) {
      toast.warning("Please fill all fields!");
      return;
    }
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Registration successful! Please log in.");
        navigate("/login");
      } else {
        toast.error(data.message || "Signup failed");
      }
    } catch (err) {
      toast.error("Something went wrong during signup.");
    }
  }

  return (
    <div className="signup-container">
      <h1 className="signup-title">📝 Sign Up</h1>
      <form onSubmit={registerUser} className="signup-form">
        <input
          type="text"
          name="username"
          value={form.username}
          onChange={updateForm}
          placeholder="Username"
          required
          className="signup-input"
        />
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={updateForm}
          placeholder="Email"
          required
          className="signup-input"
        />
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={updateForm}
          placeholder="Password"
          required
          className="signup-input"
        />
        <select
          name="role"
          value={form.role}
          onChange={updateForm}
          className="signup-input"
        >
          <option value="reader">Reader</option>
          <option value="author">Author</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="signup-button">
          Sign Up
        </button>
      </form>
    </div>
  );
}
