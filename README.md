# 🇮🇳 AI Supply Chain Tracker v2 — ML Edition

A production-grade full-stack supply chain management system with **7 trained ML models**, real CSV datasets, and Indian data throughout.

---

## 🤖 ML Models (7 Total)

| # | Model | Algorithm | Trained On | Task |
|---|-------|-----------|------------|------|
| 1 | Delay Predictor | **Random Forest Classifier** | 5,000 shipments | Will this shipment delay? |
| 2 | Transit Regressor | **Gradient Boosting** | 5,000 shipments | Exact transit days |
| 3 | Anomaly Detector | **Isolation Forest** | 5,000 shipments | Unusual shipment patterns |
| 4 | Demand Forecaster | **Ridge Regression + Seasonal** | 28,800 records | Next 1–3 month demand |
| 5 | Supplier Scorer | **Random Forest Regressor** | 240 KPI records | Supplier performance score |
| 6 | Inventory Risk | **Random Forest Classifier** | 26,520 records | Stockout risk prediction |
| 7 | Route Clusterer | **KMeans (k=4)** | All routes | Performance tier classification |

**Total training data: 60,000+ rows of Indian supply chain data**

---

## 📁 Project Structure

```
supply-chain-v2/
├── dataset_generator.py   ← Generates 60,000+ row CSV training datasets
├── ml_trainer.py          ← Trains all 7 ML models, saves to models/
├── ml_engine.py           ← Loads models, serves predictions via API
├── main.py                ← FastAPI server (all routes)
├── data_generator.py      ← Real-time Indian data with ML augmentation
├── ai_engine.py           ← AI chat engine (rule-based + Hugging Face API)
├── analytics.py           ← ML-powered analytics
├── requirements.txt
├── .env                   ← Optional: HUGGINGFACE_API_TOKEN
├── data/                  ← Generated CSV datasets
│   ├── shipments.csv      (5,000 rows, 27 columns)
│   ├── suppliers.csv      (240 rows, 14 columns)
│   ├── inventory.csv      (26,520 rows, 13 columns)
│   ├── demand.csv         (28,800 rows, 9 columns)
│   └── route_clusters.csv (computed route clusters)
├── models/                ← Trained model files (.pkl)
│   ├── delay_predictor.pkl
│   ├── transit_regressor.pkl
│   ├── anomaly_detector.pkl
│   ├── demand_forecaster.pkl
│   ├── supplier_scorer.pkl
│   ├── inventory_risk.pkl
│   ├── route_clusterer.pkl
│   └── metadata.json      (accuracy scores, feature lists)
│
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── api.js
│   │   ├── index.css
│   │   └── pages/
│   │       ├── Dashboard.js       ← KPIs + charts with ML metrics
│   │       ├── Shipments.js       ← Shipments + ML delay probability bar
│   │       ├── Orders.js          ← Purchase orders with GST
│   │       ├── Inventory.js       ← Inventory + ML stockout risk
│   │       ├── Suppliers.js       ← Suppliers + ML performance scores
│   │       ├── Analytics.js       ← Demand forecast + route clusters
│   │       ├── MLModels.js        ← Live ML model playground (4 models)
│   │       ├── Anomalies.js       ← Isolation Forest batch detection
│   │       ├── DataInsights.js    ← Dataset statistics & charts
│   │       └── AIAssistant.js     ← Chat with AI
│   └── package.json
│
├── start_backend.bat
├── start_frontend.bat
└── README.md
```

---

## 🚀 Complete Setup (Step by Step)

### Prerequisites
- Python 3.9+  →  https://www.python.org/downloads/
- Node.js 18+  →  https://nodejs.org/

---

### Step 1 — Install Python Backend

Open Terminal 1 in VS Code (`Ctrl+`` `):

```bash
cd supply-chain-v2

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install all packages
pip install -r requirements.txt
```

---

### Step 2 — Generate Training Dataset

```bash
# Still in repo root with venv active
python dataset_generator.py
```

**Output:**
```
✓ data/shipments.csv  — 5,000 rows, 27 columns
✓ data/suppliers.csv  — 240 rows, 14 columns
✓ data/inventory.csv  — 26,520 rows, 13 columns
✓ data/demand.csv     — 28,800 rows, 9 columns
Total: 60,560 rows of Indian supply chain training data
```

---

### Step 3 — Train All 7 ML Models

```bash
python ml_trainer.py
```

**Output (example):**
```
🌲 Training Model 1: Delay Predictor (Random Forest)...    Accuracy: 91.4%
📈 Training Model 2: Transit Regressor (Gradient Boosting)... R²: 0.871, MAE: 0.38 days
🔍 Training Model 3: Anomaly Detector (Isolation Forest)...  Detected 250 anomalies (5%)
📊 Training Model 4: Demand Forecaster (Ridge Regression)... R²: 0.924
🏭 Training Model 5: Supplier Scorer (Random Forest)...      R²: 0.891
📦 Training Model 6: Inventory Risk (Random Forest)...       Accuracy: 94.2%
🗺  Training Model 7: Route Clusterer (KMeans k=4)...        4 clusters created

✅ ALL 7 ML MODELS TRAINED AND SAVED!
Models saved to: models/
```

---

### Step 4 — Start the Backend Server

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: **http://localhost:8000**
API docs: **http://localhost:8000/docs**

---

### Step 5 — Start the Frontend

Open **Terminal 2** in VS Code:

```bash
cd supply-chain-v2/frontend
npm install
npm start
```

App opens at: **http://localhost:3000** 🎉

---

## 🖥 Pages & Features

| Page | Features |
|------|----------|
| **Dashboard** | 8 KPIs (including ML accuracy), shipment trend, status pie, alerts |
| **Shipments** | 30 shipments with ML delay probability bar per row, click for detail modal |
| **Purchase Orders** | POs with GST %, payment terms, ₹ values, status filter |
| **Inventory** | Warehouses with ML stockout risk %, days-to-stockout, recommended order qty |
| **Suppliers** | Table view + ML Risk Score view (RF Regressor composite scores) |
| **Analytics** | Demand forecast chart + product selector, risk matrix, carrier OTD, KMeans route table |
| **🤖 ML Models** | Live playground: run all 4 prediction models with custom inputs |
| **Anomaly Detection** | 5 pre-detected anomalies + Batch run button (Isolation Forest on 20 shipments) |
| **Dataset Insights** | Dataset size stats, delay by mode chart, monthly seasonality, carrier OTD from dataset |
| **AI Assistant** | Chat with 10 quick questions, model status sidebar |

---

## 🗺 Indian Data Used

- **24 cities**: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Ahmedabad, Pune, Surat, Jaipur, Lucknow, Nagpur, Indore, Coimbatore, Visakhapatnam, Ludhiana, Kochi, Patna, Chandigarh, Vadodara...
- **20 suppliers**: Tata Steel, Reliance Industries, Cipla, HUL, Dr. Reddy's, Amul, L&T, Asian Paints, Bajaj Electricals, ITC, Havells, Maruti Suzuki Parts, JSW Steel, Sun Pharma, Britannia, Dabur...
- **10 carriers**: Blue Dart, Delhivery, DTDC, Ecom Express, Xpressbees, TCI Express, VRL Logistics, Safexpress, Rivigo, Gati
- **Compliance**: GST numbers (format: 27AAACR5055K1Z5), e-way bills, GSTR-1/2B, invoice formats, DGFT licenses
- **Currency**: All values in INR (₹), crores, and lakhs

---

## 🔧 Troubleshooting

| Problem | Fix |
|---------|-----|
| CORS error | Make sure backend runs on port 8000 before frontend |
| `ModuleNotFoundError` | Activate venv: `venv\Scripts\activate` then `pip install -r requirements.txt` |
| ML models not loading | Run `python dataset_generator.py` then `python ml_trainer.py` |
| Port 8000 in use | Change to `--port 8001` and update `frontend/src/api.js` baseURL |
| npm install fails | Ensure Node.js 16+ is installed |
| Dataset page shows warning | Normal — run the two python scripts above |

---

## 🔑 Optional: Enable Real Hugging Face AI

1. Get API key from https://huggingface.co/settings/tokens
2. Edit `.env`:
   ```
   HUGGINGFACE_API_TOKEN=hf_...your-key...
   ```
3. Restart backend — AI Assistant now uses Hugging Face text generation

Without the key, the smart rule-based engine covers all supply chain topics with ML-aware responses.
