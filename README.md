<div align="center">

  <img src="./pictures/gridsense_logo.png" alt="GridSense Logo" width="350px" />
  
  <br />

### _The Ultimate Cyber-Physical Smart Grid Digital Twin_

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Threejs](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js&logoColor=white)
![NodeJS](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-008CDD?style=for-the-badge&logo=stripe&logoColor=white)

  <br />
  <br />

  <img src="./pictures/landing page.png" alt="GridSense Hero" width="100%" style="border-radius: 10px; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">

  <br />
  <br />

  <p align="center">
    <a href="#-key-features">Key Features</a> •
    <a href="#-folder-structure">Architecture</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-installation--setup">Installation</a>
  </p>

</div>

---

## 🚀 Key Features

### 1. Immersive 3D & Digital Twin

Experience the grid in high fidelity. We utilize **React Three Fiber** to render interactive 3D environments that provide X-Ray vision into critical assets like Transformers and Electrical Panels.

|                      **Cinematic Landing Experience**                       |                                **X-Ray Digital Twin**                                 |
| :-------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------: |
| <img src="./pictures/3d gif.gif" width="100%" style="border-radius:8px;" /> | <img src="./pictures/digital_twin gif.gif" width="100%" style="border-radius:8px;" /> |
|                    _WebGL-powered Parallax Environment_                     |                       _Real-time Internal Component Inspection_                       |

<br />

### 2. Intelligent Command Center

A unified dashboard built with **Glassmorphism** aesthetics. It aggregates live telemetry data, visualizes consumption density via **Heatmaps**, and tracks financial metrics in real-time.

|                               **Live Dashboard**                               |                              **Energy Heatmap**                              |
| :----------------------------------------------------------------------------: | :--------------------------------------------------------------------------: |
| <img src="./pictures/dashboard.png" width="100%" style="border-radius:8px;" /> | <img src="./pictures/heatmap.png" width="100%" style="border-radius:8px;" /> |
|                         _Real-time Telemetry & Status_                         |                       _Geospatial Consumption Density_                       |

<br />

### 3. AI Forecasting & Financial Intelligence

GridSense integrates a **Python Microservice (Flask + Scikit-Learn)** to perform Z-Score Anomaly Detection and Time-Series Energy Forecasting.

|                            **Cost Breakdown**                             |                               **AI-Driven Forecast**                               |
| :-----------------------------------------------------------------------: | :--------------------------------------------------------------------------------: |
| <img src="./pictures/cost.png" width="100%" style="border-radius:8px;" /> | <img src="./pictures/cost_forecast.png" width="100%" style="border-radius:8px;" /> |
|                    _Tiered Tariff Analysis (NREL API)_                    |                  _Predictive Modeling with Confidence Intervals_                   |

<br />

### 4. Field Operations & Security

Bridging the gap to the field. Security modules detect cyber-physical threats, while the built-in QR Scanner allows maintenance crews to access asset history on-site.

|                              **Cyber-Physical Security**                               |                                 **field Operations**                                  |
| :------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------: |
| <img src="./pictures/anomaly_detection.png" width="100%" style="border-radius:8px;" /> | <img src="./pictures/qr_field_scanner.png" width="100%" style="border-radius:8px;" /> |
|                               _Real-time Anomaly Alerts_                               |                             _Mobile-First Asset Scanning_                             |

---

## 💻 Tech Stack

GridSense is built on a robust **MERN + Python** Hybrid Architecture.

| **Category**  | **Technologies Used**                                      |
| :------------ | :--------------------------------------------------------- |
| **Frontend**  | React.js 18, Tailwind CSS, Framer Motion, Recharts         |
| **3D Engine** | Three.js, React Three Fiber (R3F), Drei, Post-Processing   |
| **Backend**   | Node.js, Express.js, REST API                              |
| **Database**  | MongoDB Atlas (NoSQL), Firebase Authentication             |
| **AI / ML**   | Python 3.9, Flask, Pandas, NumPy, Scikit-Learn             |
| **Services**  | Stripe API (Payments), NREL API (Energy Rates), Nodemailer |
| **DevOps**    | Git, GitHub, Vercel/Render (Deployment Ready)              |

---

## 📂 Folder Structure

A detailed look at the project's hybrid microservices structure.

```bash
gridsense/
├── ml-server/                  # 🧠 Python AI Microservice
│   ├── app.py                  # Flask Gateway (Port 5000)
│   ├── forecasting_model.py    # Time-Series Logic
│   └── anomaly_detection.py    # Z-Score Algorithms
├── server/                     # 🌐 Node.js Backend API
│   ├── models/                 # Mongoose Schemas (User, Ticket, Reading)
│   ├── routes/                 # API Endpoints (/api/auth, /api/forecast)
│   └── index.js                # Server Entry (Port 3000)
├── src/                        # ⚛️ React Frontend
│   ├── components/
│   │   ├── 3D/                 # GLB Models & R3F Scenes
│   │   ├── Dashboard/          # Analytics Widgets
│   │   └── Layout/             # UI Components (Sidebar, Navbar)
│   ├── pages/                  # Route Views (Dashboard, Cost, Security)
│   └── context/                # Global State (Auth, Theme)
└── pictures/                   # Project Media Assets
```

---

## 🛠️ Installation & Setup

Follow these steps to deploy the GridSense ecosystem locally.

### 1. Clone the Repository

```bash
git clone https://github.com/ankit-basu/gridsense.git
cd gridsense
```

### 2. Install Frontend & Node Backend

```bash
# Install dependencies for React and Express
npm install
```

### 3. Setup Python AI Engine

```bash
# Navigate to ML folder
cd ml-server

# Create virtual environment (optional but recommended)
python -m venv venv
# Windows: .\venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install Python requirements
pip install -r requirements.txt
```

### 4. Launch the Ecosystem

You will need generally **3 terminals** running:

**Terminal 1 (React Frontend)**

```bash
npm run dev
```

**Terminal 2 (Node Backend)**

```bash
npm run server
```

**Terminal 3 (Python AI)**

```bash
cd ml-server
python app.py
```

---

<div align="center">
  
  <br />
  <br />
  
  ## 👨‍💻 Conceptualized & Developed By
  
  # *Ankit Basu*
  *Full Stack Developer | Creative Technologist | AI Engineer*

  <br />

### 🌐 **Connect With Me**

[![GitHub](https://img.shields.io/badge/GitHub-Ankit%20Basu-181717?style=for-the-badge&logo=github)](https://github.com/ankit-basu)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/ankit-basu-4a6774297/)

  <br />
  
  © 2025 Made by Ankit Basu. All Rights Reserved.

</div>
