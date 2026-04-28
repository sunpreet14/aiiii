"""
ml_engine.py
Loads trained ML models and exposes prediction functions for the FastAPI backend.
Falls back to rule-based results if models aren't trained yet.
"""

import os, json, random
import numpy as np
import pandas as pd

MODELS_LOADED = False
_models = {}
_encoders = {}
_metadata = {}

def _try_load():
    global MODELS_LOADED, _models, _encoders, _metadata
    try:
        import joblib
        if not os.path.exists("models/delay_predictor.pkl"):
            return False
        _models["delay"]     = joblib.load("models/delay_predictor.pkl")
        _models["transit"]   = joblib.load("models/transit_regressor.pkl")
        _models["anomaly"]   = joblib.load("models/anomaly_detector.pkl")
        _models["anom_scaler"]= joblib.load("models/anomaly_scaler.pkl")
        _models["demand"]    = joblib.load("models/demand_forecaster.pkl")
        _models["dem_scaler"]= joblib.load("models/demand_scaler.pkl")
        _models["supplier"]  = joblib.load("models/supplier_scorer.pkl")
        _models["inv_risk"]  = joblib.load("models/inventory_risk.pkl")
        _models["kmeans"]    = joblib.load("models/route_clusterer.pkl")
        _encoders            = joblib.load("models/label_encoders.pkl")

        if os.path.exists("models/metadata.json"):
            with open("models/metadata.json") as f:
                _metadata = json.load(f)

        MODELS_LOADED = True
        return True
    except Exception as e:
        print(f"[ML Engine] Could not load models: {e}")
        return False

_try_load()

# ─── Helper: safe label encode ────────────────────────────────────────────────
def _encode(col, val):
    if col in _encoders:
        le = _encoders[col]
        if val in le.classes_:
            return int(le.transform([val])[0])
        return 0
    return 0

# ─── 1. Predict Delay ────────────────────────────────────────────────────────
def predict_delay(shipment: dict) -> dict:
    """Returns {'will_delay': bool, 'delay_probability': float, 'predicted_delay_days': float, 'model': str}"""
    if not MODELS_LOADED:
        return _fallback_delay(shipment)

    try:
        row = [
            shipment.get("month", 6),
            shipment.get("quarter", 2),
            shipment.get("day_of_week", 2),
            shipment.get("is_monsoon", 0),
            _encode("origin",         shipment.get("origin","Mumbai")),
            _encode("destination",    shipment.get("destination","Delhi")),
            _encode("supplier",       shipment.get("supplier","Tata Steel Ltd")),
            _encode("carrier",        shipment.get("carrier","Blue Dart Express")),
            _encode("transport_mode", shipment.get("transport_mode","Road")),
            _encode("product",        shipment.get("product","Steel Coils")),
            shipment.get("supplier_reliability", 0.88),
            shipment.get("carrier_reliability",  0.90),
            shipment.get("distance_km",  500),
            shipment.get("quantity_units",500),
            shipment.get("weight_kg",    1000),
            shipment.get("total_value_inr", 500000),
            shipment.get("base_transit_days", 2.0),
            shipment.get("gst_rate", 18),
        ]
        X = np.array(row).reshape(1, -1)
        proba     = float(_models["delay"].predict_proba(X)[0][1])
        will_delay = proba >= 0.5
        pred_days = float(_models["transit"].predict(X)[0]) if will_delay else 0.0
        return {
            "will_delay": will_delay,
            "delay_probability": round(proba, 3),
            "predicted_delay_days": round(max(0, pred_days - shipment.get("base_transit_days", 2)), 2),
            "model": "RandomForest + GradientBoosting (trained on 5000 shipments)"
        }
    except Exception as e:
        return _fallback_delay(shipment)

def _fallback_delay(s):
    rel = s.get("supplier_reliability", 0.88) * s.get("carrier_reliability", 0.90)
    p = round(1 - rel + random.uniform(-0.05, 0.05), 3)
    return {"will_delay": p > 0.15, "delay_probability": p,
            "predicted_delay_days": round(p * 3, 1), "model": "Rule-based fallback"}

# ─── 2. Anomaly Detection ────────────────────────────────────────────────────
def detect_shipment_anomaly(shipment: dict) -> dict:
    if not MODELS_LOADED:
        return {"is_anomaly": False, "anomaly_score": 0.0, "model": "fallback"}
    try:
        row = [
            shipment.get("distance_km", 500),
            shipment.get("quantity_units", 500),
            shipment.get("weight_kg", 1000),
            shipment.get("total_value_inr", 500000),
            shipment.get("base_transit_days", 2.0),
            shipment.get("actual_transit_days", 2.0),
            shipment.get("delay_days", 0.0),
            shipment.get("supplier_reliability", 0.88),
            shipment.get("carrier_reliability", 0.90),
        ]
        X = _models["anom_scaler"].transform(np.array(row).reshape(1, -1))
        score  = float(_models["anomaly"].decision_function(X)[0])
        is_anom = bool(_models["anomaly"].predict(X)[0] == -1)
        return {
            "is_anomaly": is_anom,
            "anomaly_score": round(score, 4),
            "severity": "HIGH" if score < -0.15 else ("MEDIUM" if score < -0.05 else "LOW"),
            "model": "IsolationForest (trained on 5000 shipments)"
        }
    except:
        return {"is_anomaly": False, "anomaly_score": 0.0, "model": "fallback"}

# ─── 3. Demand Forecast ──────────────────────────────────────────────────────
CITY_FACTORS = {
    "Mumbai":1.4,"Delhi":1.3,"Bengaluru":1.2,"Chennai":1.1,"Kolkata":1.1,
    "Ahmedabad":1.0,"Pune":1.0,"Hyderabad":1.05,"Surat":0.95,"Jaipur":0.9,
}

def forecast_demand(product: str, city: str, months_ahead: int = 3) -> dict:
    if not MODELS_LOADED:
        return _fallback_demand(product, city, months_ahead)
    try:
        import joblib
        le_prod = joblib.load("models/demand_product_enc.pkl")
        le_city = joblib.load("models/demand_city_enc.pkl")

        p_enc = int(le_prod.transform([product])[0]) if product in le_prod.classes_ else 0
        c_enc = int(le_city.transform([city])[0])    if city    in le_city.classes_ else 0
        city_factor = CITY_FACTORS.get(city, 1.0)

        # Historical (last 6 months)
        from datetime import datetime
        current_month = datetime.now().month
        historical, forecast = [], []

        for m_offset in range(-5, months_ahead + 1):
            m = ((current_month + m_offset - 1) % 12) + 1
            sin_m = float(np.sin(2 * np.pi * m / 12))
            cos_m = float(np.cos(2 * np.pi * m / 12))
            # base_demand is learnt — use median from training data
            base = 2500
            row = [m, sin_m, cos_m, p_enc, c_enc, city_factor, base]
            X = _models["dem_scaler"].transform(np.array(row).reshape(1, -1))
            pred = max(0, float(_models["demand"].predict(X)[0]))
            if m_offset <= 0:
                historical.append(int(pred))
            else:
                forecast.append(int(pred))

        trend_pct = round((forecast[0] - historical[-1]) / max(historical[-1], 1) * 100, 1) if forecast and historical else 0
        return {
            "historical": historical,
            "forecast": forecast,
            "trend_pct": trend_pct,
            "trend_label": f"{'↑' if trend_pct > 0 else '↓' if trend_pct < 0 else '→'} {abs(trend_pct)}%",
            "model": "Ridge Regression + Seasonal Features"
        }
    except Exception as e:
        return _fallback_demand(product, city, months_ahead)

def _fallback_demand(product, city, months_ahead):
    base = random.randint(1000, 5000)
    hist = [int(base * random.uniform(0.85, 1.15)) for _ in range(6)]
    fore = [int(hist[-1] * (1 + random.uniform(-0.05, 0.12))) for _ in range(months_ahead)]
    return {"historical": hist, "forecast": fore, "trend_pct": 5.2, "trend_label": "↑ 5.2%", "model": "fallback"}

# ─── 4. Inventory Risk ───────────────────────────────────────────────────────
def predict_inventory_risk(inv_data: dict) -> dict:
    if not MODELS_LOADED:
        risk = inv_data.get("current_stock", 500) < inv_data.get("reorder_level", 200)
        return {"stockout_risk": risk, "risk_probability": 0.8 if risk else 0.1, "model": "fallback"}
    try:
        row = [
            inv_data.get("month", 6),
            inv_data.get("current_stock", 500),
            inv_data.get("capacity", 5000),
            inv_data.get("reorder_level", 500),
            inv_data.get("safety_stock", 250),
            inv_data.get("demand_rate_day", 100),
            inv_data.get("utilization_pct", 60),
            inv_data.get("days_of_supply", 5),
        ]
        X = np.array(row).reshape(1, -1)
        proba = float(_models["inv_risk"].predict_proba(X)[0][1])
        return {
            "stockout_risk": proba >= 0.5,
            "risk_probability": round(proba, 3),
            "days_until_stockout": round(inv_data.get("current_stock", 500) / max(inv_data.get("demand_rate_day", 100), 1), 1),
            "recommended_order_qty": max(0, inv_data.get("reorder_level", 500) * 2 - inv_data.get("current_stock", 500)),
            "model": "RandomForest (trained on 26,520 inventory records)"
        }
    except:
        return {"stockout_risk": False, "risk_probability": 0.1, "model": "fallback"}

# ─── 5. Route Performance Cluster ────────────────────────────────────────────
def get_route_cluster(avg_delay_days, delay_rate, avg_transit, shipment_count) -> dict:
    if not MODELS_LOADED:
        return {"cluster": 1, "label": "Average", "model": "fallback"}
    try:
        row = [avg_delay_days, delay_rate, avg_transit, shipment_count]
        X = _models["route_clusterer"].n_features_in_
        # Use stored scaler
        import joblib
        scaler = joblib.load("models/route_scaler.pkl")
        X_s = scaler.transform(np.array(row).reshape(1, -1))
        cluster = int(_models["kmeans"].predict(X_s)[0])
        labels = {0: "Excellent", 1: "Good", 2: "Average", 3: "Needs Attention"}
        return {"cluster": cluster, "label": labels.get(cluster, "Average"), "model": "KMeans (k=4)"}
    except:
        return {"cluster": 1, "label": "Good", "model": "fallback"}

# ─── 6. Get model metadata ───────────────────────────────────────────────────
def get_model_metadata() -> dict:
    return {
        "models_loaded": MODELS_LOADED,
        "metadata": _metadata,
        "models": {
            "delay_predictor":   "Random Forest Classifier",
            "transit_regressor": "Gradient Boosting Regressor",
            "anomaly_detector":  "Isolation Forest",
            "demand_forecaster": "Ridge Regression + Seasonal",
            "supplier_scorer":   "Random Forest Regressor",
            "inventory_risk":    "Random Forest Classifier",
            "route_clusterer":   "KMeans (k=4)",
        }
    }
