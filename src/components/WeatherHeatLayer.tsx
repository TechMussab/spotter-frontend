/**
 * Weather heatmap layer using MapLibre GL rectangles.
 * Draws cells once and recolors them when the slider moves.
 */

import { useMemo } from 'react';
import { Source, Layer } from 'react-map-gl/maplibre';
import type { Heatmap, HeatCell } from '../types/routing';

// Risk level colors (1=Low to 5=No Travel)
const RISK_COLORS: Record<number, { color: string; opacity: number }> = {
  1: { color: '#10b981', opacity: 0.3 },  // Low - green
  2: { color: '#f59e0b', opacity: 0.4 },  // Moderate - amber
  3: { color: '#f97316', opacity: 0.5 },  // High - orange
  4: { color: '#ef4444', opacity: 0.6 },  // Severe - red
  5: { color: '#7c3aed', opacity: 0.7 },  // No Travel - purple
};

interface Props {
  heatmap: Heatmap;
  hour: number;
  visible: boolean;
}

function cellTooltip(cell: HeatCell, hour: number): string {
  const riskLevel = cell.risk_level[hour] || 1;
  const riskNames = ['', 'Low', 'Moderate', 'High', 'Severe', 'No Travel'];
  return `${riskNames[riskLevel]} Risk\nWind: ${cell.wind_mph[hour]} mph\nRain: ${cell.rain_in_hr[hour].toFixed(2)} in/hr\nSnow: ${cell.snow_in_hr[hour].toFixed(1)} in/hr`;
}

export function WeatherHeatLayer({ heatmap, hour, visible }: Props) {
  // Create GeoJSON features for all cells
  const geojsonData = useMemo(() => {
    if (!heatmap?.cells?.length) return null;

    const half = heatmap.cell_size_deg / 2;

    const features = heatmap.cells.map((cell, index) => {
      const riskLevel = cell.risk_level[hour] || 1;
      const { color, opacity } = RISK_COLORS[riskLevel] || RISK_COLORS[1];

      // Create a polygon for each cell (rectangle)
      return {
        type: 'Feature' as const,
        id: index,
        properties: {
          riskLevel,
          color,
          opacity,
          tooltip: cellTooltip(cell, hour),
          wind: cell.wind_mph[hour],
          rain: cell.rain_in_hr[hour],
          snow: cell.snow_in_hr[hour],
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [[
            [cell.lng - half, cell.lat - half],
            [cell.lng + half, cell.lat - half],
            [cell.lng + half, cell.lat + half],
            [cell.lng - half, cell.lat + half],
            [cell.lng - half, cell.lat - half],
          ]],
        },
      };
    });

    return {
      type: 'FeatureCollection' as const,
      features,
    };
  }, [heatmap, hour]);

  if (!visible || !geojsonData) return null;

  return (
    <Source id="heatmap-cells" type="geojson" data={geojsonData}>
      <Layer
        id="heatmap-fill"
        type="fill"
        paint={{
          'fill-color': ['get', 'color'],
          'fill-opacity': ['get', 'opacity'],
        }}
      />
      <Layer
        id="heatmap-outline"
        type="line"
        paint={{
          'line-color': ['get', 'color'],
          'line-width': 0.5,
          'line-opacity': 0.3,
        }}
      />
    </Source>
  );
}
