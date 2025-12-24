// src/App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Landing from "./pages/Landing";
import DashboardContent from "./components/DashboardContent";
import Cost from "./pages/Cost";
import Appliances from "./pages/Appliances";

import Emissions from "./pages/Emissions";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PositionDetail from "./pages/PositionDetail";
import Heatmap from "./pages/Heatmap";
import Reports from "./pages/Reports";
import AnomalyDetection from "./pages/AnomalyDetection";
import EnergyForecast from "./pages/EnergyForecast";
import MaintenanceMap from "./pages/MaintenanceMap";
import QRScanner from "./pages/QRScanner";
import PaymentSuccess from "./pages/PaymentSuccess";
import XRayTwin from "./pages/XRayTwin";
import "./index.css";

// API Keys from environment variables
const NREL_API_KEY = import.meta.env.VITE_NREL_API_KEY;
const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const EIA_API_KEY = import.meta.env.VITE_EIA_API_KEY;

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/dashboard"
          element={
            <Layout title="Dashboard">
              <DashboardContent />
            </Layout>
          }
        />
        <Route
          path="/heatmap"
          element={
            <Layout title="Heatmap">
              <Heatmap />
            </Layout>
          }
        />
        <Route
          path="/cost"
          element={
            <Layout title="Cost">
              <Cost apiKey={NREL_API_KEY} />
            </Layout>
          }
        />
        <Route
          path="/appliances"
          element={
            <Layout title="Appliances">
              <Appliances />
            </Layout>
          }
        />

        <Route
          path="/emissions"
          element={
            <Layout title="Emissions">
              <Emissions />
            </Layout>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/about" element={<About />} />
        <Route
          path="/positions/:id"
          element={
            <Layout title="Position Detail">
              <PositionDetail />
            </Layout>
          }
        />
        <Route
          path="/reports"
          element={
            <Layout title="Reports">
              <Reports />
            </Layout>
          }
        />
        <Route
          path="/maintenance"
          element={
            <Layout title="Maintenance & Ticketing">
              <MaintenanceMap />
            </Layout>
          }
        />
        <Route
          path="/qr-scan"
          element={
            <Layout title="Field Scanner">
              <QRScanner />
            </Layout>
          }
        />
        <Route
          path="/security"
          element={
            <Layout title="Grid Security Monitor">
              <AnomalyDetection />
            </Layout>
          }
        />
        <Route
          path="/forecast"
          element={
            <Layout title="AI Predictive Analytics">
              <EnergyForecast />
            </Layout>
          }
        />
        <Route
          path="/dashboard/xray-twin"
          element={
            <Layout title="Digital Twin Status">
              <XRayTwin />
            </Layout>
          }
        />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
