import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import "./Auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const syncUser = async (user, name = null) => {
    try {
      await fetch("http://localhost:5000/api/sync-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid, // Unified 'uid' key
          email: user.email,
          name: name || user.displayName || "User",
        }),
      });
    } catch (err) {
      console.error("Failed to sync user to backend", err);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );
      await updateProfile(userCredential.user, { displayName: form.name });
      // Sync to MongoDB
      await syncUser(userCredential.user, form.name);

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // Sync to MongoDB
      await syncUser(result.user);

      navigate("/dashboard");
    } catch (err) {
      setError("Google Sign-In failed.");
      console.error(err);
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
          <h2 className="auth-title">Create Account</h2>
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
            <i className="fas fa-user input-icon"></i>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name"
              type="text"
              required
            />
          </div>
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
          <div className="input-group">
            <i className="fas fa-lock input-icon"></i>
            <input
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              placeholder="Confirm Password"
              type="password"
              required
            />
          </div>
          <button type="submit" className="auth-btn-primary">
            SIGN UP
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
            <i className="fab fa-google google-icon"></i> Sign up with Google
          </button>
        </div>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Log In</Link>
        </div>
      </div>
    </div>
  );
}
