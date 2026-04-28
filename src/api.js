import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000' });

// Operational
export const getDashboard      = ()          => API.get('/api/dashboard');
export const getShipments      = (limit=20)  => API.get(`/api/shipments?limit=${limit}`);
export const getShipmentDetail = (id)        => API.get(`/api/shipment/${id}`);
export const getSuppliers      = ()          => API.get('/api/suppliers');
export const getInventory      = ()          => API.get('/api/inventory');
export const getRoutes         = ()          => API.get('/api/routes');
export const getOrders         = (limit=15)  => API.get(`/api/orders?limit=${limit}`);
export const getAlerts         = ()          => API.get('/api/alerts');
export const getMapData        = ()          => API.get('/api/map-data');

// Analytics
export const getDemandForecast = ()          => API.get('/api/analytics/demand-forecast');
export const getRiskAnalysis   = ()          => API.get('/api/analytics/risk-analysis');
export const getPerformance    = ()          => API.get('/api/analytics/performance');
export const getDatasetInsights= ()          => API.get('/api/analytics/dataset-insights');

// ML endpoints
export const getMLStatus       = ()          => API.get('/api/ml/status');
export const predictDelay      = (data)      => API.post('/api/ml/predict-delay', data);
export const detectAnomaly     = (data)      => API.post('/api/ml/detect-anomaly', data);
export const forecastDemandML  = (data)      => API.post('/api/ml/forecast-demand', data);
export const inventoryRiskML   = (data)      => API.post('/api/ml/inventory-risk', data);
export const getBatchAnomalies = ()          => API.get('/api/ml/anomalies-batch');
export const getRouteAnalysis  = ()          => API.get('/api/ml/route-analysis');
export const getSupplierRisk   = ()          => API.get('/api/ml/supplier-risk');

// AI
export const getAnomalies      = ()          => API.get('/api/anomalies');
export const sendChat          = (message, context) => API.post('/api/chat', { message, context });
