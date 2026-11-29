/**
 * Interactive map component for route visualization.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Map, { 
  Source, 
  Layer, 
  Marker, 
  Popup,
  NavigationControl,
  type MapRef,
  type ViewStateChangeEvent 
} from 'react-map-gl/maplibre';
import { AlertTriangle, Wind, CloudRain, Snowflake, Clock, MapPin } from 'lucide-react';
import type { RouteOption, Checkpoint, RiskTier, HeatmapPoint, CorridorForecast, CorridorForecastPoint } from '../types/routing';
import { RISK_COLORS } from '../types/routing';
import 'maplibre-gl/dist/maplibre-gl.css';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

interface RouteMapProps {
  routes: RouteOption[];
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
  showHeatmap: boolean;
  heatmapMetric: 'risk' | 'wind' | 'precipitation';
  forecastHourOffset: number;
  corridorForecast: CorridorForecast | null;
}

interface CheckpointMarkerData {
  checkpoint: Checkpoint;
  routeId: string;
  routeLabel: string;
}

function formatEta(eta: string): string {
  const date = new Date(eta);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function CheckpointPopupContent({ 
  checkpoint, 
  routeLabel 
}: { 
  checkpoint: Checkpoint; 
  routeLabel: string;
}) {
  const { risk, weather } = checkpoint;
  
  return (
    <div className="p-3 min-w-[280px]">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-slate-900">Mile {checkpoint.cumulative_miles.toFixed(0)}</span>
        <span 
          className="px-2 py-0.5 text-xs font-medium rounded-full"
          style={{ 
            backgroundColor: `${RISK_COLORS[risk.risk_level]}20`,
            color: RISK_COLORS[risk.risk_level],
            border: `1px solid ${RISK_COLORS[risk.risk_level]}40`
          }}
        >
          {risk.risk_level}
        </span>
      </div>
      
      <div className="text-xs text-slate-500 mb-3">
        {routeLabel} • {checkpoint.road_segment || 'En route'}
      </div>

      <div className="flex items-center gap-1.5 text-sm text-slate-700 mb-3">
        <Clock className="w-4 h-4 text-slate-400" />
        <span>ETA: {formatEta(checkpoint.eta)}</span>
      </div>

      {weather && (
        <div className="grid grid-cols-3 gap-2 p-2 bg-slate-100 rounded-md mb-3">
          <div className="text-center">
            <Wind className="w-4 h-4 mx-auto text-blue-500 mb-1" />
            <div className="text-sm font-medium text-slate-700">{weather.wind_mph.toFixed(0)}</div>
            <div className="text-xs text-slate-500">mph</div>
          </div>
          <div className="text-center">
            <CloudRain className="w-4 h-4 mx-auto text-blue-500 mb-1" />
            <div className="text-sm font-medium text-slate-700">{weather.rain_in_per_hr.toFixed(2)}</div>
            <div className="text-xs text-slate-500">in/hr</div>
          </div>
          <div className="text-center">
            <Snowflake className="w-4 h-4 mx-auto text-blue-500 mb-1" />
            <div className="text-sm font-medium text-slate-700">{weather.snow_in_per_hr.toFixed(1)}</div>
            <div className="text-xs text-slate-500">in/hr</div>
          </div>
        </div>
      )}

      {risk.base_risk_level !== risk.risk_level && (
        <div className="text-xs text-slate-600 mb-2">
          Base Risk: <span className="font-medium">{risk.base_risk_level}</span> → 
          Final: <span className="font-medium">{risk.risk_level}</span>
        </div>
      )}

      {risk.load_rule_applied && (
        <div className="p-2 bg-amber-50 border border-amber-200 rounded-md flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-700">
            <div className="font-medium mb-0.5">Load Rule Applied</div>
            <div>{risk.reason}</div>
          </div>
        </div>
      )}

      {!risk.load_rule_applied && risk.hazards.length > 0 && (
        <div className="text-xs text-slate-600">
          Triggered by: {risk.hazards.join(', ')}
        </div>
      )}
    </div>
  );
}

function MapLegend() {
  const risks: RiskTier[] = ['Low', 'Moderate', 'High', 'Severe', 'No Travel'];
  
  return (
    <div className="absolute bottom-4 right-4 p-3 bg-slate-800/95 backdrop-blur-sm rounded-lg border border-slate-700 shadow-lg">
      <div className="text-xs font-medium text-slate-400 mb-2">Risk Levels</div>
      <div className="space-y-1.5">
        {risks.map((risk) => (
          <div key={risk} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: RISK_COLORS[risk] }}
            />
            <span className="text-xs text-slate-300">{risk}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-2 border-t border-slate-700">
        <div className="text-xs font-medium text-slate-400 mb-2">Routes</div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-1 rounded-full bg-blue-500" />
            <span className="text-xs text-slate-300">Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 rounded-full bg-slate-500" />
            <span className="text-xs text-slate-300">Alternate</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RouteMap({
  routes,
  selectedRouteId,
  onSelectRoute: _onSelectRoute,
  showHeatmap,
  heatmapMetric,
  forecastHourOffset,
  corridorForecast,
}: RouteMapProps) {
  // Note: onSelectRoute could be used for clicking on route lines
  void _onSelectRoute;
  const mapRef = useRef<MapRef>(null);
  const [popupData, setPopupData] = useState<CheckpointMarkerData | null>(null);
  const [viewState, setViewState] = useState({
    longitude: -98.5795,
    latitude: 39.8283,
    zoom: 4,
  });

  // Get the selected route or the recommended one
  const selectedRoute = useMemo(() => {
    if (selectedRouteId) {
      return routes.find(r => r.id === selectedRouteId);
    }
    return routes.find(r => r.ranking.is_recommended) || routes[0];
  }, [routes, selectedRouteId]);

  // Fit map to route bounds when routes change
  useEffect(() => {
    if (routes.length === 0 || !mapRef.current) return;

    // Collect all coordinates from all routes
    const allCoords: [number, number][] = [];
    routes.forEach(route => {
      route.geometry.coordinates.forEach(coord => {
        allCoords.push(coord);
      });
    });

    if (allCoords.length === 0) return;

    // Calculate bounds
    let minLon = allCoords[0][0];
    let maxLon = allCoords[0][0];
    let minLat = allCoords[0][1];
    let maxLat = allCoords[0][1];

    allCoords.forEach(([lon, lat]) => {
      minLon = Math.min(minLon, lon);
      maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    });

    // Fit bounds with padding
    mapRef.current.fitBounds(
      [[minLon, minLat], [maxLon, maxLat]],
      { padding: 60, duration: 1000 }
    );
  }, [routes]);

  // Create GeoJSON for route lines
  const routeGeoJson = useMemo(() => {
    return {
      type: 'FeatureCollection' as const,
      features: routes.map(route => ({
        type: 'Feature' as const,
        properties: {
          id: route.id,
          label: route.label,
          isSelected: route.id === (selectedRouteId || selectedRoute?.id),
        },
        geometry: route.geometry,
      })),
    };
  }, [routes, selectedRouteId, selectedRoute]);

  // Create heatmap GeoJSON from corridor forecast data filtered by hour offset
  const heatmapGeoJson = useMemo(() => {
    if (!showHeatmap) return null;

    // If we have corridor forecast data, use it (filtered by hour offset)
    if (corridorForecast && corridorForecast.points.length > 0) {
      const filteredPoints = corridorForecast.points.filter(
        (point: CorridorForecastPoint) => point.hour_offset === forecastHourOffset
      );

      const features = filteredPoints.map((point: CorridorForecastPoint) => {
        let intensity = point.risk_level_numeric / 5; // Normalize 1-5 to 0-1

        // Adjust intensity based on metric
        if (heatmapMetric === 'wind') {
          intensity = Math.min(point.wind_mph / 55, 1);
        } else if (heatmapMetric === 'precipitation') {
          intensity = Math.min((point.rain_in_per_hr + point.snow_in_per_hr * 0.5) / 1, 1);
        }

        return {
          type: 'Feature' as const,
          properties: {
            intensity,
            risk_level: point.risk_level,
          },
          geometry: {
            type: 'Point' as const,
            coordinates: [point.lon, point.lat],
          },
        };
      });

      return {
        type: 'FeatureCollection' as const,
        features,
      };
    }

    // Fallback to checkpoint-based heatmap if no corridor forecast
    if (!selectedRoute) return null;

    const points = selectedRoute.score.heatmap_points.map((point: HeatmapPoint) => {
      let intensity = point.intensity;
      
      // Adjust intensity based on metric
      if (heatmapMetric === 'wind' && point.weather_summary) {
        const windMatch = point.weather_summary.match(/Wind: (\d+)/);
        if (windMatch) {
          intensity = Math.min(parseInt(windMatch[1], 10) / 55, 1);
        }
      } else if (heatmapMetric === 'precipitation' && point.weather_summary) {
        const rainMatch = point.weather_summary.match(/Rain: ([\d.]+)/);
        const snowMatch = point.weather_summary.match(/Snow: ([\d.]+)/);
        const rain = rainMatch ? parseFloat(rainMatch[1]) : 0;
        const snow = snowMatch ? parseFloat(snowMatch[1]) : 0;
        intensity = Math.min((rain + snow * 0.5) / 1, 1);
      }

      return {
        type: 'Feature' as const,
        properties: {
          intensity,
          risk_level: point.risk_level,
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [point.lon, point.lat],
        },
      };
    });

    return {
      type: 'FeatureCollection' as const,
      features: points,
    };
  }, [showHeatmap, selectedRoute, heatmapMetric, corridorForecast, forecastHourOffset]);

  // Collect checkpoint markers
  const checkpointMarkers = useMemo((): CheckpointMarkerData[] => {
    if (!selectedRoute) return [];

    return selectedRoute.checkpoints.map(checkpoint => ({
      checkpoint,
      routeId: selectedRoute.id,
      routeLabel: selectedRoute.label,
    }));
  }, [selectedRoute]);

  const handleMarkerClick = useCallback((data: CheckpointMarkerData) => {
    setPopupData(data);
  }, []);

  const handleViewStateChange = useCallback((evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState);
  }, []);

  return (
    <div className="relative w-full h-full">
      <Map
        ref={mapRef}
        {...viewState}
        onMove={handleViewStateChange}
        mapStyle={MAP_STYLE}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl position="top-left" />

        {/* Route Lines */}
        {routes.length > 0 && (
          <Source id="routes" type="geojson" data={routeGeoJson}>
            {/* Unselected routes (render first, below) */}
            <Layer
              id="route-line-unselected"
              type="line"
              filter={['!=', ['get', 'isSelected'], true]}
              paint={{
                'line-color': '#64748b',
                'line-width': 3,
                'line-opacity': 0.5,
              }}
            />
            {/* Selected route (render on top) */}
            <Layer
              id="route-line-selected"
              type="line"
              filter={['==', ['get', 'isSelected'], true]}
              paint={{
                'line-color': '#3b82f6',
                'line-width': 5,
                'line-opacity': 1,
              }}
            />
          </Source>
        )}

        {/* Weather Heatmap */}
        {showHeatmap && heatmapGeoJson && (
          <Source id="heatmap" type="geojson" data={heatmapGeoJson}>
            <Layer
              id="heatmap-layer"
              type="heatmap"
              paint={{
                'heatmap-weight': ['get', 'intensity'],
                'heatmap-intensity': 1,
                'heatmap-color': [
                  'interpolate',
                  ['linear'],
                  ['heatmap-density'],
                  0, 'rgba(0, 0, 0, 0)',
                  0.2, 'rgba(16, 185, 129, 0.4)',
                  0.4, 'rgba(245, 158, 11, 0.5)',
                  0.6, 'rgba(249, 115, 22, 0.6)',
                  0.8, 'rgba(239, 68, 68, 0.7)',
                  1, 'rgba(124, 58, 237, 0.8)',
                ],
                'heatmap-radius': 30,
                'heatmap-opacity': 0.7,
              }}
            />
          </Source>
        )}

        {/* Checkpoint Markers */}
        {checkpointMarkers.map((data) => (
          <Marker
            key={`${data.routeId}-${data.checkpoint.index}`}
            longitude={data.checkpoint.lon}
            latitude={data.checkpoint.lat}
            anchor="center"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              handleMarkerClick(data);
            }}
          >
            <div
              className="w-4 h-4 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-125 transition-transform"
              style={{ backgroundColor: RISK_COLORS[data.checkpoint.risk.risk_level] }}
              title={`Mile ${data.checkpoint.cumulative_miles.toFixed(0)} - ${data.checkpoint.risk.risk_level}`}
            />
          </Marker>
        ))}

        {/* Origin/Destination Markers */}
        {selectedRoute && (
          <>
            <Marker
              longitude={selectedRoute.geometry.coordinates[0][0]}
              latitude={selectedRoute.geometry.coordinates[0][1]}
              anchor="bottom"
            >
              <div className="flex flex-col items-center">
                <MapPin className="w-8 h-8 text-emerald-500 drop-shadow-lg" fill="#10b981" />
                <span className="text-xs font-medium text-white bg-emerald-500 px-1.5 py-0.5 rounded mt-1">Start</span>
              </div>
            </Marker>
            <Marker
              longitude={selectedRoute.geometry.coordinates[selectedRoute.geometry.coordinates.length - 1][0]}
              latitude={selectedRoute.geometry.coordinates[selectedRoute.geometry.coordinates.length - 1][1]}
              anchor="bottom"
            >
              <div className="flex flex-col items-center">
                <MapPin className="w-8 h-8 text-red-500 drop-shadow-lg" fill="#ef4444" />
                <span className="text-xs font-medium text-white bg-red-500 px-1.5 py-0.5 rounded mt-1">End</span>
              </div>
            </Marker>
          </>
        )}

        {/* Checkpoint Popup */}
        {popupData && (
          <Popup
            longitude={popupData.checkpoint.lon}
            latitude={popupData.checkpoint.lat}
            anchor="bottom"
            onClose={() => setPopupData(null)}
            closeButton={true}
            closeOnClick={false}
            className="checkpoint-popup"
          >
            <CheckpointPopupContent
              checkpoint={popupData.checkpoint}
              routeLabel={popupData.routeLabel}
            />
          </Popup>
        )}
      </Map>

      {/* Map Legend */}
      <MapLegend />

      {/* Empty State Overlay */}
      {routes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="text-center p-6">
            <MapPin className="w-16 h-16 mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400 text-lg">Enter trip details to view routes</p>
            <p className="text-slate-500 text-sm mt-1">Routes will appear here with weather risk analysis</p>
          </div>
        </div>
      )}
    </div>
  );
}
