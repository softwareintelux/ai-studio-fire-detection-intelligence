/**
 * Fire Detection & Risk Intelligence App types
 */

export interface AmbientParams {
  temp: number; // in Celsius
  humidity: number; // relative humidity percent (0-100)
  wind: number; // wind speed in km/h
  moisture: number; // fuel moisture percent (1-30)
  vegetation: string; // vegetation type: Grassland, Hardwood Forest, Pine/Conifer, Dry Brush, Urban/Residential
}

export interface AdvancedScanResult {
  fireDetected: boolean;
  smokeDetected: boolean;
  confidence: number;
  fireType: "wildfire" | "kitchen" | "electrical" | "chemical" | "structural_building" | "campfire" | "controlled_burn" | "non_fire_anomaly" | "none";
  intensity: "critical" | "high" | "moderate" | "low" | "none";
  threats: string[];
  visualObservations: string;
  tacticalRecommendations: string[];
  hazardRatingText: string;
  simulation: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface TelemetryNode {
  timestamp: string;
  temperature: number;
  smokePPM: number;
  coLevel: number;
  status: "NORMAL" | "STRESS" | "ALERT" | "CRITICAL";
}

export interface EvacuationTask {
  id: string;
  category: "defense" | "evac_kit" | "drill";
  title: string;
  description: string;
  checked: boolean;
}

export interface GeminiFireAssessment {
  riskLevel: string;
  confidence: string;
  fireSpreadProbability: string;
  expectedBehavior: string;
  recommendedActions: string[];
  evacuationRequirement: string;
  incidentSummary: string;
  criticalFactors: string[];
  simulation?: boolean;
}

export interface FireScenarioSample {
  id: string;
  name: string;
  url: string;
  desc: string;
  defaultParams: AmbientParams;
}
