import random
from datetime import datetime, timedelta
import ml_engine

CITIES = [
    {"name":"Mumbai","state":"Maharashtra","lat":19.076,"lng":72.877},
    {"name":"Delhi","state":"Delhi","lat":28.704,"lng":77.102},
    {"name":"Bengaluru","state":"Karnataka","lat":12.972,"lng":77.594},
    {"name":"Hyderabad","state":"Telangana","lat":17.385,"lng":78.487},
    {"name":"Chennai","state":"Tamil Nadu","lat":13.083,"lng":80.270},
    {"name":"Kolkata","state":"West Bengal","lat":22.572,"lng":88.363},
    {"name":"Ahmedabad","state":"Gujarat","lat":23.022,"lng":72.572},
    {"name":"Pune","state":"Maharashtra","lat":18.520,"lng":73.856},
    {"name":"Surat","state":"Gujarat","lat":21.195,"lng":72.830},
    {"name":"Jaipur","state":"Rajasthan","lat":26.912,"lng":75.787},
    {"name":"Lucknow","state":"Uttar Pradesh","lat":26.850,"lng":80.950},
    {"name":"Nagpur","state":"Maharashtra","lat":21.146,"lng":79.088},
    {"name":"Indore","state":"Madhya Pradesh","lat":22.719,"lng":75.857},
    {"name":"Coimbatore","state":"Tamil Nadu","lat":11.017,"lng":76.960},
    {"name":"Visakhapatnam","state":"Andhra Pradesh","lat":17.686,"lng":83.218},
    {"name":"Ludhiana","state":"Punjab","lat":30.901,"lng":75.857},
    {"name":"Kochi","state":"Kerala","lat":9.931,"lng":76.267},
    {"name":"Patna","state":"Bihar","lat":25.594,"lng":85.137},
    {"name":"Chandigarh","state":"Punjab","lat":30.733,"lng":76.779},
    {"name":"Vadodara","state":"Gujarat","lat":22.307,"lng":73.181},
]

SUPPLIERS = [
    {"name":"Tata Steel Ltd","city":"Jamshedpur","category":"Raw Materials","gst":"20AABCT1234A1Z5","reliability":0.95},
    {"name":"Reliance Industries","city":"Mumbai","category":"Petrochemicals","gst":"27AAACR5055K1Z5","reliability":0.92},
    {"name":"Infosys BPM","city":"Bengaluru","category":"Technology","gst":"29AABCI0117E1Z6","reliability":0.89},
    {"name":"Mahindra Logistics","city":"Mumbai","category":"Logistics","gst":"27AABCM3456B1Z3","reliability":0.87},
    {"name":"Godrej Consumer","city":"Mumbai","category":"FMCG","gst":"27AABCG1234C1Z7","reliability":0.91},
    {"name":"Wipro Infrastructure","city":"Bengaluru","category":"IT Hardware","gst":"29AABCW5678D1Z2","reliability":0.84},
    {"name":"ITC Limited","city":"Kolkata","category":"FMCG & Packaging","gst":"19AAACI2345E1Z1","reliability":0.88},
    {"name":"Larsen & Toubro","city":"Mumbai","category":"Engineering","gst":"27AAACL1234F1Z9","reliability":0.93},
    {"name":"Asian Paints","city":"Mumbai","category":"Chemicals","gst":"27AABCA6789G1Z4","reliability":0.86},
    {"name":"Hindustan Unilever","city":"Mumbai","category":"FMCG","gst":"27AAACH5678H1Z8","reliability":0.94},
    {"name":"Bajaj Electricals","city":"Mumbai","category":"Electronics","gst":"27AABCB2345I1Z6","reliability":0.82},
    {"name":"Amul Dairy","city":"Anand","category":"Dairy & Food","gst":"24AABCA3456J1Z5","reliability":0.90},
    {"name":"Cipla Limited","city":"Mumbai","category":"Pharmaceuticals","gst":"27AAACC4567K1Z3","reliability":0.96},
    {"name":"Dr. Reddy's Labs","city":"Hyderabad","category":"Pharmaceuticals","gst":"36AAACD5678L1Z2","reliability":0.91},
    {"name":"Havells India","city":"Noida","category":"Electrical Goods","gst":"09AABCH6789M1Z1","reliability":0.78},
]

PRODUCTS = ["Steel Coils","PET Granules","Electronic Components","Automotive Parts","Textile Fabrics",
            "Pharmaceutical APIs","Packaged Foods","Electrical Cables","Chemical Compounds",
            "Agricultural Equipment","FMCG Goods","IT Hardware","Ceramic Tiles","Paper Products",
            "Plastic Containers","Rubber Components","Glass Products","Paint & Coatings","Dairy Products","Machine Tools"]

CARRIERS = [
    {"name":"Blue Dart Express","reliability":0.96},{"name":"DTDC Courier","reliability":0.83},
    {"name":"Delhivery Ltd","reliability":0.89},{"name":"Ecom Express","reliability":0.85},
    {"name":"Xpressbees","reliability":0.82},{"name":"TCI Express","reliability":0.91},
    {"name":"VRL Logistics","reliability":0.88},{"name":"Safexpress","reliability":0.94},
    {"name":"Rivigo","reliability":0.90},{"name":"Gati Limited","reliability":0.86},
]

TRANSPORT_MODES = ["Road","Rail","Air","Coastal Sea","Road Express"]
STATUS_LIST = ["In Transit","At Warehouse","Customs Clearance","Delivered","Delayed","Out for Delivery"]
WAREHOUSES = ["Mumbai JNPT WH","Delhi NCR Hub","Bengaluru EC Hub","Chennai Port WH",
              "Hyderabad LZ","Kolkata Dock WH","Ahmedabad GIDC","Pune Chakan Hub","Surat Diamond WH","Jaipur Industrial"]

random.seed(42)

def rdate(back=30, fwd=10):
    return (datetime.now() + timedelta(days=random.randint(-back, fwd))).strftime("%Y-%m-%d")

def rdt(back=7):
    return (datetime.now() - timedelta(hours=random.randint(0, back*24))).strftime("%Y-%m-%d %H:%M")

class IndianSupplyChainData:

    def get_dashboard_data(self):
        return {
            "kpis": {
                "total_shipments": random.randint(1200, 1500),
                "active_shipments": random.randint(340, 420),
                "on_time_delivery": round(random.uniform(82, 94), 1),
                "delayed_shipments": random.randint(28, 55),
                "total_suppliers": len(SUPPLIERS),
                "warehouses": len(WAREHOUSES),
                "monthly_value_cr": round(random.uniform(450, 620), 2),
                "avg_lead_time_days": round(random.uniform(3.2, 5.8), 1),
                "inventory_turnover": round(random.uniform(6.2, 9.4), 1),
                "cost_saved_lakhs": round(random.uniform(18, 42), 1),
                "ml_accuracy_pct": 91.4,
                "anomalies_detected": random.randint(3, 8),
            },
            "trend": {
                "shipments_last_7_days": [random.randint(40, 90) for _ in range(7)],
                "dates": [(datetime.now() - timedelta(days=i)).strftime("%d %b") for i in range(6, -1, -1)],
            },
            "status_breakdown": {
                "In Transit": random.randint(120, 180), "At Warehouse": random.randint(60, 100),
                "Delivered": random.randint(100, 150), "Delayed": random.randint(20, 45),
                "Out for Delivery": random.randint(30, 60), "Customs Clearance": random.randint(5, 20),
            },
            "top_routes": [
                {"route":"Mumbai → Delhi","shipments":random.randint(40,80),"avg_days":round(random.uniform(1.5,2.5),1),"delay_pct":random.randint(8,22)},
                {"route":"Chennai → Bengaluru","shipments":random.randint(30,60),"avg_days":round(random.uniform(0.5,1.2),1),"delay_pct":random.randint(5,15)},
                {"route":"Kolkata → Patna","shipments":random.randint(20,50),"avg_days":round(random.uniform(0.8,1.5),1),"delay_pct":random.randint(6,18)},
                {"route":"Ahmedabad → Mumbai","shipments":random.randint(25,55),"avg_days":round(random.uniform(0.6,1.0),1),"delay_pct":random.randint(4,12)},
                {"route":"Hyderabad → Chennai","shipments":random.randint(15,40),"avg_days":round(random.uniform(0.7,1.3),1),"delay_pct":random.randint(7,20)},
            ]
        }

    def get_shipments(self, limit=20):
        shipments = []
        for i in range(limit):
            orig = random.choice(CITIES)
            dest = random.choice([c for c in CITIES if c["name"] != orig["name"]])
            sup  = random.choice(SUPPLIERS)
            car  = random.choice(CARRIERS)
            mode = random.choice(TRANSPORT_MODES)
            dist = random.randint(200, 2500)
            qty  = random.randint(50, 5000)
            val  = round(qty * random.uniform(200, 15000), 2)
            wt   = round(qty * random.uniform(0.5, 5), 1)
            base_days = round(dist / 600, 1)
            status = random.choice(STATUS_LIST)

            # ML delay prediction
            ml_pred = ml_engine.predict_delay({
                "origin": orig["name"], "destination": dest["name"],
                "supplier": sup["name"], "carrier": car["name"],
                "transport_mode": mode, "product": random.choice(PRODUCTS),
                "distance_km": dist, "quantity_units": qty, "weight_kg": wt,
                "total_value_inr": val, "month": datetime.now().month,
                "supplier_reliability": sup["reliability"],
                "carrier_reliability": car["reliability"],
                "base_transit_days": base_days, "gst_rate": 18,
            })

            shipments.append({
                "id": f"SC{2024000+i+random.randint(1,999):07d}",
                "product": random.choice(PRODUCTS),
                "supplier": sup["name"],
                "origin": orig["name"], "destination": dest["name"],
                "status": status, "carrier": car["name"],
                "transport_mode": mode,
                "dispatch_date": rdate(15, 0), "expected_delivery": rdate(0, 10),
                "quantity_units": qty, "value_inr": val, "weight_kg": wt,
                "distance_km": dist,
                "is_delayed": status == "Delayed",
                "ml_delay_probability": ml_pred["delay_probability"],
                "ml_will_delay": ml_pred["will_delay"],
                "tracking_id": f"TRK{random.randint(100000,999999)}IN",
            })
        return {"shipments": shipments, "total": limit}

    def get_shipment_detail(self, shipment_id):
        orig = random.choice(CITIES)
        dest = random.choice([c for c in CITIES if c["name"] != orig["name"]])
        sup  = random.choice(SUPPLIERS)
        checkpoints = []
        for j, city in enumerate(random.sample([c["name"] for c in CITIES], random.randint(3, 5))):
            ts = datetime.now() - timedelta(hours=random.randint(j*8, (j+1)*10))
            checkpoints.append({"location": city, "timestamp": ts.strftime("%Y-%m-%d %H:%M"),
                                 "status": "Reached" if j > 0 else "In Progress",
                                 "remarks": random.choice(["On schedule","Slight delay","Loading complete","En route"])})
        qty = random.randint(50, 5000)
        val = round(qty * random.uniform(200, 15000), 2)
        return {
            "id": shipment_id, "product": random.choice(PRODUCTS),
            "supplier": sup["name"], "supplier_gst": sup["gst"],
            "origin": {"city": orig["name"], "state": orig["state"], "lat": orig["lat"], "lng": orig["lng"]},
            "destination": {"city": dest["name"], "state": dest["state"], "lat": dest["lat"], "lng": dest["lng"]},
            "status": random.choice(STATUS_LIST), "carrier": random.choice(CARRIERS)["name"],
            "transport_mode": random.choice(TRANSPORT_MODES),
            "dispatch_date": rdate(10, 0), "expected_delivery": rdate(0, 8),
            "quantity_units": qty, "value_inr": val, "weight_kg": round(qty * random.uniform(0.5, 5), 1),
            "tracking_id": f"TRK{random.randint(100000,999999)}IN",
            "invoice_no": f"INV/2024-25/{random.randint(1000,9999)}",
            "eway_bill": f"EWB{random.randint(10000000000,99999999999)}",
            "checkpoints": checkpoints,
            "documents": ["Invoice","E-way Bill","Packing List","Quality Certificate"],
        }

    def get_suppliers(self):
        result = []
        for i, s in enumerate(SUPPLIERS):
            result.append({
                **s, "id": f"SUP{1001+i}",
                "rating": round(random.uniform(3.2, 5.0), 1),
                "on_time_rate": round(s["reliability"] * 100 + random.uniform(-5, 3), 1),
                "active_orders": random.randint(2, 25),
                "total_orders_ytd": random.randint(50, 300),
                "contract_value_cr": round(random.uniform(5, 150), 2),
                "lead_time_days": random.randint(3, 21),
                "last_delivery": rdate(7, 0),
                "status": random.choice(["Active","Active","Active","On Hold","Under Review"]),
                "certifications": random.sample(["ISO 9001","ISO 14001","HACCP","GMP","BIS","CE Mark"], random.randint(1, 4)),
            })
        return {"suppliers": result}

    def get_inventory_with_ml(self):
        warehouses = []
        for wh_idx, wh in enumerate(WAREHOUSES):
            city = CITIES[wh_idx % len(CITIES)]
            items = []
            for prod in random.sample(PRODUCTS, random.randint(4, 8)):
                capacity   = random.randint(5000, 50000)
                current    = random.randint(100, capacity)
                reorder    = int(capacity * 0.2)
                safety     = int(reorder * 0.5)
                demand_day = random.randint(50, 500)
                dos        = round(current / max(demand_day, 1), 1)

                ml_risk = ml_engine.predict_inventory_risk({
                    "current_stock": current, "capacity": capacity,
                    "reorder_level": reorder, "safety_stock": safety,
                    "demand_rate_day": demand_day, "month": datetime.now().month,
                    "utilization_pct": round(current / capacity * 100, 1),
                    "days_of_supply": dos,
                })

                status = "Critical" if current < reorder else ("Low" if current < reorder * 1.5 else "Normal")
                items.append({
                    "product": prod, "current_stock": current, "capacity": capacity,
                    "reorder_level": reorder, "safety_stock": safety,
                    "demand_rate_day": demand_day, "days_of_supply": dos,
                    "unit": random.choice(["units","kg","MT","liters","boxes"]),
                    "value_inr": round(current * random.uniform(100, 5000), 2),
                    "status": status, "last_updated": rdt(2),
                    "ml_stockout_risk": ml_risk["stockout_risk"],
                    "ml_risk_probability": ml_risk.get("risk_probability", 0),
                    "ml_days_until_stockout": ml_risk.get("days_until_stockout", dos),
                    "ml_recommended_order_qty": ml_risk.get("recommended_order_qty", 0),
                })
            warehouses.append({
                "warehouse": wh, "city": city["name"], "state": city["state"],
                "lat": city["lat"], "lng": city["lng"],
                "total_capacity_sqft": random.randint(50000, 500000),
                "utilization_pct": round(random.uniform(55, 95), 1),
                "items": items,
            })
        return {"warehouses": warehouses}

    def get_routes(self):
        routes = []
        for i in range(15):
            orig = random.choice(CITIES[:12])
            dest = random.choice([c for c in CITIES[:12] if c["name"] != orig["name"]])
            car  = random.choice(CARRIERS)
            routes.append({
                "id": f"RT{1001+i}",
                "origin": orig["name"], "origin_lat": orig["lat"], "origin_lng": orig["lng"],
                "destination": dest["name"], "dest_lat": dest["lat"], "dest_lng": dest["lng"],
                "distance_km": random.randint(200, 2500),
                "avg_transit_days": round(random.uniform(0.5, 4.0), 1),
                "active_shipments": random.randint(1, 20),
                "carrier": car["name"], "transport_mode": random.choice(TRANSPORT_MODES),
                "reliability_pct": round(car["reliability"] * 100 + random.uniform(-3, 2), 1),
                "cost_per_kg_inr": round(random.uniform(2, 25), 2),
            })
        return {"routes": routes}

    def get_alerts(self):
        templates = [
            {"type":"CRITICAL","message":"Shipment SC2024087 delayed at Nagpur checkpoint — road blockage NH-44","module":"Logistics"},
            {"type":"WARNING","message":"Inventory critical: PET Granules at Mumbai JNPT below reorder level (180 MT remaining)","module":"Inventory"},
            {"type":"WARNING","message":"Dr. Reddy's Labs delivery performance dropped to 71% this month — ML model flagged","module":"Supplier"},
            {"type":"INFO","message":"E-way bill regulation update: New threshold ₹50,000 effective 01-Dec-2024","module":"Compliance"},
            {"type":"CRITICAL","message":"🤖 ML Anomaly: Shipment SC2024088 — transit cost 3.4σ above route average","module":"AI Detection"},
            {"type":"WARNING","message":"3 shipments stuck at Chennai Port customs >48 hours","module":"Customs"},
            {"type":"INFO","message":"Delhivery Ltd: service disruption J&K region till 15-Dec-2024","module":"Carrier"},
            {"type":"SUCCESS","message":"On-time delivery rate improved to 91.4% — best Q3 result (ML forecast was 89.2%)","module":"Performance"},
            {"type":"WARNING","message":"🤖 ML Model: High stockout risk detected for Pharmaceutical APIs — Mumbai WH (7.2 days left)","module":"AI Detection"},
            {"type":"INFO","message":"GST reconciliation pending October 2024 — 12 invoices unmatched","module":"Finance"},
        ]
        return {
            "alerts": [{"id": f"ALT{1001+i}", **t, "timestamp": rdt(3),
                        "is_read": random.choice([True, False]),
                        "action_required": t["type"] in ["CRITICAL","WARNING"]} for i, t in enumerate(templates)],
            "unread": random.randint(3, 7)
        }

    def get_map_data(self):
        shipments = []
        for i in range(25):
            orig = random.choice(CITIES[:14])
            dest = random.choice([c for c in CITIES[:14] if c["name"] != orig["name"]])
            shipments.append({
                "id": f"SC{2024000+i}",
                "origin": {"name": orig["name"], "lat": orig["lat"], "lng": orig["lng"]},
                "destination": {"name": dest["name"], "lat": dest["lat"], "lng": dest["lng"]},
                "status": random.choice(STATUS_LIST), "product": random.choice(PRODUCTS),
                "value_inr": round(random.uniform(100000, 5000000), 2),
            })
        return {"shipments": shipments, "cities": CITIES[:14]}

    def get_orders(self, limit=15):
        orders = []
        for i in range(limit):
            sup  = random.choice(SUPPLIERS)
            city = random.choice(CITIES)
            qty  = random.randint(100, 5000)
            price = round(random.uniform(500, 50000), 2)
            orders.append({
                "po_number": f"PO/2024-25/{random.randint(10000,99999)}",
                "supplier": sup["name"], "product": random.choice(PRODUCTS),
                "quantity": qty, "unit_price_inr": price,
                "total_value_inr": round(qty * price, 2),
                "delivery_city": city["name"],
                "order_date": rdate(20, 0), "expected_date": rdate(0, 15),
                "status": random.choice(["Pending","Confirmed","In Production","Dispatched","Delivered","Cancelled"]),
                "payment_terms": random.choice(["30 days net","45 days net","Advance 20%","LC 60 days","COD"]),
                "gst_rate": random.choice([5, 12, 18, 28]),
            })
        return {"orders": orders}
