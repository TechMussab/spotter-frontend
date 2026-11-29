/**
 * TypeScript types for the Weather-Aware Truck Routing API.
 * Matches the backend /api/routes/analyze/ request and response schema.
 */

// ==================== Request Types ====================

export interface AnalyzeRequest {
  origin: string;
  destination: string;
  departure_datetime: string; // ISO 8601 format
  load_weight_lbs: number;
  sample_interval_miles: 10 | 25 | 50;
}

// ==================== Response Types ====================

export interface Location {
  query: string;
  lat: number;
  lon: number;
  display_name: string;
}

export interface WeatherData {
  wind_mph: number;
  rain_in_per_hr: number;
  snow_in_per_hr: number;
  temperature_f: number;
  forecast_time: string;
}

export type RiskTier = 'Low' | 'Moderate' | 'High' | 'Severe' | 'No Travel';

export interface CheckpointRisk {
  checkpoint_index: number;
  risk_level: RiskTier;
  risk_level_numeric: number;
  base_risk_level: RiskTier;
  base_risk_level_numeric: number;
  load_rule_applied: boolean;
  reason: string;
  hazards: string[];
  wind_risk: RiskTier;
  rain_risk: RiskTier;
  snow_risk: RiskTier;
  weather_values: {
    wind_mph: number;
    rain_in_per_hr: number;
    snow_in_per_hr: number;
  };
}

export interface Checkpoint {
  index: number;
  lat: number;
  lon: number;
  cumulative_miles: number;
  distance_along_route_miles: number;
  elapsed_hours: number;
  eta: string;
  road_segment: string | null;
  weather: WeatherData | null;
  risk: CheckpointRisk;
}

export interface RouteStep {
  instruction: string;
  road_name: string;
  distance_miles: number;
  duration_minutes: number;
}

export interface RouteGeometry {
  type: 'LineString';
  coordinates: [number, number][]; // [lon, lat][]
}

export interface RiskMileageBreakdown {
  low_miles: number;
  moderate_miles: number;
  high_miles: number;
  severe_miles: number;
  no_travel_miles: number;
  total_miles: number;
}

export interface HeatmapPoint {
  lat: number;
  lon: number;
  risk_level: RiskTier;
  risk_level_numeric: number;
  intensity: number; // 0.0 to 1.0
  mile_marker: number;
  eta: string;
  hazards: string[];
  weather_summary: string;
}

export interface RouteScore {
  route_id: string;
  mileage_by_risk: RiskMileageBreakdown;
  average_risk_score: number;
  max_risk_level: RiskTier;
  max_risk_level_numeric: number;
  has_no_travel: boolean;
  no_travel_segments: number;
  severe_segments: number;
  high_segments: number;
  total_checkpoints: number;
  heatmap_points: HeatmapPoint[];
  risk_summary: string;
}

export interface RouteRanking {
  route_id: string;
  rank: number;
  is_recommended: boolean;
  recommendation_score: number;
  recommendation_reason: string;
  warnings: string[];
}

export interface CorridorForecastPoint {
  lat: number;
  lon: number;
  mile_marker: number;
  hour_offset: number;
  forecast_time: string;
  wind_mph: number;
  rain_in_per_hr: number;
  snow_in_per_hr: number;
  temperature_f: number;
  risk_level: RiskTier;
  risk_level_numeric: number;
}

export interface CorridorForecast {
  departure_time: string;
  num_points: number;
  num_hours: number;
  points: CorridorForecastPoint[];
}

// New heatmap types matching reference implementation
export interface HeatCell {
  lat: number;
  lng: number;
  risk_level: number[];  // 49 values, one per hour (1-5)
  wind_mph: number[];
  rain_in_hr: number[];
  snow_in_hr: number[];
}

export interface Heatmap {
  start_time: string;
  hours: number;
  cell_size_deg: number;
  cells: HeatCell[];
}

export interface RouteOption {
  id: string;
  label: string;
  distance_miles: number;
  duration_hours: number;
  geometry: RouteGeometry;
  steps: RouteStep[];
  checkpoints: Checkpoint[];
  score: RouteScore;
  ranking: RouteRanking;
}

export interface AnalyzeResponse {
  origin: Location;
  destination: Location;
  departure_datetime: string;
  load_weight_lbs: number;
  sample_interval_miles: number;
  routes: RouteOption[];
  recommended_route_id: string;
  recommendation_summary: string;
  has_safe_route: boolean;
  heatmap: Heatmap | null;
  warnings: string[];
  generated_at: string;
}

// ==================== UI State Types ====================

export interface ApiError {
  message: string;
  details?: Record<string, string[]>;
}

export interface LoadingState {
  isLoading: boolean;
  error: ApiError | null;
}

// ==================== Utility Types ====================

export const RISK_COLORS: Record<RiskTier, string> = {
  'Low': '#10b981',      // Emerald
  'Moderate': '#f59e0b', // Amber
  'High': '#f97316',     // Orange
  'Severe': '#ef4444',   // Red
  'No Travel': '#7c3aed', // Purple
};

export const RISK_BG_COLORS: Record<RiskTier, string> = {
  'Low': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Moderate': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'High': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Severe': 'bg-red-500/20 text-red-400 border-red-500/30',
  'No Travel': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

export const LOAD_WEIGHT_PRESETS = [
  { label: '18,000 lb', value: 18000 },
  { label: '35,000 lb', value: 35000 },
  { label: '45,000 lb', value: 45000 },
  { label: '60,000 lb', value: 60000 },
  { label: '80,000 lb', value: 80000 },
];

export const SAMPLE_INTERVAL_OPTIONS: { label: string; value: 10 | 25 | 50 }[] = [
  { label: '10 mi', value: 10 },
  { label: '25 mi', value: 25 },
  { label: '50 mi', value: 50 },
];
