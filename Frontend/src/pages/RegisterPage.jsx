import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    collegeName: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        collegeName: form.collegeName.trim(),
        role: "CollegeAdmin",
      });
      setMessage(response.message);
      setForm({
        name: "",
        email: "",
        password: "",
        collegeName: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed because the backend API is not reachable. Please start the backend server and try again."
      );
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-8">
      <form onSubmit={handleSubmit} className="glass-card w-full rounded-[32px] p-8">
        <p className="title-font text-sm uppercase tracking-[0.35em] text-[var(--accent)]">Onboarding</p>
        <h1 className="title-font mt-3 text-3xl font-bold">College Registration Form</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <input
            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
            placeholder="Admin Name"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <input
            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
            placeholder="College Name"
            required
            value={form.collegeName}
            onChange={(event) => setForm({ ...form, collegeName: event.target.value })}
          />
          <input
            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
            placeholder="Email"
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <input
            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
            placeholder="Password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </div>
        {message ? <p className="mt-4 text-sm text-green-700">{message}</p> : null}
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-[var(--primary)] px-4 py-3 font-semibold text-white"
        >
          {loading ? "Submitting..." : "Submit Registration"}
        </button>
        <p className="mt-4 text-sm text-[var(--muted)]">
          Already approved? <Link to="/login" className="font-semibold text-[var(--ink)]">Login here</Link>.
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
