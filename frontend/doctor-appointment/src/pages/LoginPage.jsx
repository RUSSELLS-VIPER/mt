import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const loginMutation = useMutation({
    mutationFn: async () => {
      const response = await client.post("/login", form);
      return response.data;
    },
    onSuccess: (data) => {
      login(data);
      navigate("/doctors");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Login failed");
    }
  });

  const onSubmit = (event) => {
    event.preventDefault();
    setError("");
    loginMutation.mutate();
  };

  return (
    <section className="card auth-card form-card">
      <h1 className="page-title">Login</h1>
      <form onSubmit={onSubmit} className="form">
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
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        <button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? "Signing in..." : "Login"}
        </button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      <p>
        No account? <Link to="/register">Create one</Link>
      </p>
    </section>
  );
};

export default LoginPage;
