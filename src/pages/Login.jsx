import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, Input, FieldLabel, Button, PasswordInput } from "../components/ui";
import Logo from "../components/Logo";

const CODE_LIFETIME = 60; // seconds - applies only to entering the code

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [mode, setMode] = useState("login"); // login | forgot | verify | reset

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [resetEmail, setResetEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (mode !== "verify" || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [mode, secondsLeft]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(email, password);
      nav(u.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendCode(e) {
    e.preventDefault();
    setResetError("");
    setResetLoading(true);
    try {
      await api.requestPasswordReset(resetEmail);
      setCode("");
      setSecondsLeft(CODE_LIFETIME);
      setMode("verify");
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  }

  async function resendCode() {
    setResetError("");
    setResetLoading(true);
    try {
      await api.requestPasswordReset(resetEmail);
      setCode("");
      setSecondsLeft(CODE_LIFETIME);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  }

  async function verifyCode(e) {
    e.preventDefault();
    setResetError("");
    setResetLoading(true);
    try {
      await api.verifyResetCode(resetEmail, code);
      setNewPassword("");
      setConfirmPassword("");
      setMode("reset"); // straight to the reset form, no yes/no step
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  }

  async function submitReset(e) {
    e.preventDefault();
    setResetError("");
    setResetMessage("");
    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setResetLoading(true);
    try {
      await api.resetPassword({
        email: resetEmail,
        code,
        password: newPassword,
        passwordConfirmation: confirmPassword,
      });
      setResetMessage("Password updated. You can now sign in.");
      setTimeout(() => {
        setMode("login");
        setResetMessage("");
      }, 1800);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  }

  function backToLogin() {
    setMode("login");
    setResetError("");
    setResetMessage("");
  }

  return (
    <div className="min-h-screen ledger-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rise">
        <div className="text-center mb-6">
          <Logo className="mx-auto h-12 w-12 mb-3" />
          <h1 className="font-display text-3xl text-ink">CampusIQ</h1>
          <p className="text-sm text-ink-soft/80 mt-1">
            {mode === "login" && "Sign in to your CampusIQ account"}
            {mode === "forgot" && "Reset your password"}
            {mode === "verify" && "Enter the code we sent you"}
            {mode === "reset" && "Choose a new password"}
          </p>
        </div>

        <Card className="p-6">
          {mode === "login" && (
            <form onSubmit={submit} className="space-y-4" autoComplete="off">
              <div>
                <FieldLabel>University Email</FieldLabel>
                <Input
                  type="email"
                  name="email"
                  autoComplete="off"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your university email"
                />
              </div>
              <div>
                <FieldLabel>Password</FieldLabel>
                <PasswordInput
                  name="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              {error && <p className="text-sm text-crimson">{error}</p>}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setMode("forgot");
                  }}
                  className="cursor-pointer text-xs text-brass hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <FieldLabel>University Email</FieldLabel>
                <Input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your university email"
                />
              </div>

              {resetError && <p className="text-sm text-crimson">{resetError}</p>}

              <Button type="submit" className="w-full" disabled={resetLoading}>
                {resetLoading ? "Sending..." : "Send verification code"}
              </Button>
              <button type="button" onClick={backToLogin} className="cursor-pointer text-xs text-ink-soft/70 hover:underline">
                Back to sign in
              </button>
            </form>
          )}

          {mode === "verify" && (
            <form onSubmit={verifyCode} className="space-y-4">
              <p className="text-xs text-ink-soft/70">
                Code sent to <span className="text-ink">{resetEmail}</span>.{" "}
                {secondsLeft > 0 ? (
                  <span>Expires in <span className="text-crimson font-medium">{secondsLeft}s</span>.</span>
                ) : (
                  <span className="text-crimson">Code expired.</span>
                )}
              </p>

              <div>
                <FieldLabel>6-digit code</FieldLabel>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  maxLength={6}
                  required
                />
              </div>

              {resetError && <p className="text-sm text-crimson">{resetError}</p>}

              <Button type="submit" className="w-full" disabled={resetLoading || secondsLeft <= 0}>
                {resetLoading ? "Verifying..." : "Verify code"}
              </Button>

              <div className="flex items-center justify-between">
                <button type="button" onClick={backToLogin} className="cursor-pointer text-xs text-ink-soft/70 hover:underline">
                  Back to sign in
                </button>
                <button
                  type="button"
                  onClick={resendCode}
                  disabled={resetLoading}
                  className="cursor-pointer text-xs text-brass hover:underline disabled:opacity-50"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={submitReset} className="space-y-4">
              <p className="text-xs text-ink-soft/70">Code verified for <span className="text-ink">{resetEmail}</span>.</p>

              <div>
                <FieldLabel>New password</FieldLabel>
                <PasswordInput
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  required
                />
              </div>
              <div>
                <FieldLabel>Confirm new password</FieldLabel>
                <PasswordInput
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
              </div>

              {resetError && <p className="text-sm text-crimson">{resetError}</p>}
              {resetMessage && <p className="text-sm text-sage">{resetMessage}</p>}

              <Button type="submit" className="w-full" disabled={resetLoading}>
                {resetLoading ? "Resetting..." : "Reset password"}
              </Button>

              <button type="button" onClick={backToLogin} className="cursor-pointer text-xs text-ink-soft/70 hover:underline">
                Back to sign in
              </button>
            </form>
          )}
        </Card>

        {mode === "login" && (
          <p className="text-center text-sm text-ink-soft/80 mt-5">
            Don't have an account?{" "}
            <Link to="/register" className="text-brass font-medium hover:underline">
              Create Account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}