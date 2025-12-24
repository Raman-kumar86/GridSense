import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying"); // verifying, success, error

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const sessionId = searchParams.get("session_id");
    if (!sessionId) {
      setStatus("error");
      return;
    }

    try {
      const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${API}/verify-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();

      if (data.success) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  const handleContinue = () => {
    // Force reload/navigation to standard dashboard to refresh state
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
      <div className="bg-slate-800/50 backdrop-blur-xl border border-white/10 p-8 rounded-2xl max-w-md w-full text-center shadow-2xl relative overflow-hidden">
        {status === "verifying" && (
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
            <h2 className="text-xl text-white font-medium">
              Verifying Payment...
            </h2>
            <p className="text-slate-400 text-sm">
              Please wait while we confirm your subscription.
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-check text-4xl text-green-400"></i>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Upgrade Complete!
            </h2>
            <p className="text-gray-300 mb-8">
              Thank you for subscribing to{" "}
              <span className="text-amber-400 font-bold">
                GridSense Premium
              </span>
              . You now have full access to advanced AI features.
            </p>
            <button
              onClick={handleContinue}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg transition-transform hover:-translate-y-1"
            >
              Return to Dashboard
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="animate-in shake duration-300">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-times text-4xl text-red-400"></i>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Verification Failed
            </h2>
            <p className="text-gray-400 mb-8">
              We couldn't verify your payment. If you were charged, please
              contact support.
            </p>
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl"
            >
              Go Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
