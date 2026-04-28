"""
ml_trainer.py
Trains all ML models from the generated CSV datasets.
Run: python ml_trainer.py
Saves trained models to models/ directory.

Models trained:
  1. Delay Predictor        — Random Forest Classifier (predicts if shipment will be delayed)
  2. Transit Time Regressor — Gradient Boosting Regressor (predicts exact transit days)
  3. Anomaly Detector       — Isolation Forest (detects unusual shipments)
  4. Demand Forecaster      — Linear + Seasonal model with Ridge Regression
  5. Supplier Scorer        — Random Forest Regressor (scores supplier reliability)
  6. Inventory Risk Model   — Random Forest Classifier (predicts stockout risk)
  7. Route Clusterer        — KMeans (clusters routes by performance)
"""

import pandas as pd
import numpy as np
import os, json, joblib
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingRegressor, IsolationForest
from sklearn.linear_model import Ridge
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, r2_score, mean_absolute_error, classification_report
from sklearn.cluster import KMeans
from sklearn.pipeline import Pipeline

os.makedirs("models", exist_ok=True)

def log(msg): print(f"  {msg}")

# ─── Load datasets ──────────────────────────────────────────────────────────
print("\n📂 Loading datasets...")
df_ship = pd.read_csv("data/shipments.csv")
df_sup  = pd.read_csv("data/suppliers.csv")
df_inv  = pd.read_csv("data/inventory.csv")
df_dem  = pd.read_csv("data/demand.csv")
print(f"  Shipments : {len(df_ship):,} rows")
print(f"  Suppliers : {len(df_sup):,} rows")
print(f"  Inventory : {len(df_inv):,} rows")
print(f"  Demand    : {len(df_dem):,} rows")

# ─── Encoders ──────────────────────────────────────────────────────────────
encoders = {}

def fit_encode(df, cols):
    for col in cols:
        le = LabelEncoder()
        df[col + "_enc"] = le.fit_transform(df[col].astype(str))
        encoders[col] = le
    return df

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 1: Delay Predictor (Random Forest Classifier)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n🌲 Training Model 1: Delay Predictor (Random Forest Classifier)...")

df1 = df_ship.copy()
df1 = fit_encode(df1, ["origin","destination","supplier","carrier","transport_mode","product"])

FEAT1 = [
    "month","quarter","day_of_week","is_monsoon",
    "origin_enc","destination_enc","supplier_enc","carrier_enc","transport_mode_enc","product_enc",
    "supplier_reliability","carrier_reliability",
    "distance_km","quantity_units","weight_kg","total_value_inr","base_transit_days","gst_rate"
]
X1 = df1[FEAT1]
y1 = df1["is_delayed"]

X1_train, X1_test, y1_train, y1_test = train_test_split(X1, y1, test_size=0.2, random_state=42)

rf_delay = RandomForestClassifier(n_estimators=120, max_depth=12, min_samples_split=5, random_state=42, n_jobs=-1)
rf_delay.fit(X1_train, y1_train)
y1_pred = rf_delay.predict(X1_test)
acc = accuracy_score(y1_test, y1_pred)
log(f"Accuracy: {acc:.4f} ({acc*100:.1f}%)")
log(f"Feature importances (top 5): {sorted(zip(FEAT1, rf_delay.feature_importances_), key=lambda x: -x[1])[:5]}")

joblib.dump(rf_delay,  "models/delay_predictor.pkl")
joblib.dump(FEAT1,     "models/delay_features.pkl")
joblib.dump(encoders,  "models/label_encoders.pkl")
print("  ✓ Saved: models/delay_predictor.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 2: Transit Time Regressor (Gradient Boosting)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n📈 Training Model 2: Transit Time Regressor (Gradient Boosting)...")

X2 = df1[FEAT1]
y2 = df1["actual_transit_days"]

X2_train, X2_test, y2_train, y2_test = train_test_split(X2, y2, test_size=0.2, random_state=42)

gb_transit = GradientBoostingRegressor(n_estimators=100, max_depth=6, learning_rate=0.1, random_state=42)
gb_transit.fit(X2_train, y2_train)
y2_pred = gb_transit.predict(X2_test)
r2  = r2_score(y2_test, y2_pred)
mae = mean_absolute_error(y2_test, y2_pred)
log(f"R² Score: {r2:.4f}  |  MAE: {mae:.3f} days")

joblib.dump(gb_transit, "models/transit_regressor.pkl")
print("  ✓ Saved: models/transit_regressor.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 3: Anomaly Detector (Isolation Forest)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n🔍 Training Model 3: Anomaly Detector (Isolation Forest)...")

FEAT3 = ["distance_km","quantity_units","weight_kg","total_value_inr",
         "base_transit_days","actual_transit_days","delay_days",
         "supplier_reliability","carrier_reliability"]
X3 = df1[FEAT3]

scaler3 = StandardScaler()
X3_scaled = scaler3.fit_transform(X3)

iso_forest = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso_forest.fit(X3_scaled)

anomaly_scores = iso_forest.decision_function(X3_scaled)
preds = iso_forest.predict(X3_scaled)
n_anomalies = (preds == -1).sum()
log(f"Detected {n_anomalies} anomalies ({n_anomalies/len(df1)*100:.1f}%) in training data")

joblib.dump(iso_forest, "models/anomaly_detector.pkl")
joblib.dump(scaler3,    "models/anomaly_scaler.pkl")
joblib.dump(FEAT3,      "models/anomaly_features.pkl")
print("  ✓ Saved: models/anomaly_detector.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 4: Demand Forecaster (Ridge Regression with seasonal features)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n📊 Training Model 4: Demand Forecaster (Ridge Regression + Seasonal Features)...")

df4 = df_dem.copy()
le_prod4 = LabelEncoder()
le_city4 = LabelEncoder()
df4["product_enc"] = le_prod4.fit_transform(df4["product"])
df4["city_enc"]    = le_city4.fit_transform(df4["city"])
df4["sin_month"]   = np.sin(2 * np.pi * df4["month"] / 12)
df4["cos_month"]   = np.cos(2 * np.pi * df4["month"] / 12)

FEAT4 = ["month","sin_month","cos_month","product_enc","city_enc","city_factor","base_demand"]
X4 = df4[FEAT4]
y4 = df4["demand_units"]

X4_train, X4_test, y4_train, y4_test = train_test_split(X4, y4, test_size=0.2, random_state=42)

scaler4 = StandardScaler()
X4_train_s = scaler4.fit_transform(X4_train)
X4_test_s  = scaler4.transform(X4_test)

ridge = Ridge(alpha=1.0)
ridge.fit(X4_train_s, y4_train)
y4_pred = ridge.predict(X4_test_s)
r2_4  = r2_score(y4_test, y4_pred)
mae_4 = mean_absolute_error(y4_test, y4_pred)
log(f"R² Score: {r2_4:.4f}  |  MAE: {mae_4:.1f} units")

joblib.dump(ridge,   "models/demand_forecaster.pkl")
joblib.dump(scaler4, "models/demand_scaler.pkl")
joblib.dump(FEAT4,   "models/demand_features.pkl")
joblib.dump(le_prod4,"models/demand_product_enc.pkl")
joblib.dump(le_city4,"models/demand_city_enc.pkl")
print("  ✓ Saved: models/demand_forecaster.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 5: Supplier Scorer (Random Forest Regressor)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n🏭 Training Model 5: Supplier Scorer (Random Forest Regressor)...")

df5 = df_sup.copy()
le_sup5 = LabelEncoder()
le_cat5 = LabelEncoder()
df5["supplier_enc"] = le_sup5.fit_transform(df5["supplier"])
df5["category_enc"] = le_cat5.fit_transform(df5["category"])
df5["performance_score"] = (
    df5["on_time_rate"] * 0.4 +
    (1 - df5["defect_rate"]) * 0.3 +
    df5["invoice_accuracy"] * 0.15 +
    (df5["responsiveness_score"] / 5) * 0.15
)

FEAT5 = ["month","orders_count","on_time_rate","defect_rate","avg_lead_time_days",
         "invoice_accuracy","responsiveness_score","category_enc"]
X5 = df5[FEAT5]
y5 = df5["performance_score"]

X5_train, X5_test, y5_train, y5_test = train_test_split(X5, y5, test_size=0.2, random_state=42)

rf_supplier = RandomForestRegressor(n_estimators=100, max_depth=8, random_state=42, n_jobs=-1)
rf_supplier.fit(X5_train, y5_train)
y5_pred = rf_supplier.predict(X5_test)
r2_5 = r2_score(y5_test, y5_pred)
log(f"R² Score: {r2_5:.4f}")

joblib.dump(rf_supplier, "models/supplier_scorer.pkl")
joblib.dump(FEAT5,       "models/supplier_features.pkl")
joblib.dump(le_sup5,     "models/supplier_enc.pkl")
print("  ✓ Saved: models/supplier_scorer.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 6: Inventory Risk Classifier (Random Forest)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n📦 Training Model 6: Inventory Risk Classifier (Random Forest)...")

df6 = df_inv.copy()
FEAT6 = ["month","current_stock","capacity","reorder_level","safety_stock",
         "demand_rate_day","utilization_pct","days_of_supply"]
X6 = df6[FEAT6]
y6 = df6["stockout_risk"]

X6_train, X6_test, y6_train, y6_test = train_test_split(X6, y6, test_size=0.2, random_state=42)

rf_inv = RandomForestClassifier(n_estimators=80, max_depth=8, random_state=42, n_jobs=-1)
rf_inv.fit(X6_train, y6_train)
y6_pred = rf_inv.predict(X6_test)
acc6 = accuracy_score(y6_test, y6_pred)
log(f"Accuracy: {acc6:.4f} ({acc6*100:.1f}%)")

joblib.dump(rf_inv, "models/inventory_risk.pkl")
joblib.dump(FEAT6,  "models/inventory_features.pkl")
print("  ✓ Saved: models/inventory_risk.pkl")

# ═══════════════════════════════════════════════════════════════════════════════
# MODEL 7: Route Clusterer (KMeans — 4 performance clusters)
# ═══════════════════════════════════════════════════════════════════════════════
print("\n🗺  Training Model 7: Route Clusterer (KMeans, k=4)...")

route_feats = df1.groupby(["origin","destination"]).agg(
    avg_delay_days=("delay_days","mean"),
    delay_rate=("is_delayed","mean"),
    avg_transit=("actual_transit_days","mean"),
    shipment_count=("shipment_id","count"),
    avg_value=("total_value_inr","mean"),
).reset_index()

scaler7 = StandardScaler()
X7 = scaler7.fit_transform(route_feats[["avg_delay_days","delay_rate","avg_transit","shipment_count"]])

kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
route_feats["cluster"] = kmeans.fit_predict(X7)

# Label clusters
centers = kmeans.cluster_centers_
cluster_labels = {}
for i, c in enumerate(centers):
    if c[1] < 0:   cluster_labels[i] = "Excellent"
    elif c[1] < 0.5: cluster_labels[i] = "Good"
    elif c[1] < 1.0: cluster_labels[i] = "Average"
    else:            cluster_labels[i] = "Needs Attention"

route_feats["cluster_label"] = route_feats["cluster"].map(cluster_labels)
route_feats.to_csv("data/route_clusters.csv", index=False)

joblib.dump(kmeans,  "models/route_clusterer.pkl")
joblib.dump(scaler7, "models/route_scaler.pkl")
log(f"Clustered {len(route_feats)} routes into 4 performance groups")
log(f"Cluster distribution: {dict(route_feats['cluster_label'].value_counts())}")
print("  ✓ Saved: models/route_clusterer.pkl")

# ─── Save model metadata ──────────────────────────────────────────────────────
metadata = {
    "trained_at": pd.Timestamp.now().isoformat(),
    "dataset_sizes": {
        "shipments": len(df_ship),
        "suppliers": len(df_sup),
        "inventory": len(df_inv),
        "demand":    len(df_dem),
    },
    "model_performance": {
        "delay_predictor_accuracy":    round(acc, 4),
        "transit_regressor_r2":        round(r2, 4),
        "transit_regressor_mae_days":  round(mae, 3),
        "demand_forecaster_r2":        round(r2_4, 4),
        "demand_forecaster_mae_units": round(mae_4, 1),
        "supplier_scorer_r2":          round(r2_5, 4),
        "inventory_risk_accuracy":     round(acc6, 4),
        "anomaly_contamination":       0.05,
        "route_clusters":              4,
    },
    "features": {
        "delay_predictor":   FEAT1,
        "transit_regressor": FEAT1,
        "anomaly_detector":  FEAT3,
        "demand_forecaster": FEAT4,
        "supplier_scorer":   FEAT5,
        "inventory_risk":    FEAT6,
    }
}
with open("models/metadata.json", "w") as f:
    json.dump(metadata, f, indent=2)

print("\n" + "="*60)
print("✅ ALL 7 ML MODELS TRAINED AND SAVED!")
print("="*60)
for k, v in metadata["model_performance"].items():
    print(f"   {k}: {v}")
print(f"\n   Models saved to: models/")
print(f"   Run: python main.py to start the API server")
