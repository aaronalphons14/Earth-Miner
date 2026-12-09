export type LeadStatus = "new" | "review" | "field" | "cleared";
export type Severity = "critical" | "caution" | "watch";

export type Lead = {
  id: string;
  lease: string;
  leaseId: string;
  district: string;
  mineral: string;
  areaHa: number;
  confidence: number;
  severity: Severity;
  status: LeadStatus;
  detected: string;
  method: string;
  elevationChange: string;
  note: string;
};

export const leads: Lead[] = [
  {
    id: "MSL-2481",
    lease: "Barbil North Block",
    leaseId: "OR/IR/0142",
    district: "Keonjhar, Odisha",
    mineral: "Iron ore",
    areaHa: 4.8,
    confidence: 0.93,
    severity: "critical",
    status: "new",
    detected: "31 Aug 2026 · 06:12 IST",
    method: "ML change detection + boundary rule",
    elevationChange: "-7.4 m mean pit depth",
    note: "Bench progression crosses the sanctioned boundary on the north-east flank. Haul road extension visible across two passes.",
  },
  {
    id: "MSL-2477",
    lease: "Kamthi Ridge Quarry",
    leaseId: "MH/LS/0918",
    district: "Nagpur, Maharashtra",
    mineral: "Limestone",
    areaHa: 2.1,
    confidence: 0.81,
    severity: "caution",
    status: "review",
    detected: "30 Aug 2026 · 05:58 IST",
    method: "NDVI loss + slope threshold",
    elevationChange: "-2.9 m mean surface",
    note: "Vegetation loss adjacent to lease edge. Overlap with a pending boundary revision — confirm cadastral layer before field tasking.",
  },
  {
    id: "MSL-2470",
    lease: "Godavari Sand Reach 12",
    leaseId: "TG/SD/2231",
    district: "Bhadrachalam, Telangana",
    mineral: "River sand",
    areaHa: 6.3,
    confidence: 0.88,
    severity: "critical",
    status: "field",
    detected: "28 Aug 2026 · 06:04 IST",
    method: "Water-index anomaly + haul track ML",
    elevationChange: "-1.6 m channel bed",
    note: "Extraction footprint expanded outside the reach polygon during the low-flow window. Inspection team tasked for 02 Sep.",
  },
  {
    id: "MSL-2462",
    lease: "Singrauli Pit C",
    leaseId: "MP/CL/0067",
    district: "Singrauli, Madhya Pradesh",
    mineral: "Coal",
    areaHa: 1.2,
    confidence: 0.64,
    severity: "watch",
    status: "review",
    detected: "26 Aug 2026 · 06:20 IST",
    method: "Rule-based overburden spread",
    elevationChange: "+3.1 m dump height",
    note: "Overburden dump encroaching buffer zone. Low confidence — cloud contamination in two of five scenes.",
  },
  {
    id: "MSL-2455",
    lease: "Bellary Sector 4",
    leaseId: "KA/IR/0451",
    district: "Ballari, Karnataka",
    mineral: "Iron ore",
    areaHa: 0.9,
    confidence: 0.57,
    severity: "watch",
    status: "cleared",
    detected: "22 Aug 2026 · 06:02 IST",
    method: "ML change detection",
    elevationChange: "-0.7 m mean surface",
    note: "Field verification found approved internal road realignment inside lease. Lead closed by inspector R. Menon.",
  },
];

export const kpis = [
  { label: "Leases monitored", value: "1,284", meta: "9 states · 4 minerals" },
  { label: "Open inspection leads", value: "37", meta: "12 awaiting triage" },
  { label: "Potential encroachment", value: "148.6 ha", meta: "Rolling 90 days" },
  { label: "Last satellite pass", value: "06:12 IST", meta: "Sentinel-2 · 12% cloud" },
];

export const passes = [
  { date: "31 Aug", area: 14.2 },
  { date: "24 Aug", area: 9.6 },
  { date: "17 Aug", area: 11.4 },
  { date: "10 Aug", area: 6.1 },
  { date: "03 Aug", area: 8.8 },
  { date: "27 Jul", area: 4.3 },
];

export const pipeline = [
  { stage: "Imagery ingest", detail: "Sentinel-2 L2A · Cartosat DEM", state: "complete" },
  { stage: "Terrain normalisation", detail: "Slope, aspect, hillshade", state: "complete" },
  { stage: "Rule engine", detail: "Boundary buffer, NDVI, water index", state: "complete" },
  { stage: "ML detection", detail: "Change-segmentation model v4.2", state: "running" },
  { stage: "Lead generation", detail: "Human verification queue", state: "queued" },
];
