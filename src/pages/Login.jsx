import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const syncUser = async (user, name = null) => {
    try {
      console.log("🚀 Syncing user to backend:", user.uid);
      const response = await fetch("http://localhost:5000/api/sync-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          email: user.email,
          name: name || user.displayName || "User",
        }),
      });
      if (!response.ok) console.warn("Sync failed:", await response.text());
    } catch (err) {
      console.error("Backend Sync Error:", err);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { user } = await signInWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );
      await syncUser(user);
      navigate("/dashboard");
    } catch (err) {
      setError("Failed to login. Please check your credentials.");
      console.error(err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUser(result.user);
      navigate("/dashboard");
    } catch (err) {
      setError("Google Sign-In failed.");
      console.error("Auth Error:", err);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("auth-container")) {
      navigate("/");
    }
  };

  return (
    <div className="auth-container" onClick={handleOverlayClick}>
      <div className="bg-grid-pattern"></div>

      <div className="back-link-wrapper">
        <Link to="/" className="back-link">
          <i className="fas fa-arrow-left"></i> Back to Home
        </Link>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <i className="fas fa-bolt"></i>
            <span className="logo-text" style={{ color: "white" }}>
              GRIDSENSE
            </span>
          </Link>
          <h2 className="auth-title">Welcome Back</h2>
        </div>

        {error && (
          <div
            style={{
              color: "#ff4d4d",
              textAlign: "center",
              marginBottom: "10px",
              fontSize: "0.9rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit} className="auth-form">
          <div className="input-group">
            <i className="fas fa-envelope input-icon"></i>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email Address"
              type="email"
              required
            />
          </div>
          <div className="input-group">
            <i className="fas fa-lock input-icon"></i>
            <input
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password"
              type="password"
              required
            />
          </div>
          <button type="submit" className="auth-btn-primary">
            LOGIN
          </button>
        </form>

        <div className="auth-divider">Or continue with</div>

        <div className="social-buttons" style={{ flexDirection: "column" }}>
          <button
            className="social-btn"
            onClick={handleGoogleLogin}
            style={{
              width: "100%",
              justifyContent: "center",
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <i className="fab fa-google google-icon"></i> Sign in with Google
          </button>
        </div>

        <div className="auth-footer">
          <button
            onClick={async () => {
              if (!form.email) {
                setError("Please enter your email to reset password.");
                return;
              }
              try {
                await sendPasswordResetEmail(auth, form.email);
                alert("Password reset email sent! Check your inbox.");
              } catch (err) {
                setError("Failed to send reset email. " + err.message);
              }
            }}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              font: "inherit",
              display: "block",
              width: "100%",
              marginBottom: "8px",
              color: "rgba(255,255,255,0.4)",
              fontWeight: "400",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Forgot Password?
          </button>
          Dont have an account? <Link to="/signup">Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
