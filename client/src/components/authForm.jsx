import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, ShoppingBag } from "lucide-react";
import { useAuth } from "../auth/authContext";

export default function AuthForm({
  title = "Account",
  fields = [],
  onSubmit,
  other = { to: "/", text: "Back to store" },
}) {
  const { user } = useAuth();
  const location = useLocation();

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isLogin = title.toLowerCase().includes("log");

  if (user) {
    return <Navigate to={location.state?.from ?? "/"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(form));

    try {
      await onSubmit(formData);

      // Clear the form after successful login or registration
      form.reset();
      setShowPassword(false);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f8f6f1] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-md">
        <div className="overflow-hidden rounded-2xl border border-[#e9e4da] bg-white shadow-[0_12px_45px_rgba(0,0,0,0.06)]">
          {/* Branding */}
          <div className="px-7 pb-3 pt-9 text-center sm:px-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-[0.16em] text-[#26352d]"
            >
              <span
                className="translate-y-[5px] text-2xl font-bold tracking-tight text-[#222222]"
                style={{ fontFamily: "Poppins, system-ui, sans-serif" }}
              >
                shteri<span className="text-[#C69B55]"></span>
              </span>
            </Link>

            <div className="mx-auto mt-5 h-1 w-10 rounded-full bg-[#c49a52]" />

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#26352d]">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {isLogin
                ? "Log in to continue shopping and manage your orders."
                : "Join SHTERI and enjoy a better everyday shopping experience."}
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="space-y-5 px-7 pb-9 pt-7 sm:px-10"
          >
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {fields.map(({ label, ...input }) => {
              const isPassword = input.type === "password";

              return (
                <label key={input.name} className="block">
                  <span className="mb-2 block text-sm font-semibold text-[#344239]">
                    {label}
                  </span>

                  <div className="relative">
                    <input
                      {...input}
                      required
                      autoComplete={isPassword ? "new-password" : "off"}
                      type={
                        isPassword && showPassword
                          ? "text"
                          : input.type || "text"
                      }
                      className={`w-full rounded-xl border border-[#e4e1d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#26352d] outline-none transition placeholder:text-gray-400 focus:border-[#b99250] focus:ring-4 focus:ring-[#b99250]/10 ${
                        isPassword ? "pr-12" : ""
                      }`}
                    />

                    {isPassword && (
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:text-[#26352d]"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    )}
                  </div>

                  {isLogin && isPassword && (
                    <div className="mt-2 text-right">
                      <Link
                        to="/forgot-password"
                        className="text-sm font-semibold text-[#a47c39] transition hover:text-[#26352d]"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                  )}
                </label>
              );
            })}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#26352d] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#35483d] focus:outline-none focus:ring-4 focus:ring-[#26352d]/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? "Please wait..."
                : isLogin
                  ? "Log in to your account"
                  : "Create account"}
            </button>

            <div className="pt-2 text-center text-sm">
              <span className="text-gray-500">{other.text}</span>{" "}
              <Link
                to={other.to}
                className="font-semibold text-[#a47c39] hover:text-[#26352d]"
              >
                {isLogin ? "Register" : "Log in"}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
