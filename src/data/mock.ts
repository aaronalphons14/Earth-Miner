export type Priority = "high" | "medium" | "low";
export type LeaseStatus = "active" | "monitored" | "flagged" | "suspended";

export type Lease = {
  id: string;
  operator: string;
  location: string;
  district: string;
  mineral: string;
  approvedAreaHa: number;
  detectedAreaHa: number;
  outsideAreaHa: number;
  volumeM3: number;
  confidence: number;
  status: LeaseStatus;
  priority: Priority;
  lastScan: string;
  satellite: string;
  detection: "encroachment" | "within-boundary" | "inconclusive";
  centroid: { lat: number; lon: number };
  maxDepthM: number;
  meanDepthM: number;
};

export const leases: Lease[] = [
  {
    id: "MH-042",
    operator: "Kamthi Minerals Pvt Ltd",
    location: "Nagpur, Maharashtra",
    district: "Nagpur",
    mineral: "Limestone",
    approvedAreaHa: 124.8,
    detectedAreaHa: 38.4,
    outsideAreaHa: 8.7,
    volumeM3: 412000,
    confidence: 0.942,
    status: "flagged",
    priority: "high",
    lastScan: "31 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 21.8432, lon: 85.4211 },
    maxDepthM: 42.8,
    meanDepthM: 17.4,
  },
  {
    id: "OD-018",
    operator: "Barbil Iron Resources Ltd",
    location: "Keonjhar, Odisha",
    district: "Keonjhar",
    mineral: "Iron ore",
    approvedAreaHa: 286.4,
    detectedAreaHa: 91.2,
    outsideAreaHa: 3.2,
    volumeM3: 268400,
    confidence: 0.871,
    status: "flagged",
    priority: "medium",
    lastScan: "31 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 22.1042, lon: 85.3812 },
    maxDepthM: 36.2,
    meanDepthM: 14.1,
  },
  {
    id: "RJ-091",
    operator: "Aravalli Stone Works",
    location: "Bhilwara, Rajasthan",
    district: "Bhilwara",
    mineral: "Marble",
    approvedAreaHa: 64.2,
    detectedAreaHa: 22.6,
    outsideAreaHa: 0.9,
    volumeM3: 74200,
    confidence: 0.762,
    status: "monitored",
    priority: "low",
    lastScan: "30 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 25.3471, lon: 74.6412 },
    maxDepthM: 21.4,
    meanDepthM: 8.6,
  },
  {
    id: "TG-113",
    operator: "Godavari Sand Reaches Corp",
    location: "Bhadrachalam, Telangana",
    district: "Bhadradri",
    mineral: "River sand",
    approvedAreaHa: 42.0,
    detectedAreaHa: 31.8,
    outsideAreaHa: 6.3,
    volumeM3: 138600,
    confidence: 0.884,
    status: "flagged",
    priority: "high",
    lastScan: "28 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 17.6684, lon: 80.8931 },
    maxDepthM: 9.4,
    meanDepthM: 3.2,
  },
  {
    id: "MP-067",
    operator: "Singrauli Coalfields Ltd",
    location: "Singrauli, Madhya Pradesh",
    district: "Singrauli",
    mineral: "Coal",
    approvedAreaHa: 512.6,
    detectedAreaHa: 344.1,
    outsideAreaHa: 1.2,
    volumeM3: 1842000,
    confidence: 0.641,
    status: "monitored",
    priority: "low",
    lastScan: "26 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "inconclusive",
    centroid: { lat: 24.1994, lon: 82.6753 },
    maxDepthM: 78.5,
    meanDepthM: 31.7,
  },
  {
    id: "KA-451",
    operator: "Ballari Ore Mining Co",
    location: "Ballari, Karnataka",
    district: "Ballari",
    mineral: "Iron ore",
    approvedAreaHa: 198.3,
    detectedAreaHa: 88.7,
    outsideAreaHa: 0,
    volumeM3: 402100,
    confidence: 0.573,
    status: "active",
    priority: "low",
    lastScan: "22 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "within-boundary",
    centroid: { lat: 15.1394, lon: 76.9214 },
    maxDepthM: 44.1,
    meanDepthM: 18.9,
  },
  {
    id: "CG-208",
    operator: "Raigarh Bauxite Associates",
    location: "Raigarh, Chhattisgarh",
    district: "Raigarh",
    mineral: "Bauxite",
    approvedAreaHa: 88.1,
    detectedAreaHa: 40.2,
    outsideAreaHa: 2.4,
    volumeM3: 96800,
    confidence: 0.812,
    status: "monitored",
    priority: "medium",
    lastScan: "29 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 21.8974, lon: 83.3951 },
    maxDepthM: 18.6,
    meanDepthM: 7.4,
  },
  {
    id: "JH-330",
    operator: "Dhanbad Collieries Pvt Ltd",
    location: "Dhanbad, Jharkhand",
    district: "Dhanbad",
    mineral: "Coal",
    approvedAreaHa: 344.9,
    detectedAreaHa: 210.5,
    outsideAreaHa: 4.1,
    volumeM3: 884300,
    confidence: 0.903,
    status: "flagged",
    priority: "high",
    lastScan: "31 Aug 2026",
    satellite: "Sentinel-2 L2A",
    detection: "encroachment",
    centroid: { lat: 23.7957, lon: 86.4304 },
    maxDepthM: 61.2,
    meanDepthM: 24.8,
  },
];

export const kpis = [
  { label: "Active leases", value: "142", meta: "9 states · 6 minerals" },
  { label: "Monitored", value: "128", meta: "Weekly revisit cycle" },
  { label: "Potential encroachments", value: "17", meta: "Awaiting verification" },
  { label: "High priority", value: "6", meta: "Inspection recommended" },
  { label: "Outside boundary", value: "24.8 ha", meta: "Rolling 90 days" },
  { label: "Est. extraction", value: "1.84M m³", meta: "Volume from DEM delta" },
];

export type MonitoringEvent = {
  time: string;
  leaseId: string;
  title: string;
  detail: string;
  kind: "scan" | "detection" | "inspection" | "system";
};

export const monitoringActivity: MonitoringEvent[] = [
  {
    time: "31 Aug · 06:12",
    leaseId: "MH-042",
    title: "Encroachment lead generated",
    detail: "8.7 ha outside sanctioned boundary · combined confidence 94.2%",
    kind: "detection",
  },
  {
    time: "31 Aug · 06:08",
    leaseId: "JH-330",
    title: "Bench progression detected",
    detail: "4.1 ha outside boundary on southern flank",
    kind: "detection",
  },
  {
    time: "31 Aug · 05:54",
    leaseId: "—",
    title: "Sentinel-2 tile ingest complete",
    detail: "42 tiles · 12% mean cloud cover · L2A surface reflectance",
    kind: "scan",
  },
  {
    time: "30 Aug · 18:20",
    leaseId: "OD-018",
    title: "Field inspection scheduled",
    detail: "Assigned to Inspector R. Menon · window 02–04 Sep",
    kind: "inspection",
  },
  {
    time: "30 Aug · 06:02",
    leaseId: "RJ-091",
    title: "Rule engine flag",
    detail: "NDVI loss + slope threshold breach adjacent to lease edge",
    kind: "detection",
  },
  {
    time: "29 Aug · 22:40",
    leaseId: "—",
    title: "Change-segmentation model v4.2 deployed",
    detail: "Validation IoU 0.83 on 1,204 labelled pits",
    kind: "system",
  },
];

export type Detection = {
  leaseId: string;
  ml: { confidence: number; detectedHa: number; outsideHa: number };
  rule: { confidence: number; detectedHa: number; outsideHa: number };
  combined: { confidence: number; detectedHa: number; outsideHa: number };
  agreement: number;
  scene: string;
  capturedAt: string;
};

export const detections: Record<string, Detection> = {
  "MH-042": {
    leaseId: "MH-042",
    ml: { confidence: 0.93, detectedHa: 38.4, outsideHa: 8.7 },
    rule: { confidence: 0.89, detectedHa: 36.1, outsideHa: 7.9 },
    combined: { confidence: 0.942, detectedHa: 38.4, outsideHa: 8.7 },
    agreement: 0.84,
    scene: "S2B_MSIL2A_20260831T051649",
    capturedAt: "31 Aug 2026 · 06:12 IST",
  },
  "OD-018": {
    leaseId: "OD-018",
    ml: { confidence: 0.88, detectedHa: 91.2, outsideHa: 3.2 },
    rule: { confidence: 0.84, detectedHa: 88.4, outsideHa: 2.8 },
    combined: { confidence: 0.871, detectedHa: 91.2, outsideHa: 3.2 },
    agreement: 0.79,
    scene: "S2A_MSIL2A_20260831T050121",
    capturedAt: "31 Aug 2026 · 06:08 IST",
  },
  "JH-330": {
    leaseId: "JH-330",
    ml: { confidence: 0.91, detectedHa: 210.5, outsideHa: 4.1 },
    rule: { confidence: 0.86, detectedHa: 204.8, outsideHa: 3.6 },
    combined: { confidence: 0.903, detectedHa: 210.5, outsideHa: 4.1 },
    agreement: 0.81,
    scene: "S2B_MSIL2A_20260831T045511",
    capturedAt: "31 Aug 2026 · 06:04 IST",
  },
};

export type TerrainProfile = {
  leaseId: string;
  maxDepthM: number;
  meanDepthM: number;
  affectedHa: number;
  volumeM3: number;
  pitBottomElevationM: number;
  surfaceElevationM: number;
  deepestPoint: { lat: number; lon: number };
  demSource: string;
};

export const terrainProfiles: Record<string, TerrainProfile> = {
  "MH-042": {
    leaseId: "MH-042",
    maxDepthM: 42.8,
    meanDepthM: 17.4,
    affectedHa: 8.7,
    volumeM3: 412000,
    pitBottomElevationM: 742.3,
    surfaceElevationM: 785.1,
    deepestPoint: { lat: 21.8432, lon: 85.4211 },
    demSource: "Cartosat-1 DEM 10 m + Sentinel-2 stereo",
  },
  "OD-018": {
    leaseId: "OD-018",
    maxDepthM: 36.2,
    meanDepthM: 14.1,
    affectedHa: 3.2,
    volumeM3: 268400,
    pitBottomElevationM: 604.8,
    surfaceElevationM: 641.0,
    deepestPoint: { lat: 22.1042, lon: 85.3812 },
    demSource: "Cartosat-1 DEM 10 m",
  },
  "JH-330": {
    leaseId: "JH-330",
    maxDepthM: 61.2,
    meanDepthM: 24.8,
    affectedHa: 4.1,
    volumeM3: 884300,
    pitBottomElevationM: 168.4,
    surfaceElevationM: 229.6,
    deepestPoint: { lat: 23.7957, lon: 86.4304 },
    demSource: "Cartosat-1 DEM 10 m + LiDAR control",
  },
};

export type PassRecord = {
  date: string;
  iso: string;
  detectedHa: number;
  outsideHa: number;
  volumeM3: number;
  maxDepthM: number;
  confidence: number;
  cloud: number;
};

export const passHistory: Record<string, PassRecord[]> = {
  "MH-042": [
    {
      date: "27 Jul",
      iso: "2026-07-27",
      detectedHa: 31.2,
      outsideHa: 4.3,
      volumeM3: 268000,
      maxDepthM: 34.1,
      confidence: 0.81,
      cloud: 8,
    },
    {
      date: "03 Aug",
      iso: "2026-08-03",
      detectedHa: 33.0,
      outsideHa: 5.1,
      volumeM3: 296000,
      maxDepthM: 36.0,
      confidence: 0.84,
      cloud: 22,
    },
    {
      date: "10 Aug",
      iso: "2026-08-10",
      detectedHa: 34.4,
      outsideHa: 6.1,
      volumeM3: 322000,
      maxDepthM: 37.8,
      confidence: 0.86,
      cloud: 5,
    },
    {
      date: "17 Aug",
      iso: "2026-08-17",
      detectedHa: 35.9,
      outsideHa: 6.9,
      volumeM3: 351000,
      maxDepthM: 39.4,
      confidence: 0.88,
      cloud: 14,
    },
    {
      date: "24 Aug",
      iso: "2026-08-24",
      detectedHa: 37.1,
      outsideHa: 7.6,
      volumeM3: 384000,
      maxDepthM: 41.0,
      confidence: 0.91,
      cloud: 9,
    },
    {
      date: "31 Aug",
      iso: "2026-08-31",
      detectedHa: 38.4,
      outsideHa: 8.7,
      volumeM3: 412000,
      maxDepthM: 42.8,
      confidence: 0.942,
      cloud: 12,
    },
  ],
};

export type InspectionStatus =
  | "pending-review"
  | "inspection-recommended"
  | "scheduled"
  | "field-verification"
  | "verified"
  | "rejected";

export type Inspection = {
  id: string;
  leaseId: string;
  operator: string;
  location: string;
  priority: Priority;
  status: InspectionStatus;
  detectedAt: string;
  satellite: string;
  confidence: number;
  outsideHa: number;
  volumeM3: number;
  maxDepthM: number;
  analyst: string | null;
  note: string;
  audit: { time: string; actor: string; action: string }[];
};

export const inspections: Inspection[] = [
  {
    id: "MSL-2481",
    leaseId: "MH-042",
    operator: "Kamthi Minerals Pvt Ltd",
    location: "Nagpur, Maharashtra",
    priority: "high",
    status: "inspection-recommended",
    detectedAt: "31 Aug 2026 · 06:12 IST",
    satellite: "Sentinel-2 L2A · S2B_MSIL2A_20260831T051649",
    confidence: 0.942,
    outsideHa: 8.7,
    volumeM3: 412000,
    maxDepthM: 42.8,
    analyst: null,
    note: "Bench progression crosses the sanctioned boundary on the north-east flank. Haul road extension visible across two consecutive passes.",
    audit: [
      {
        time: "31 Aug · 06:12",
        actor: "system",
        action: "Lead generated by combined detector (conf 94.2%)",
      },
      { time: "31 Aug · 07:40", actor: "A. Thomas", action: "Lead opened for triage" },
    ],
  },
  {
    id: "MSL-2477",
    leaseId: "OD-018",
    operator: "Barbil Iron Resources Ltd",
    location: "Keonjhar, Odisha",
    priority: "medium",
    status: "scheduled",
    detectedAt: "31 Aug 2026 · 06:08 IST",
    satellite: "Sentinel-2 L2A · S2A_MSIL2A_20260831T050121",
    confidence: 0.871,
    outsideHa: 3.2,
    volumeM3: 268400,
    maxDepthM: 36.2,
    analyst: "R. Menon",
    note: "Vegetation loss adjacent to lease edge. Overlaps a pending boundary revision — confirm cadastral layer before field tasking.",
    audit: [
      {
        time: "31 Aug · 06:08",
        actor: "system",
        action: "Lead generated by combined detector (conf 87.1%)",
      },
      { time: "30 Aug · 18:20", actor: "S. Iyer", action: "Field inspection scheduled 02–04 Sep" },
    ],
  },
  {
    id: "MSL-2470",
    leaseId: "TG-113",
    operator: "Godavari Sand Reaches Corp",
    location: "Bhadrachalam, Telangana",
    priority: "high",
    status: "field-verification",
    detectedAt: "28 Aug 2026 · 06:04 IST",
    satellite: "Sentinel-2 L2A · S2B_MSIL2A_20260828T051112",
    confidence: 0.884,
    outsideHa: 6.3,
    volumeM3: 138600,
    maxDepthM: 9.4,
    analyst: "P. Nair",
    note: "Extraction footprint expanded beyond the reach polygon during the low-flow window.",
    audit: [
      {
        time: "28 Aug · 06:04",
        actor: "system",
        action: "Lead generated by water-index anomaly + haul-track ML",
      },
      { time: "29 Aug · 11:02", actor: "P. Nair", action: "Field team dispatched" },
    ],
  },
  {
    id: "MSL-2468",
    leaseId: "JH-330",
    operator: "Dhanbad Collieries Pvt Ltd",
    location: "Dhanbad, Jharkhand",
    priority: "high",
    status: "pending-review",
    detectedAt: "31 Aug 2026 · 06:04 IST",
    satellite: "Sentinel-2 L2A · S2B_MSIL2A_20260831T045511",
    confidence: 0.903,
    outsideHa: 4.1,
    volumeM3: 884300,
    maxDepthM: 61.2,
    analyst: null,
    note: "Overburden dump and active bench extend past the southern boundary marker.",
    audit: [
      {
        time: "31 Aug · 06:04",
        actor: "system",
        action: "Lead generated by combined detector (conf 90.3%)",
      },
    ],
  },
  {
    id: "MSL-2462",
    leaseId: "MP-067",
    operator: "Singrauli Coalfields Ltd",
    location: "Singrauli, Madhya Pradesh",
    priority: "low",
    status: "pending-review",
    detectedAt: "26 Aug 2026 · 06:20 IST",
    satellite: "Sentinel-2 L2A · S2A_MSIL2A_20260826T050902",
    confidence: 0.641,
    outsideHa: 1.2,
    volumeM3: 1842000,
    maxDepthM: 78.5,
    analyst: null,
    note: "Low confidence — cloud contamination in two of five scenes. Re-scan requested.",
    audit: [
      {
        time: "26 Aug · 06:20",
        actor: "system",
        action: "Lead generated by rule engine (overburden spread)",
      },
    ],
  },
  {
    id: "MSL-2455",
    leaseId: "KA-451",
    operator: "Ballari Ore Mining Co",
    location: "Ballari, Karnataka",
    priority: "low",
    status: "rejected",
    detectedAt: "22 Aug 2026 · 06:02 IST",
    satellite: "Sentinel-2 L2A · S2B_MSIL2A_20260822T051401",
    confidence: 0.573,
    outsideHa: 0,
    volumeM3: 402100,
    maxDepthM: 44.1,
    analyst: "R. Menon",
    note: "Field verification found an approved internal road realignment inside the lease. Detection rejected.",
    audit: [
      {
        time: "22 Aug · 06:02",
        actor: "system",
        action: "Lead generated by ML detector (conf 57.3%)",
      },
      {
        time: "24 Aug · 15:12",
        actor: "R. Menon",
        action: "Detection rejected after field verification",
      },
    ],
  },
  {
    id: "MSL-2450",
    leaseId: "CG-208",
    operator: "Raigarh Bauxite Associates",
    location: "Raigarh, Chhattisgarh",
    priority: "medium",
    status: "verified",
    detectedAt: "19 Aug 2026 · 06:16 IST",
    satellite: "Sentinel-2 L2A · S2A_MSIL2A_20260819T050744",
    confidence: 0.812,
    outsideHa: 2.4,
    volumeM3: 96800,
    maxDepthM: 18.6,
    analyst: "S. Iyer",
    note: "Field team confirmed excavation 2.4 ha beyond the sanctioned boundary. Referred to the district mining officer.",
    audit: [
      {
        time: "19 Aug · 06:16",
        actor: "system",
        action: "Lead generated by combined detector (conf 81.2%)",
      },
      {
        time: "23 Aug · 09:31",
        actor: "S. Iyer",
        action: "Verified in field; referred to district mining officer",
      },
    ],
  },
];

export type ImageryScene = {
  id: string;
  leaseId?: string;
  date: string;
  source: "Sentinel-2" | "High-resolution" | "DEM / Terrain";
  resolution: string;
  cloud: number;
  bands: string;
};

export const imageryScenes: ImageryScene[] = [
  {
    id: "S2B_20260831",
    leaseId: "MH-042",
    date: "31 Aug 2026",
    source: "Sentinel-2",
    resolution: "10 m",
    cloud: 12,
    bands: "B04/B03/B02 true colour",
  },
  {
    id: "S2A_20260824",
    leaseId: "MH-042",
    date: "24 Aug 2026",
    source: "Sentinel-2",
    resolution: "10 m",
    cloud: 9,
    bands: "B04/B03/B02 true colour",
  },
  {
    id: "HR_20260826",
    leaseId: "MH-042",
    date: "26 Aug 2026",
    source: "High-resolution",
    resolution: "0.5 m",
    cloud: 2,
    bands: "Pan-sharpened RGB",
  },
  {
    id: "DEM_20260820",
    leaseId: "MH-042",
    date: "20 Aug 2026",
    source: "DEM / Terrain",
    resolution: "10 m",
    cloud: 0,
    bands: "Cartosat-1 elevation",
  },
  {
    id: "S2B_20260817",
    leaseId: "MH-042",
    date: "17 Aug 2026",
    source: "Sentinel-2",
    resolution: "10 m",
    cloud: 14,
    bands: "B08/B04/B03 false colour",
  },
];
