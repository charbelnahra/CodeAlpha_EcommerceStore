import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { api } from "../api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const response = await api.post("/password-reset/request", {
        email: email.trim(),
      });

      setSuccess(
        response.data?.message ||
          "If the account exists, a password reset link will be sent.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to process your request. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f8f6f1] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-md">
        <div className="rounded-2xl border border-[#e9e4da] bg-white px-7 py-10 shadow-[0_12px_45px_rgba(0,0,0,0.06)] sm:px-10">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f3eee4] text-[#a47c39]">
              <Mail size={25} />
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#26352d]">
              Forgot Password?
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter the email address associated with your account. If an
              account exists, we'll send instructions to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {success && (
              <div
                role="status"
                className="flex gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm leading-6 text-green-800"
              >
                <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#344239]">
                Email Address
              </span>

              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#e4e1d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#26352d] outline-none transition placeholder:text-gray-400 focus:border-[#b99250] focus:ring-4 focus:ring-[#b99250]/10"
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#26352d] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#35483d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Please wait..." : "Send Reset Instructions"}
            </button>
          </form>

          <div className="mt-7 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#a47c39] transition hover:text-[#26352d]"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
