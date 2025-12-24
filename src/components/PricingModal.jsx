import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { useAuth } from "../context/AuthContext";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
    "pk_test_51SeJDG2MP8TlnsVRKVtBr5RLfcisoTdXuS9VPB8Yyq1ZCDlB5Jb40EvgqkdAkMRHBQ79gBJKd76yIpAicfOa9czw00Cdg8sjEJ"
);

export default function PricingModal({ onClose }) {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    try {
      setLoading(true);

      if (!currentUser?.uid) return alert("Please login first.");

      const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${API}/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.firebaseUid || currentUser.uid,
        }),
      });

      if (!res.ok) throw new Error("Network response was not ok");

      const data = await res.json();
      console.log("PAYMENT RESPONSE:", data);

      const checkoutUrl =
        data.url || `https://checkout.stripe.com/c/pay/${data.id}`;

      if (data.id) {
        window.location.href = checkoutUrl;
      } else {
        throw new Error(
          "No Checkout URL or ID returned. Response: " + JSON.stringify(data)
        );
      }
    } catch (err) {
      console.error("Payment Error:", err);
      alert("Billing system unavailable: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-5xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in duration-300 max-h-[90vh] md:max-h-none overflow-y-auto">
        {/* Free Tier Column - Using flex-col and justify-between for alignment */}
        <div className="flex-1 p-8 bg-slate-900 border-b md:border-b-0 md:border-r border-white/10 flex flex-col relative min-h-[500px]">
          <div className="absolute top-0 inset-x-0 h-1 bg-slate-700"></div>

          <div className="text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 mx-auto">
              <i className="fas fa-leaf text-2xl text-emerald-400"></i>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Free Plan</h3>
            <p className="text-gray-400 mb-8 text-sm">
              Essential tools for monitoring
            </p>
          </div>

          <ul className="text-left text-sm text-gray-300 space-y-3 mb-8 w-full max-w-xs mx-auto flex-1">
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Real-time
              Dashboard
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Cost
              Tracking & Bills
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Appliance
              Monitoring
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Heatmap
              Visualization
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Basic PDF
              Reports
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> Maintenance
              Map
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-check text-emerald-500 w-4"></i> QR Scanner
              Tool
            </li>
            <li className="flex items-center gap-3 opacity-40">
              <i className="fas fa-times text-gray-500 w-4"></i> AI Anomaly
              Security
            </li>
            <li className="flex items-center gap-3 opacity-40">
              <i className="fas fa-times text-gray-500 w-4"></i> 60-Day Energy
              Forecast
            </li>
          </ul>

          <div className="mt-auto w-full pt-4">
            <button
              onClick={onClose}
              className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors border border-white/10"
            >
              Continue Free
            </button>
          </div>
        </div>

        {/* Premium Tier Column - Using flex-col and justify-between for alignment */}
        <div className="flex-1 p-8 bg-gradient-to-br from-slate-900 to-indigo-950/40 flex flex-col relative overflow-hidden ring-1 ring-white/10 md:ring-0 min-h-[500px]">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500"></div>
          <div className="absolute top-4 right-0 bg-gradient-to-r from-amber-400 to-orange-500 text-black text-[10px] font-bold px-3 py-1 rounded-l-md shadow-md">
            RECOMMENDED
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-4 mx-auto ring-1 ring-indigo-500/50">
              <i className="fas fa-bolt text-2xl text-indigo-400"></i>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              GridSense Premium
            </h3>
            <div className="flex items-baseline gap-1 mb-2 justify-center">
              <span className="text-4xl font-bold text-white">₹499</span>
              <span className="text-gray-400 text-sm">/month</span>
            </div>
            <p className="text-indigo-200/60 text-xs mb-8">
              Billed monthly. Cancel anytime.
            </p>
          </div>

          <ul className="text-left text-sm text-gray-300 space-y-3 mb-8 w-full max-w-xs mx-auto flex-1">
            <li className="flex items-center gap-3 font-medium text-white">
              <i className="fas fa-check-double text-indigo-400 w-4"></i>{" "}
              Includes Everything in Free
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-shield-alt text-amber-400 w-4"></i>{" "}
              <strong>AI Security Monitor</strong>
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-chart-line text-amber-400 w-4"></i>{" "}
              <strong>60-Day Forecasting</strong>
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-magic text-indigo-400 w-4"></i> Smart Savings
              Tips
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-file-export text-indigo-400 w-4"></i>{" "}
              Advanced CSV Exports
            </li>
            <li className="flex items-center gap-3">
              <i className="fas fa-headset text-indigo-400 w-4"></i> Priority
              Support
            </li>
          </ul>

          <div className="mt-auto w-full pt-4">
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-600 hover:from-amber-300 hover:to-orange-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(251,191,36,0.2)] transition-transform hover:-translate-y-1 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="fas fa-circle-notch fa-spin"></i> Processing...
                </span>
              ) : (
                "Upgrade Now"
              )}
            </button>
            <p className="text-[10px] text-gray-500 mt-2 flex items-center justify-center gap-1">
              <i className="fas fa-lock text-gray-600"></i> Secure Payment via
              Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
