/**
 * MineSentinel API layer.
 * Connects to the Flask backend on localhost:8000
 */

import type {
  Detection,
  ImageryScene,
  Inspection,
  Lease,
  MonitoringEvent,
  PassRecord,
  TerrainProfile,
} from "@/data/mock"; // We still import types, but not data

const API_BASE = "http://localhost:8000/api";

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

export type Kpi = { label: string; value: string; meta: string };

export const api = {
  getKpis: () => fetchApi<Kpi[]>("/kpis"),

  listLeases: (query?: { search?: string; status?: string; priority?: string }) => {
    const params = new URLSearchParams();
    if (query?.search) params.append("search", query.search);
    if (query?.status) params.append("status", query.status);
    if (query?.priority) params.append("priority", query.priority);
    
    const qs = params.toString();
    return fetchApi<Lease[]>(`/leases${qs ? `?${qs}` : ""}`);
  },

  getLease: (id: string) => fetchApi<Lease>(`/leases/${id}`),

  listMonitoringActivity: () => fetchApi<MonitoringEvent[]>("/monitoring/activity"),

  getDetection: (leaseId: string) => fetchApi<Detection>(`/detection/${leaseId}`),

  getTerrain: (leaseId: string) => fetchApi<TerrainProfile>(`/terrain/${leaseId}`),

  listInspections: () => fetchApi<Inspection[]>("/inspections"),

  getInspection: (id: string) => fetchApi<Inspection>(`/inspections/${id}`),

  getHistory: (leaseId: string) => fetchApi<PassRecord[]>(`/history/${leaseId}`),

  listImagery: (leaseId: string) => fetchApi<ImageryScene[]>(`/imagery/${leaseId}`),

  scanLease: (leaseId: string) => fetchApi<{status: string; ingest: any; inference: any}>(`/scan/${leaseId}`, {
    method: "POST"
  }),

  generateReport: (input: { leaseId: string; sections: string[] }) =>
    fetchApi<{ reportId: string; generatedAt: string; leaseId: string; sections: string[] }>("/reports", {
      method: "POST",
      body: JSON.stringify(input),
    }),
};
