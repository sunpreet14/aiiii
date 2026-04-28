"""
main.py  —  AI Supply Chain Tracker v2 (India)
FastAPI backend with 7 ML models + real dataset-driven analytics
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from flask import Flask, jsonify, request
from pydantic import BaseModel
from typing import Optional, List
import json, os
from datetime import datetime

from data_generator import IndianSupplyChainData
from ai_engine      import SupplyChainAI
from analytics      import SupplyChainAnalytics
import ml_engine

app = FastAPI(title="AI Supply Chain Tracker v2 — India", version="2.0.0")
flask_app = Flask(__name__)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

data_gen  = IndianSupplyChainData()
ai_engine = SupplyChainAI()
analytics = SupplyChainAnalytics()

# ─── Request Models ────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    message: str
    context: Optional[str] = None

class DelayPredictRequest(BaseModel):
    origin: str
    destination: str
    supplier: str
    carrier: str
    transport_mode: str
    product: str
    distance_km: int
    quantity_units: int
    weight_kg: float
    total_value_inr: float
    month: int
    supplier_reliability: float = 0.88
    carrier_reliability: float  = 0.90
    gst_rate: int = 18

class AnomalyCheckRequest(BaseModel):
    distance_km: int
    quantity_units: int
    weight_kg: float
    total_value_inr: float
    base_transit_days: float
    actual_transit_days: float
    delay_days: float = 0.0
    supplier_reliability: float = 0.88
    carrier_reliability: float  = 0.90

class DemandForecastRequest(BaseModel):
    product: str
    city: str
    months_ahead: int = 3

class InventoryRiskRequest(BaseModel):
    current_stock: int
    capacity: int
    reorder_level: int
    safety_stock: int
    demand_rate_day: int
    month: int = 6

# ─── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "AI Supply Chain Tracker v2 — India", "ml_models": ml_engine.MODELS_LOADED}

# ─── Dashboard & Operational Data ─────────────────────────────────────────────

@app.get("/api/dashboard")
def get_dashboard():        return data_gen.get_dashboard_data()

@app.get("/api/shipments")
def get_shipments(limit: int = 20): return data_gen.get_shipments(limit)

@app.get("/api/shipment/{shipment_id}")
def get_shipment_detail(shipment_id: str):
    d = data_gen.get_shipment_detail(shipment_id)
    if not d: raise HTTPException(404, "Shipment not found")
    # Augment with ML prediction
    d["ml_delay_prediction"] = ml_engine.predict_delay({
        "origin": d["origin"]["city"],
        "destination": d["destination"]["city"],
        "supplier": d["supplier"],
        "carrier": d["carrier"],
        "transport_mode": d["transport_mode"],
        "product": d["product"],
        "distance_km": 800,
        "quantity_units": d["quantity_units"],
        "weight_kg": d["weight_kg"],
        "total_value_inr": d["value_inr"],
        "month": datetime.now().month,
        "base_transit_days": 2.5,
        "gst_rate": 18,
    })
    return d

@app.get("/api/suppliers")  
def get_suppliers():   return data_gen.get_suppliers()

@app.get("/api/inventory")  
def get_inventory():   return data_gen.get_inventory_with_ml()

@app.get("/api/routes")     
def get_routes():      return data_gen.get_routes()

@app.get("/api/orders")
def get_orders(limit: int = 15): return data_gen.get_orders(limit)

@app.get("/api/alerts")     
def get_alerts():      return data_gen.get_alerts()

@app.get("/api/map-data")   
def get_map_data():    return data_gen.get_map_data()

# ─── ML Endpoints ─────────────────────────────────────────────────────────────

@app.get("/api/ml/status")
def ml_status():
    """Check if ML models are trained and loaded"""
    return ml_engine.get_model_metadata()

@app.post("/api/ml/predict-delay")
def predict_delay(req: DelayPredictRequest):
    """ML: Predict if a shipment will be delayed (Random Forest)"""
    import math
    result = ml_engine.predict_delay({
        **req.dict(),
        "quarter": (req.month - 1) // 3 + 1,
        "day_of_week": datetime.now().weekday(),
        "is_monsoon": int(req.month in [6, 7, 8, 9]),
        "base_transit_days": round(req.distance_km / 600, 1),
    })
    return result

@app.post("/api/ml/detect-anomaly")
def detect_anomaly(req: AnomalyCheckRequest):
    """ML: Detect if a shipment is anomalous (Isolation Forest)"""
    return ml_engine.detect_shipment_anomaly(req.dict())

@app.post("/api/ml/forecast-demand")
def forecast_demand(req: DemandForecastRequest):
    """ML: Forecast demand for a product in a city (Ridge Regression)"""
    return ml_engine.forecast_demand(req.product, req.city, req.months_ahead)

@app.post("/api/ml/inventory-risk")
def inventory_risk(req: InventoryRiskRequest):
    """ML: Predict stockout risk for inventory item (Random Forest)"""
    d = req.dict()
    d["utilization_pct"] = round(d["current_stock"] / max(d["capacity"], 1) * 100, 1)
    d["days_of_supply"]  = round(d["current_stock"] / max(d["demand_rate_day"], 1), 1)
    return ml_engine.predict_inventory_risk(d)

@app.get("/api/ml/anomalies-batch")
def get_batch_anomalies():
    """ML: Run anomaly detection on recent shipments batch"""
    return analytics.ml_anomaly_batch()

@app.get("/api/ml/route-analysis")
def get_route_analysis():
    """ML: Route clustering + delay prediction per route"""
    return analytics.ml_route_analysis()

@app.get("/api/ml/supplier-risk")
def get_supplier_risk():
    """ML: Supplier performance scoring + risk ranking"""
    return analytics.ml_supplier_risk()

# ─── Analytics ────────────────────────────────────────────────────────────────

@app.get("/api/analytics/demand-forecast")
def get_demand_forecast(): return analytics.demand_forecast()

@app.get("/api/analytics/risk-analysis")
def get_risk_analysis():   return analytics.risk_analysis()

@app.get("/api/analytics/performance")
def get_performance():     return analytics.performance_metrics()

@app.get("/api/analytics/dataset-insights")
def get_dataset_insights():
    """Statistics and insights from the training dataset"""
    return analytics.dataset_insights()

# ─── AI Chat ──────────────────────────────────────────────────────────────────

@app.get("/api/anomalies")
def get_anomalies():       return ai_engine.detect_anomalies()

@app.post("/api/chat")
def chat(msg: ChatMessage):
    ml_context = json.dumps(ml_engine.get_model_metadata()["metadata"].get("model_performance", {}))
    response = ai_engine.chat(msg.message, msg.context or ml_context)
    return {"response": response, "timestamp": datetime.now().isoformat()}

# Flask compatibility routes
@flask_app.route("/", methods=["GET"])
def flask_root():
    return jsonify(root())

@flask_app.route("/api/dashboard", methods=["GET"])
def flask_get_dashboard():
    return jsonify(get_dashboard())

@flask_app.route("/api/shipments", methods=["GET"])
def flask_get_shipments():
    limit = int(request.args.get("limit", 20))
    return jsonify(get_shipments(limit))

@flask_app.route("/api/shipment/<shipment_id>", methods=["GET"])
def flask_get_shipment_detail(shipment_id):
    try:
        return jsonify(get_shipment_detail(shipment_id))
    except HTTPException as exc:
        return jsonify({"detail": exc.detail}), exc.status_code

@flask_app.route("/api/suppliers", methods=["GET"])
def flask_get_suppliers():
    return jsonify(get_suppliers())

@flask_app.route("/api/inventory", methods=["GET"])
def flask_get_inventory():
    return jsonify(get_inventory())

@flask_app.route("/api/routes", methods=["GET"])
def flask_get_routes():
    return jsonify(get_routes())

@flask_app.route("/api/orders", methods=["GET"])
def flask_get_orders():
    limit = int(request.args.get("limit", 15))
    return jsonify(get_orders(limit))

@flask_app.route("/api/alerts", methods=["GET"])
def flask_get_alerts():
    return jsonify(get_alerts())

@flask_app.route("/api/map-data", methods=["GET"])
def flask_get_map_data():
    return jsonify(get_map_data())

@flask_app.route("/api/ml/status", methods=["GET"])
def flask_ml_status():
    return jsonify(ml_status())

@flask_app.route("/api/ml/predict-delay", methods=["POST"])
def flask_predict_delay():
    data = request.get_json() or {}
    return jsonify(predict_delay(DelayPredictRequest(**data)))

@flask_app.route("/api/ml/detect-anomaly", methods=["POST"])
def flask_detect_anomaly():
    data = request.get_json() or {}
    return jsonify(detect_anomaly(AnomalyCheckRequest(**data)))

@flask_app.route("/api/ml/forecast-demand", methods=["POST"])
def flask_forecast_demand():
    data = request.get_json() or {}
    return jsonify(forecast_demand(DemandForecastRequest(**data)))

@flask_app.route("/api/ml/inventory-risk", methods=["POST"])
def flask_inventory_risk():
    data = request.get_json() or {}
    return jsonify(inventory_risk(InventoryRiskRequest(**data)))

@flask_app.route("/api/ml/anomalies-batch", methods=["GET"])
def flask_get_batch_anomalies():
    return jsonify(get_batch_anomalies())

@flask_app.route("/api/ml/route-analysis", methods=["GET"])
def flask_get_route_analysis():
    return jsonify(get_route_analysis())

@flask_app.route("/api/ml/supplier-risk", methods=["GET"])
def flask_get_supplier_risk():
    return jsonify(get_supplier_risk())

@flask_app.route("/api/analytics/demand-forecast", methods=["GET"])
def flask_get_demand_forecast():
    return jsonify(get_demand_forecast())

@flask_app.route("/api/analytics/risk-analysis", methods=["GET"])
def flask_get_risk_analysis():
    return jsonify(get_risk_analysis())

@flask_app.route("/api/analytics/performance", methods=["GET"])
def flask_get_performance():
    return jsonify(get_performance())

@flask_app.route("/api/analytics/dataset-insights", methods=["GET"])
def flask_get_dataset_insights():
    return jsonify(get_dataset_insights())

@flask_app.route("/api/anomalies", methods=["GET"])
def flask_get_anomalies():
    return jsonify(get_anomalies())

@flask_app.route("/api/chat", methods=["POST"])
def flask_chat():
    data = request.get_json() or {}
    msg = ChatMessage(**data)
    return jsonify(chat(msg))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
