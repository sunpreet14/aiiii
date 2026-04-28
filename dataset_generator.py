"""
dataset_generator.py
Generates realistic Indian supply chain CSV datasets for ML training.
Run this once: python dataset_generator.py
It creates data/shipments.csv, data/suppliers.csv, data/inventory.csv, data/demand.csv
"""

import pandas as pd
import numpy as np
import os, random
from datetime import datetime, timedelta

random.seed(42)
np.random.seed(42)

os.makedirs("data", exist_ok=True)

# ─── Constants ────────────────────────────────────────────────────────────────

CITIES = [
    "Mumbai","Delhi","Bengaluru","Hyderabad","Chennai","Kolkata",
    "Ahmedabad","Pune","Surat","Jaipur","Lucknow","Nagpur",
    "Indore","Bhopal","Coimbatore","Visakhapatnam","Ludhiana",
    "Vadodara","Kochi","Patna","Chandigarh","Agra","Ranchi","Kanpur",
]

STATES = {
    "Mumbai":"Maharashtra","Delhi":"Delhi","Bengaluru":"Karnataka",
    "Hyderabad":"Telangana","Chennai":"Tamil Nadu","Kolkata":"West Bengal",
    "Ahmedabad":"Gujarat","Pune":"Maharashtra","Surat":"Gujarat",
    "Jaipur":"Rajasthan","Lucknow":"Uttar Pradesh","Nagpur":"Maharashtra",
    "Indore":"Madhya Pradesh","Bhopal":"Madhya Pradesh","Coimbatore":"Tamil Nadu",
    "Visakhapatnam":"Andhra Pradesh","Ludhiana":"Punjab","Vadodara":"Gujarat",
    "Kochi":"Kerala","Patna":"Bihar","Chandigarh":"Punjab","Agra":"Uttar Pradesh",
    "Ranchi":"Jharkhand","Kanpur":"Uttar Pradesh",
}

SUPPLIERS = [
    ("Tata Steel Ltd",        "Jamshedpur",  "Raw Materials",    0.95),
    ("Reliance Industries",   "Mumbai",      "Petrochemicals",   0.92),
    ("Infosys BPM",           "Bengaluru",   "Technology",       0.89),
    ("Mahindra Logistics",    "Mumbai",      "Logistics",        0.87),
    ("Godrej Consumer",       "Mumbai",      "FMCG",             0.91),
    ("Wipro Infrastructure",  "Bengaluru",   "IT Hardware",      0.84),
    ("ITC Limited",           "Kolkata",     "FMCG & Packaging", 0.88),
    ("Larsen & Toubro",       "Mumbai",      "Engineering",      0.93),
    ("Asian Paints",          "Mumbai",      "Chemicals",        0.86),
    ("Hindustan Unilever",    "Mumbai",      "FMCG",             0.94),
    ("Bajaj Electricals",     "Mumbai",      "Electronics",      0.82),
    ("Amul Dairy",            "Anand",       "Dairy & Food",     0.90),
    ("Cipla Limited",         "Mumbai",      "Pharmaceuticals",  0.96),
    ("Dr. Reddy's Labs",      "Hyderabad",   "Pharmaceuticals",  0.91),
    ("Havells India",         "Noida",       "Electrical Goods", 0.78),
    ("Maruti Suzuki Parts",   "Gurugram",    "Automotive",       0.93),
    ("JSW Steel",             "Mumbai",      "Raw Materials",    0.89),
    ("Sun Pharma",            "Mumbai",      "Pharmaceuticals",  0.94),
    ("Britannia Industries",  "Kolkata",     "Food Products",    0.88),
    ("Dabur India",           "Delhi",       "FMCG",             0.90),
]

PRODUCTS = [
    "Steel Coils","PET Granules","Electronic Components","Automotive Parts",
    "Textile Fabrics","Pharmaceutical APIs","Packaged Foods","Electrical Cables",
    "Chemical Compounds","Agricultural Equipment","FMCG Goods","IT Hardware",
    "Ceramic Tiles","Paper Products","Plastic Containers","Rubber Components",
    "Glass Products","Paint & Coatings","Dairy Products","Machine Tools",
]

CARRIERS = [
    ("Blue Dart Express", 0.96, 1.8),
    ("DTDC Courier",      0.83, 1.2),
    ("Delhivery Ltd",     0.89, 2.1),
    ("Ecom Express",      0.85, 1.9),
    ("Xpressbees",        0.82, 1.7),
    ("TCI Express",       0.91, 2.4),
    ("VRL Logistics",     0.88, 2.2),
    ("Safexpress",        0.94, 2.6),
    ("Rivigo",            0.90, 2.3),
    ("Gati Limited",      0.86, 1.5),
]

TRANSPORT_MODES = ["Road","Rail","Air","Coastal Sea","Road Express"]
TRANSPORT_SPEED = {"Road":1.0, "Rail":1.3, "Air":0.3, "Coastal Sea":2.0, "Road Express":0.8}
DELAY_REASONS = [
    "Weather Conditions","Road Blockage","Vehicle Breakdown","Labour Strike",
    "Customs Delay","Traffic Congestion","Documentation Error","Port Congestion",
    "Fuel Shortage","Accident on Route", None, None, None, None,  # None = no delay
]

def random_date(start_days_back=365, end_days_back=0):
    base = datetime(2024, 1, 1)
    total_days = 365
    day = random.randint(0, total_days)
    return base + timedelta(days=day)

# ─── 1. SHIPMENTS DATASET (5000 rows) ────────────────────────────────────────
print("Generating shipments dataset (5000 rows)...")

rows = []
for i in range(5000):
    origin = random.choice(CITIES)
    dest   = random.choice([c for c in CITIES if c != origin])
    sup_name, sup_city, sup_cat, sup_reliability = random.choice(SUPPLIERS)
    carrier_name, carrier_reliability, carrier_days = random.choice(CARRIERS)
    mode = random.choice(TRANSPORT_MODES)
    product = random.choice(PRODUCTS)

    # Distance proxy (random but consistent)
    dist_km = random.randint(200, 2500)
    base_days = round(dist_km / 600 * TRANSPORT_SPEED[mode], 1)

    # Is delayed? Based on reliability scores + season
    date = random_date()
    is_monsoon = date.month in [6, 7, 8, 9]
    delay_prob = (1 - sup_reliability * 0.5 - carrier_reliability * 0.5)
    if is_monsoon:
        delay_prob += 0.15
    if mode == "Road":
        delay_prob += 0.05

    is_delayed = random.random() < delay_prob
    delay_days = round(np.random.exponential(2.5), 1) if is_delayed else 0
    delay_reason = random.choice([r for r in DELAY_REASONS if r]) if is_delayed else None

    actual_days = base_days + delay_days
    qty = random.randint(50, 5000)
    unit_price = round(random.uniform(200, 15000), 2)
    total_value = round(qty * unit_price, 2)
    weight_kg = round(qty * random.uniform(0.5, 5), 1)

    # Feature engineering columns (used for ML)
    rows.append({
        "shipment_id":        f"SC{2024000+i:07d}",
        "date":               date.strftime("%Y-%m-%d"),
        "month":              date.month,
        "quarter":            (date.month - 1) // 3 + 1,
        "day_of_week":        date.weekday(),
        "is_monsoon":         int(is_monsoon),
        "origin":             origin,
        "origin_state":       STATES[origin],
        "destination":        dest,
        "dest_state":         STATES[dest],
        "supplier":           sup_name,
        "supplier_category":  sup_cat,
        "supplier_reliability": sup_reliability,
        "product":            product,
        "carrier":            carrier_name,
        "carrier_reliability": carrier_reliability,
        "transport_mode":     mode,
        "distance_km":        dist_km,
        "quantity_units":     qty,
        "weight_kg":          weight_kg,
        "total_value_inr":    total_value,
        "base_transit_days":  base_days,
        "actual_transit_days": round(actual_days, 1),
        "delay_days":         round(delay_days, 1),
        "is_delayed":         int(is_delayed),
        "delay_reason":       delay_reason if delay_reason else "None",
        "gst_rate":           random.choice([5, 12, 18, 28]),
        "payment_terms_days": random.choice([0, 30, 45, 60, 90]),
    })

df_shipments = pd.DataFrame(rows)
df_shipments.to_csv("data/shipments.csv", index=False)
print(f"  ✓ data/shipments.csv — {len(df_shipments)} rows, {len(df_shipments.columns)} columns")

# ─── 2. SUPPLIERS DATASET (monthly KPIs per supplier, 12 months) ──────────────
print("Generating suppliers dataset...")
sup_rows = []
for sup_name, sup_city, sup_cat, base_reliability in SUPPLIERS:
    for month in range(1, 13):
        noise = random.uniform(-0.08, 0.05)
        otd = min(1.0, max(0.5, base_reliability + noise))
        orders = random.randint(20, 150)
        defect_rate = round(max(0, random.uniform(0, 0.08) - base_reliability * 0.04), 4)
        sup_rows.append({
            "supplier":           sup_name,
            "city":               sup_city,
            "category":           sup_cat,
            "month":              month,
            "year":               2024,
            "orders_count":       orders,
            "on_time_deliveries": int(orders * otd),
            "on_time_rate":       round(otd, 4),
            "defect_rate":        defect_rate,
            "avg_lead_time_days": round(random.uniform(3, 21) * (2 - base_reliability), 1),
            "contract_value_cr":  round(random.uniform(5, 150), 2),
            "invoice_accuracy":   round(random.uniform(0.88, 0.99), 3),
            "responsiveness_score": round(random.uniform(3, 5), 1),
            "base_reliability":   base_reliability,
        })
df_suppliers = pd.DataFrame(sup_rows)
df_suppliers.to_csv("data/suppliers.csv", index=False)
print(f"  ✓ data/suppliers.csv — {len(df_suppliers)} rows")

# ─── 3. INVENTORY DATASET (daily stock for 10 warehouses × 20 products × 365 days) ──
print("Generating inventory dataset (sampled)...")
warehouses = [
    "Mumbai JNPT WH","Delhi NCR Hub","Bengaluru EC Hub",
    "Chennai Port WH","Hyderabad LZ","Kolkata Dock WH",
    "Ahmedabad GIDC","Pune Chakan Hub","Surat Diamond WH","Jaipur Industrial",
]
inv_rows = []
for wh in warehouses:
    for prod in PRODUCTS[:10]:  # 10 products per warehouse
        capacity = random.randint(5000, 50000)
        current = random.randint(500, capacity)
        reorder = int(capacity * random.uniform(0.1, 0.25))
        safety  = int(reorder * 0.5)
        for day in range(0, 365, 7):  # weekly snapshots
            date = datetime(2024, 1, 1) + timedelta(days=day)
            demand_rate = random.randint(50, 500)
            if date.month in [10, 11, 12]:
                demand_rate = int(demand_rate * 1.3)
            replenishment = random.randint(0, 1000) if current < reorder else 0
            current = max(0, current - demand_rate + replenishment)
            inv_rows.append({
                "date":            date.strftime("%Y-%m-%d"),
                "month":           date.month,
                "warehouse":       wh,
                "product":         prod,
                "current_stock":   current,
                "capacity":        capacity,
                "reorder_level":   reorder,
                "safety_stock":    safety,
                "demand_rate_day": demand_rate,
                "replenishment":   replenishment,
                "utilization_pct": round(current / capacity * 100, 1),
                "stockout_risk":   int(current < reorder),
                "days_of_supply":  round(current / max(demand_rate, 1), 1),
            })
df_inventory = pd.DataFrame(inv_rows)
df_inventory.to_csv("data/inventory.csv", index=False)
print(f"  ✓ data/inventory.csv — {len(df_inventory)} rows")

# ─── 4. DEMAND DATASET (monthly demand by product & city) ────────────────────
print("Generating demand dataset...")
demand_rows = []
for prod in PRODUCTS:
    base_demand = random.randint(500, 8000)
    trend       = random.uniform(-0.02, 0.06)
    for month in range(1, 13):
        for city in CITIES[:12]:
            seasonal = 1 + 0.2 * np.sin(2 * np.pi * (month - 3) / 12)
            if month in [10, 11, 12] and prod in ["FMCG Goods","Packaged Foods","Electronic Components"]:
                seasonal += 0.3
            if month in [6, 7, 8] and prod in ["Agricultural Equipment","Pharmaceutical APIs"]:
                seasonal += 0.2
            city_factor = {"Mumbai":1.4,"Delhi":1.3,"Bengaluru":1.2,"Chennai":1.1,"Kolkata":1.1}.get(city, 1.0)
            demand = int(base_demand * seasonal * city_factor * (1 + trend * month) * random.uniform(0.85, 1.15))
            demand_rows.append({
                "month":          month,
                "year":           2024,
                "product":        prod,
                "city":           city,
                "demand_units":   demand,
                "base_demand":    base_demand,
                "seasonal_factor": round(seasonal, 3),
                "city_factor":    city_factor,
                "trend":          round(trend, 4),
            })
df_demand = pd.DataFrame(demand_rows)
df_demand.to_csv("data/demand.csv", index=False)
print(f"  ✓ data/demand.csv — {len(df_demand)} rows")

print("\n✅ All datasets generated successfully!")
print(f"   Shipments : {len(df_shipments):,} rows")
print(f"   Suppliers : {len(df_suppliers):,} rows")
print(f"   Inventory : {len(df_inventory):,} rows")
print(f"   Demand    : {len(df_demand):,} rows")
print(f"   Total     : {len(df_shipments)+len(df_suppliers)+len(df_inventory)+len(df_demand):,} rows of training data")
