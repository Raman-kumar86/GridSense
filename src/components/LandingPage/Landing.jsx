import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Landing.css";
import { useAuth } from "../../context/AuthContext";

import ElectricBorder from "./ElectricBorder";
import SpotlightCard from "./SpotlightCard";
import PowerSupply3D from "./PowerSupply3D";
import LiveEventTerminal from "./LiveEventTerminal";
import Substation3D from "./Substation3D";

const Landing = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  // State for Carousel
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // State for Theme
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // State for Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm your GridSense AI Assistant. How can I help you with power supply feedback today?",
      sender: "bot",
    },
    {
      text: "I can help you with:",
      sender: "bot",
      isActions: true,
      actions: [
        { label: "Submit feedback", value: "feedback" },
        { label: "Check metrics", value: "metrics" },
        { label: "Get support", value: "support" },
        { label: "Product info", value: "products" },
      ],
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef(null);

  // Carousel Auto-slide
  useEffect(() => {
    let interval;
    if (isAutoPlaying) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % 4);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  // Chat Scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isSending]);

  const handleSendMessage = (text) => {
    if (!text.trim() || isSending) return;

    setMessages((prev) => [...prev, { text, sender: "user" }]);
    setInputValue("");
    setIsSending(true);
    setIsTyping(true);

    // Simulate "reading" time before making request
    setTimeout(() => {
      generateBotResponse(text);
    }, 1000);
  };

  const callGroqWithRetry = async (
    apiKey,
    text,
    retries = 3,
    initialDelay = 2000
  ) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [
                {
                  role: "system",
                  content:
                    "You are GridSense AI, an intelligent assistant for the GridSense Power Supply Dashboard. You are an expert in: 1. This Website (GridSense): Explain features like 'Real-time Analytics', 'Thermal Management', and 'Efficiency Tracking'. 2. Electricity & Power Grids: Explain voltage, wattage, current, AC/DC, and grid infrastructure. 3. Energy Sources: Discuss renewables (solar, wind) vs fossil fuels. 4. PC Hardware: Explain PSUs, efficiency ratings (80 Plus), and safe operating temperatures. Always be concise, technical but accessible, and helpful.",
                },
                {
                  role: "user",
                  content: text,
                },
              ],
            }),
          }
        );

        if (response.status === 429) {
          const waitTime = initialDelay * Math.pow(2, i);
          console.warn(`Rate limit hit. Retrying in ${waitTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
          continue;
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Groq Error Details:", errorData);
          throw new Error(
            `API Error ${response.status}: ${
              errorData.error?.message || response.statusText
            }`
          );
        }

        return await response.json();
      } catch (error) {
        if (i === retries - 1) throw error;
      }
    }
    throw new Error("Max retries exceeded");
  };

  const getLocalResponse = (text) => {
    const lower = text.toLowerCase();

    // Hardcoded Knowledge Base for specific queries
    const knowledgeBase = [
      {
        keywords: ["hello", "hi", "hey", "start", "help"],
        response:
          "System Online. GridSense AI ready. Ask me about voltage, efficiency, energy sources, or the power grid.",
      },
      {
        keywords: ["voltage", "volt", "12v"],
        response:
          "Our 12V rail stability is industry-leading, maintaining ±1.5% regulation under full load conditions.",
      },
      {
        keywords: [
          "efficiency",
          "efficient",
          "80 plus",
          "platinum",
          "titanium",
        ],
        response:
          "GridSense Core achieves 94% efficiency (80 Plus Titanium), reducing waste heat and energy costs significantly.",
      },
      {
        keywords: ["heat", "temp", "thermal", "cooling", "fan"],
        response:
          "Advanced thermal management keeps the PSU under 40°C. Our Zero RPM mode ensures silence during low loads.",
      },
      {
        keywords: ["power", "watt", "1000w", "capacity"],
        response:
          "The system supports peak power delivery of 1200W for 100ms excursions, ensuring stability for high-end GPUs.",
      },
      {
        keywords: ["protection", "safety", "ovp", "ocp"],
        response:
          "Full suite of proprietary industrial protections: OVP, UVP, OCP, OPP, OTP, and SCP.",
      },
      {
        keywords: ["monitor", "dashboard", "track", "data"],
        response:
          "Access the Dashboard to view real-time telemetry, including localized power draw and efficiency graphs.",
      },
      {
        keywords: ["cost", "price", "buy"],
        response:
          "GridSense systems start at $199. Check the 'Products' section for detailed pricing models.",
      },
    ];

    for (const entry of knowledgeBase) {
      if (entry.keywords.some((k) => lower.includes(k))) {
        return entry.response;
      }
    }
    return null;
  };

  const generateBotResponse = async (text) => {
    // 1. Try Local Knowledge Base First
    const localReply = getLocalResponse(text);
    if (localReply) {
      setMessages((prev) => [...prev, { text: localReply, sender: "bot" }]);
      setIsSending(false);
      setIsTyping(false);
      return;
    }

    // 2. Fallback to API
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          text: "Error: No API key configured. (Only local responses available)",
          sender: "bot",
          type: "error",
        },
      ]);
      setIsSending(false);
      setIsTyping(false);
      return;
    }

    try {
      const data = await callGroqWithRetry(apiKey, text);

      if (data.error) throw new Error(data.error.message);

      const botText =
        data.choices?.[0]?.message?.content ||
        "System malfunction. No response data.";
      setMessages((prev) => [...prev, { text: botText, sender: "bot" }]);
    } catch (error) {
      console.error("Groq API Error:", error);
      let errorMsg = "Connection lost. Please try again.";

      if (
        error.message.includes("429") ||
        error.message.includes("retries exceeded")
      ) {
        errorMsg =
          "Server busy (Rate Limit). Try asking about 'Efficiency' or 'Voltage' for instant answers.";
      }

      setMessages((prev) => [
        ...prev,
        {
          text: errorMsg,
          sender: "bot",
          type: "error",
        },
      ]);
    } finally {
      setIsSending(false);
      setIsTyping(false);
    }
  };

  const slides = [
    {
      title: "GridSense-Core 1000W",
      desc: "94% Efficiency • Modular Design • Advanced Thermal Management",
      bg: "linear-gradient(rgba(5, 8, 15, 0.85), rgba(5, 8, 15, 0.9)), url('https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=3840&auto=format&fit=crop')",
      content: (
        <div className="slide-content-center">
          <div className="slide-icon">
            <i className="fas fa-bolt"></i>
          </div>
          <h2>GridSense-Core 1000W</h2>
          <p className="slide-subtitle">Titanium Edition</p>
          <div className="slide-stats">
            <div>
              <h3>80+</h3>
              <p>Titanium</p>
            </div>
            <div>
              <h3 className="text-secondary">94%</h3>
              <p>Efficiency</p>
            </div>
            <div>
              <h3 className="text-warning">10yr</h3>
              <p>Warranty</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Thermal Analysis",
      desc: "Real-time temperature monitoring with predictive cooling.",
      bg: "linear-gradient(rgba(5, 8, 15, 0.85), rgba(5, 8, 15, 0.9)), url('https://images.unsplash.com/photo-1476992639456-85a219888d2d?q=80&w=3840&auto=format&fit=crop')",
      content: (
        <div className="slide-content-split">
          <div className="slide-text">
            <h2>Thermal Dashboard</h2>
            <div className="glass-panel info-box">
              <p>AI-powered optimization keeps components cool.</p>
            </div>
          </div>
          <div className="glass-panel stats-box">
            <div className="stat-row">
              <span className="label">CPU Temp</span>
              <span className="value text-secondary">45°C ✓</span>
            </div>
            <div className="stat-row">
              <span className="label">GPU Temp</span>
              <span className="value text-warning">62°C ⚠️</span>
            </div>
            <div className="stat-row">
              <span className="label">PSU Temp</span>
              <span className="value text-secondary">38°C ✓</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Premium Components",
      desc: "Industrial-grade capacitors and protection systems.",
      bg: "linear-gradient(rgba(5, 8, 15, 0.85), rgba(5, 8, 15, 0.9)), url('https://images.unsplash.com/photo-1518364538800-6bae3c2ea0f2?q=80&w=3840&auto=format&fit=crop')",
      content: (
        <div className="slide-content-center">
          <h2>Premium Build</h2>
          <div className="components-grid">
            {[
              {
                icon: "microchip",
                color: "text-primary",
                title: "Japanese Caps",
              },
              { icon: "fan", color: "text-accent", title: "Dual Bearings" },
              {
                icon: "shield-alt",
                color: "text-secondary",
                title: "Protection",
              },
              { icon: "bolt", color: "text-secondary", title: "Zero RPM" },
            ].map((item, i) => (
              <div key={i} className="glass-panel component-card">
                <i className={`fas fa-${item.icon} ${item.color}`}></i>
                <h3>{item.title}</h3>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Real-time Analytics",
      desc: "Monitor power consumption and efficiency live.",
      bg: "linear-gradient(rgba(5, 8, 15, 0.85), rgba(5, 8, 15, 0.9)), url('https://images.unsplash.com/photo-1558494949-efc5e60c94ef?q=80&w=3840&auto=format&fit=crop')",
      content: (
        <div className="slide-content-center">
          <h2>Live Metrics</h2>
          <div className="metrics-grid">
            <div className="glass-panel metric-card">
              <div className="metric-value text-primary">12.34V</div>
              <div className="metric-label">Voltage</div>
            </div>
            <div className="glass-panel metric-card">
              <div className="metric-value text-secondary">94%</div>
              <div className="metric-label">Efficiency</div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  // Helper to render bold text and newlines
  const renderMessage = (text) => {
    return text.split("\n").map((line, i) => (
      <div key={i} style={{ minHeight: "1.2em", marginBottom: "4px" }}>
        {line.split(/(\*\*.*?\*\*)/g).map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} style={{ color: "#00F5FF" }}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        })}
      </div>
    ));
  };

  return (
    <div className="landing-page">
      <header className="main-header">
        <div className="header-content">
          <Link to="/" className="logo">
            <div className="logo-icon-wrapper">
              <i className="fas fa-bolt pulse-icon"></i>
            </div>
            <div className="logo-text-col">
              <span className="logo-text">GridSense</span>
              <span className="logo-tag">AI POWER SYSTEMS</span>
            </div>
          </Link>

          <nav className="main-nav">
            <ul>
              {["Live Logs", "Capabilities", "About", "Testimonials"].map(
                (item) => (
                  <li key={item}>
                    <a
                      href={`#${item.toLowerCase().replace(" ", "-")}`}
                      className="nav-link"
                    >
                      {item}
                    </a>
                  </li>
                )
              )}
              <li>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentUser) {
                      navigate("/dashboard");
                    } else {
                      alert("Please login first to access the dashboard.");
                      navigate("/login");
                    }
                  }}
                  className="nav-link"
                  style={{
                    color: "#00F5FF",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "inherit",
                    fontFamily: "inherit",
                    padding: 0,
                  }}
                >
                  Dashboard &rarr;
                </button>
              </li>
            </ul>
          </nav>

          <div className="auth-buttons">
            <Link to="/login">
              <button className="btn-tech-outline">LOGIN</button>
            </Link>
            <Link to="/signup">
              <button className="btn-tech-primary">GET ACCESS</button>
            </Link>
          </div>
        </div>
      </header>

      <section
        id="home"
        className="hero-section relative min-h-screen flex items-center overflow-hidden"
      >
        {/* Immersive 3D Background */}
        <div className="absolute inset-0 z-0">
          <PowerSupply3D />
        </div>

        {/* Hero Content Overlay */}
        <div className="container relative z-10 hero-content-immersive pointer-events-none">
          <div className="hero-text max-w-2xl pointer-events-auto">
            <h1 className="text-6xl font-bold mb-6 leading-tight">
              Power Supply <br />
              <span className="gradient-text">Performance Analytics</span>
            </h1>
            <p className="hero-desc text-xl text-gray-300 mb-8 max-w-lg">
              Advanced visualization and feedback platform for next-generation
              power supply design and optimization.
            </p>

            <div className="hero-stats flex gap-8 mb-8">
              {[
                { val: "94%", label: "Efficiency" },
                { val: "12.4M", label: "Data Points" },
                { val: "2.3K", label: "Active Tests" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="stat-item backdrop-blur-md bg-white/5 p-4 rounded-xl border border-white/10"
                >
                  <h3 className="text-3xl font-bold text-primary">
                    {stat.val}
                  </h3>
                  <p className="text-sm text-gray-400 uppercase tracking-wider">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="hero-actions flex gap-4">
              <button
                className="btn-primary hover:scale-105 transition-transform"
                onClick={() => navigate("/signup")}
              >
                Get Started
              </button>
              <button
                className="px-8 py-3 rounded-full border border-white/20 hover:bg-white/10 transition-colors backdrop-blur-sm"
                onClick={() =>
                  document
                    .getElementById("capabilities")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      <section
        id="live-logs"
        className="gallery-section relative overflow-hidden"
      >
        <div className="container relative z-10">
          <div className="section-header mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-400 text-sm font-mono mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              SYSTEM_MONITOR_ACTIVE
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Digital Twin Status
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Real-time synchronization between physical assets and digital
              telemetry.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch h-[600px] relative">
            {/* Connecting Data Line (Desktop Only) */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-20 z-20 hidden lg:block pointer-events-none">
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 100 50"
                overflow="visible"
              >
                {/* Glowing Data Path */}
                <path
                  d="M 100,25 L 0,25"
                  fill="none"
                  stroke="#00F5FF"
                  strokeWidth="2"
                  strokeOpacity="0.3"
                  strokeDasharray="5,5"
                />
                {/* Moving Packet Animation */}
                <circle r="3" fill="#00F5FF">
                  <animateMotion
                    dur="1s"
                    repeatCount="indefinite"
                    path="M 100,25 L 0,25"
                  />
                </circle>
                <circle r="3" fill="#00E676" opacity="0.8">
                  <animateMotion
                    dur="1.5s"
                    repeatCount="indefinite"
                    path="M 100,25 L 0,25"
                    begin="0.5s"
                  />
                </circle>
              </svg>
            </div>

            {/* Left: Terminal */}
            <div className="bg-black/40 backdrop-blur-md border border-white/5 rounded-2xl lg:mr-4 overflow-hidden flex flex-col shadow-2xl relative z-10 transition-all hover:bg-black/60 hover:shadow-[0_0_30px_rgba(0,245,255,0.1)]">
              <div className="bg-white/5 p-4 border-b border-white/5 flex justify-between items-center">
                <span className="font-mono text-sm text-gray-400 flex items-center gap-2">
                  <span className="text-green-500 font-bold">»</span>{" "}
                  SYSTEM_LOGS
                </span>
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                </div>
              </div>
              <div className="flex-1 overflow-hidden relative">
                <LiveEventTerminal />
              </div>
            </div>

            {/* Right: 3D Twin Monitor */}
            <div className="relative group lg:ml-4 flex flex-col h-full bg-black/40 backdrop-blur-md border border-white/5 rounded-2xl shadow-2xl overflow-hidden">
              {/* 3D Header (Matching Terminal Header) */}
              <div className="bg-white/5 p-4 border-b border-white/5 flex justify-between items-center z-10 relative">
                <span className="font-mono text-sm text-gray-400 flex items-center gap-2">
                  <span className="text-primary font-bold">»</span>{" "}
                  LIVE_CAMERA_FEED
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-500 font-bold animate-pulse">
                    ● LIVE
                  </span>
                </div>
              </div>

              {/* Decorative 'Corner' Borders for Tech Look - Moved inside */}
              <div className="absolute top-12 left-0 w-full h-[calc(100%-3rem)] pointer-events-none">
                <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-primary/50 rounded-tl"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-primary/50 rounded-tr"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-primary/50 rounded-bl"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-primary/50 rounded-br"></div>
              </div>

              <div className="flex-1 relative bg-[#020408]">
                <Substation3D />

                {/* Glass Overlay with Grid */}
                <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay"></div>
                <div
                  className="absolute inset-0 pointer-events-none border border-white/5"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
                    backgroundSize: "60px 60px",
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="capabilities" className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>System Capabilities</h2>
            <p>Advanced features powering the future of energy management.</p>
          </div>
          <div className="features-bento-grid">
            {/* Real-time Analytics - Large Card */}
            <ElectricBorder
              className="bento-card analytics-card glass-panel"
              color="#00F5FF"
            >
              <div className="card-content">
                <div className="card-header">
                  <div className="icon-box">
                    <i className="fas fa-chart-line"></i>
                  </div>
                  <h3>Real-time Analytics</h3>
                </div>
                <p>Live data streams and instant feedback.</p>
                <div className="mini-chart">
                  <div className="chart-bar" style={{ height: "40%" }}></div>
                  <div className="chart-bar" style={{ height: "70%" }}></div>
                  <div className="chart-bar" style={{ height: "50%" }}></div>
                  <div className="chart-bar" style={{ height: "85%" }}></div>
                  <div className="chart-bar" style={{ height: "60%" }}></div>
                  <div className="chart-bar" style={{ height: "90%" }}></div>
                  <div className="chart-line-overlay"></div>
                </div>
              </div>
            </ElectricBorder>

            {/* Advanced Protection - Standard Card */}
            <ElectricBorder
              className="bento-card protection-card glass-panel"
              color="#00E676"
            >
              <div className="card-content">
                <div className="card-header">
                  <div className="icon-box">
                    <i className="fas fa-shield-alt"></i>
                  </div>
                  <h3>Advanced Protection</h3>
                </div>
                <p>Overload, overvoltage, and thermal safety.</p>
                <div className="shield-visual">
                  <i className="fas fa-shield-virus"></i>
                  <div className="shield-ring"></div>
                </div>
              </div>
            </ElectricBorder>

            {/* High Efficiency - Standard Card */}
            <ElectricBorder
              className="bento-card efficiency-card glass-panel"
              color="#FFC107"
            >
              <div className="card-content">
                <div className="card-header">
                  <div className="icon-box">
                    <i className="fas fa-bolt"></i>
                  </div>
                  <h3>High Efficiency</h3>
                </div>
                <p>Industry-leading power conversion.</p>
                <div className="efficiency-gauge">
                  <div className="gauge-circle">
                    <span>94%</span>
                  </div>
                </div>
              </div>
            </ElectricBorder>

            {/* AI Assistant - Wide Card with Side-by-Side Layout */}
            <ElectricBorder
              className="bento-card ai-card glass-panel"
              color="#7B42F6"
            >
              <div className="ai-card-content">
                <div className="ai-info">
                  <div className="card-header">
                    <div className="icon-box">
                      <i className="fas fa-robot"></i>
                    </div>
                    <h3>AI Assistant</h3>
                  </div>
                  <p>
                    24/7 intelligent support for instant feedback and analysis.
                  </p>
                  <button
                    className="glass-button ai-action-btn"
                    onClick={() => setChatOpen(true)}
                  >
                    Start Chat <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                <div className="ai-visual-container">
                  <div className="mini-chat-interface">
                    <div className="mini-chat-header">
                      <div className="status-dot"></div>
                      <span>GridSense AI</span>
                    </div>
                    <div className="mini-chat-body">
                      <div className="mini-msg bot">How can I help?</div>
                      <div className="mini-msg user">Check efficiency</div>
                      <div className="mini-msg bot">
                        <div className="typing-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ElectricBorder>
          </div>
        </div>
      </section>

      <section id="about" className="about-section">
        <div className="container">
          <div className="section-header">
            <h2>Meet the Team</h2>
            <p>The minds behind GridSense technology.</p>
          </div>
          <div className="developers-grid">
            <div className="developer-card-wrapper" style={{ height: "400px" }}>
              <ElectricBorder className="developer-card" color="#00F5FF">
                <div className="dev-image-container">
                  <img
                    src="/images/ankit.jpeg"
                    alt="Ankit"
                    style={{ objectPosition: "top" }}
                  />
                </div>
                <div className="dev-info-overlay">
                  <h3>Ankit</h3>
                  <p>Lead Engineer</p>
                </div>
              </ElectricBorder>
            </div>

            <div className="developer-card-wrapper" style={{ height: "400px" }}>
              <ElectricBorder className="developer-card" color="#7B42F6">
                <div className="dev-image-container">
                  <img
                    src="/images/nitin.jpeg"
                    alt="Nitin"
                    style={{ objectPosition: "center top" }}
                  />
                </div>
                <div className="dev-info-overlay">
                  <h3>Nitin</h3>
                  <p>AI Specialist</p>
                </div>
              </ElectricBorder>
            </div>

            <div className="developer-card-wrapper" style={{ height: "400px" }}>
              <ElectricBorder className="developer-card" color="#00E676">
                <div className="dev-image-container">
                  <img
                    src="/images/raman.jpeg"
                    alt="Raman"
                    style={{ objectPosition: "top" }}
                  />
                </div>
                <div className="dev-info-overlay">
                  <h3>Raman</h3>
                  <p>System Architect</p>
                </div>
              </ElectricBorder>
            </div>
          </div>
        </div>
      </section>

      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>Success Stories</h2>
            <p>Trusted by industry leaders in power management.</p>
          </div>
          <div className="testimonials-grid">
            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="quote-icon">
                  <i className="fas fa-quote-left"></i>
                </div>
                <p>
                  "GridSense completely revolutionized how we monitor our
                  substation grid. The real-time feedback is a game changer."
                </p>
                <div className="author-info">
                  <div className="author-avatar cyan-glow">
                    <span>JD</span>
                  </div>
                  <div>
                    <h4>John Doe</h4>
                    <p>CTO, EnergyCorp</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="quote-icon">
                  <i className="fas fa-quote-left"></i>
                </div>
                <p>
                  "The predictive AI models have saved us millions in potential
                  downtime. Highly recommended for any large-scale grid."
                </p>
                <div className="author-info">
                  <div className="author-avatar purple-glow">
                    <span>AS</span>
                  </div>
                  <div>
                    <h4>Alice Smith</h4>
                    <p>Director of Operations, PowerGrid</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="testimonial-card">
              <div className="testimonial-content">
                <div className="quote-icon">
                  <i className="fas fa-quote-left"></i>
                </div>
                <p>
                  "Seamless integration with our existing SCADA systems. The
                  dashboard provides clarity we've never had before."
                </p>
                <div className="author-info">
                  <div className="author-avatar green-glow">
                    <span>MR</span>
                  </div>
                  <div>
                    <h4>Michael Ross</h4>
                    <p>Lead Engineer, FutureEnergy</p>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      <footer id="testimonials-footer" className="main-footer">
        <div className="footer-glow"></div>
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand-section">
              <div className="logo footer-logo">
                <i className="fas fa-bolt text-primary"></i>
                <span className="logo-text">GridSense</span>
              </div>
              <p className="brand-desc">
                Pioneering the future of power supply intelligence with
                AI-driven analytics and real-time feedback systems.
              </p>
              <div className="social-links">
                {["twitter", "linkedin", "github", "discord"].map((social) => (
                  <a key={social} href="#" className="social-btn glass-button">
                    <i className={`fab fa-${social}`}></i>
                  </a>
                ))}
              </div>
            </div>
            <div className="footer-newsletter glass-panel">
              <h3>Stay Connected</h3>
              <p>Get the latest updates on power tech.</p>
              <div className="newsletter-form">
                <input type="email" placeholder="Enter your email" />
                <button className="btn-primary">
                  <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="footer-divider"></div>

          <div className="footer-grid">
            {[
              {
                title: "Products",
                links: [
                  "GridSense-Core",
                  "GridSense-Stream",
                  "Enterprise API",
                  "Custom Solutions",
                ],
              },
              {
                title: "Testimonials",
                links: [
                  "Customer Stories",
                  "Success Metrics",
                  "Community",
                  "Partners",
                ],
              },
              {
                title: "Company",
                links: ["About Us", "Careers", "Blog", "Press Kit"],
              },
              {
                title: "Legal",
                links: [
                  "Privacy Policy",
                  "Terms of Service",
                  "Cookie Policy",
                  "Security",
                ],
              },
            ].map((col, i) => (
              <div key={i} className="footer-col">
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="footer-bottom">
            <p>&copy; 2025 GridSense Power Systems. All rights reserved.</p>
            <div className="footer-badges">
              <span className="badge glass-panel">
                <i className="fas fa-shield-alt text-success"></i> Secure
              </span>
              <span className="badge glass-panel">
                <i className="fas fa-leaf text-secondary"></i> Eco-Friendly
              </span>
            </div>
          </div>
        </div>
      </footer>

      <div className="ai-chat-widget">
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="ai-toggle-btn"
        >
          {chatOpen ? (
            <i className="fas fa-times"></i>
          ) : (
            <i className="fas fa-robot"></i>
          )}
          {!chatOpen && <div className="ping-ring"></div>}
        </button>

        {chatOpen && (
          <div className="chat-window glass-panel">
            <div
              className="chat-header"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div className="chat-avatar">
                  <i className="fas fa-bolt"></i>
                </div>
                <div>
                  <h3>GridSense AI</h3>
                  <p className="status">
                    <span className="dot"></span> Online
                  </p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="close-chat-btn"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.6)",
                  cursor: "pointer",
                  padding: "4px 8px",
                  transition: "all 0.3s ease",
                  fontSize: "16px",
                }}
                onMouseEnter={(e) => (e.target.style.color = "#00F5FF")}
                onMouseLeave={(e) =>
                  (e.target.style.color = "rgba(255, 255, 255, 0.6)")
                }
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`message-row ${msg.sender}`}>
                  <div className="message-bubble">
                    {renderMessage(msg.text)}
                  </div>
                  {msg.isActions && (
                    <div className="message-actions">
                      {msg.actions.map((action) => (
                        <button
                          key={action.value}
                          onClick={() => handleSendMessage(action.label)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
              <div ref={chatEndRef}></div>
            </div>

            <div className="chat-input-area">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" &&
                  !isSending &&
                  handleSendMessage(inputValue)
                }
                disabled={isSending}
                placeholder={
                  isSending
                    ? "GridSense AI is thinking..."
                    : "Ask about power supply..."
                }
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                className="send-btn"
                disabled={isSending || !inputValue.trim()}
                style={{ opacity: isSending || !inputValue.trim() ? 0.5 : 1 }}
              >
                {isSending ? (
                  <i className="fas fa-spinner fa-spin"></i>
                ) : (
                  <i className="fas fa-paper-plane"></i>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;
