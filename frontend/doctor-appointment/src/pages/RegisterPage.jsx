import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user"
  });
  const [message, setMessage] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [error, setError] = useState("");

  const registerMutation = useMutation({
    mutationFn: async () => {
      const response = await client.post("/register", form);
      return response.data;
    },
    onSuccess: (data) => {
      setMessage(data.message);
      setVerifyUrl(data.verifyUrl || "");
      setError("");
      setForm({ name: "", email: "", password: "", role: "user" });
    },
    onError: (err) => {
      setMessage("");
      setVerifyUrl("");
      setError(err.response?.data?.message || "Registration failed");
    }
  });

  const onSubmit = (event) => {
    event.preventDefault();
    registerMutation.mutate();
  };

  return (
    <section className="card auth-card form-card">
      <h1 className="page-title">Register</h1>
      <form onSubmit={onSubmit} className="form">
        <input
          type="text"
          placeholder="Name"
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />
        <input
          type="password"
          placeholder="Password"
          autoComplete="new-password"
          minLength={6}
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        <label className="inline">
          Role
          <select value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button type="submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? "Creating..." : "Register"}
        </button>
      </form>
      {message ? <p className="success">{message}</p> : null}
      {verifyUrl ? <p className="muted">Verify link: {verifyUrl}</p> : null}
      {error ? <p className="error">{error}</p> : null}
      <p>
        Already have account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
};

export default RegisterPage;
