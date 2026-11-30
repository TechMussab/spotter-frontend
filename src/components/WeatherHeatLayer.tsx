/**
 * Soft weather heat overlay.
 *
 * Each grid cell is painted as a flat rectangle onto an offscreen canvas,
 * the canvas is blurred so neighbouring cells melt into each other with
 * feathered edges, and the result is shown on the map as an image source.
 * The canvas is redrawn when the slider hour changes; no extra API calls.
 */

import { useMemo } from 'react';
import { Source, Layer } from 'react-map-gl/maplibre';
import type { Heatmap } from '../types/routing';

// Index = risk level (1 Low .. 5 No Travel). Alpha is baked into the fill.
const RISK_FILL: Record<number, string> = {
  1: 'rgba(16, 185, 129, 0.12)',  // Low - faint green so the map stays readable
  2: 'rgba(245, 158, 11, 0.55)',  // Moderate - amber
  3: 'rgba(249, 115, 22, 0.65)',  // High - orange
  4: 'rgba(239, 68, 68, 0.75)',   // Severe - red
  5: 'rgba(124, 58, 237, 0.85)',  // No Travel - purple
};

const MAX_CANVAS_PX = 1536;
// The blur hides fine detail, so a small canvas is enough and keeps the
// per-step PNG encode and texture upload cheap while the slider moves.
const BLURRED_PX_PER_CELL = 10;
const UNBLURRED_PX_PER_CELL = 4; // fallback: let the GPU's bilinear scaling smooth it
const BLUR_FRACTION_OF_CELL = 0.4;
const PAD_CELLS = 1.5; // room around the grid so the blur is not clipped

interface Props {
  heatmap: Heatmap;
  hour: number;
  visible: boolean;
}

// Web Mercator helpers (0..1 range). Drawing in mercator space keeps
// the canvas aligned with how MapLibre stretches an image source.
const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
};
const lngFromX = (x: number) => x * 360 - 180;
const latFromY = (y: number) =>
  (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

type LngLat = [number, number];
type Corners = [LngLat, LngLat, LngLat, LngLat];

interface Rendered {
  url: string;
  coordinates: Corners;
}

function render(heatmap: Heatmap, hour: number): Rendered | null {
  const { cells, cell_size_deg: size } = heatmap;
  if (!cells?.length) return null;

  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  const canBlur = 'filter' in probe;

  // Bounds of the cell grid in mercator space, padded for the blur
  const half = size / 2;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const c of cells) {
    minX = Math.min(minX, mercX(c.lng - half));
    maxX = Math.max(maxX, mercX(c.lng + half));
    minY = Math.min(minY, mercY(c.lat + half)); // north = smaller y
    maxY = Math.max(maxY, mercY(c.lat - half));
  }
  const pad = (PAD_CELLS * size) / 360;
  minX -= pad; maxX += pad; minY -= pad; maxY += pad;

  // Pixels per mercator unit, shrunk if the grid would exceed the canvas cap
  const widthUnits = maxX - minX;
  const heightUnits = maxY - minY;
  const cellUnits = size / 360;
  let pxPerCell = canBlur ? BLURRED_PX_PER_CELL : UNBLURRED_PX_PER_CELL;
  const longest = Math.max(widthUnits, heightUnits) / cellUnits;
  pxPerCell = Math.max(2, Math.min(pxPerCell, MAX_CANVAS_PX / longest));
  const scale = pxPerCell / cellUnits;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(widthUnits * scale));
  canvas.height = Math.max(1, Math.ceil(heightUnits * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Paint sharp cells on a scratch canvas, then blur the whole image once.
  // Blurring each fillRect separately lightens the borders between cells
  // (two half-faded edges composite to less than a full fill) and leaves a
  // visible dot grid.
  const sharp = canBlur ? document.createElement('canvas') : canvas;
  if (canBlur) {
    sharp.width = canvas.width;
    sharp.height = canvas.height;
  }
  const sctx = sharp.getContext('2d');
  if (!sctx) return null;

  for (const c of cells) {
    const level = c.risk_level[hour] || 1;
    sctx.fillStyle = RISK_FILL[level] ?? RISK_FILL[1];
    // Snap to whole pixels so neighbours share edges exactly: no seams, and
    // no overlap (which would double the alpha along cell borders).
    const x0 = Math.round((mercX(c.lng - half) - minX) * scale);
    const x1 = Math.round((mercX(c.lng + half) - minX) * scale);
    const y0 = Math.round((mercY(c.lat + half) - minY) * scale);
    const y1 = Math.round((mercY(c.lat - half) - minY) * scale);
    sctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  if (canBlur) {
    ctx.filter = `blur(${(pxPerCell * BLUR_FRACTION_OF_CELL).toFixed(1)}px)`;
    ctx.drawImage(sharp, 0, 0);
  }

  const west = lngFromX(minX);
  const east = lngFromX(maxX);
  const north = latFromY(minY);
  const south = latFromY(maxY);

  return {
    url: canvas.toDataURL('image/png'),
    coordinates: [
      [west, north],
      [east, north],
      [east, south],
      [west, south],
    ],
  };
}

export function WeatherHeatLayer({ heatmap, hour, visible }: Props) {
  // Stay mounted when hidden and toggle visibility instead. Remounting would
  // re-add the layer on top of the route lines.
  const rendered = useMemo(() => render(heatmap, hour), [heatmap, hour]);

  if (!rendered) return null;

  return (
    <Source
      id="heatmap-image"
      type="image"
      url={rendered.url}
      coordinates={rendered.coordinates}
    >
      <Layer
        id="heatmap-raster"
        type="raster"
        layout={{ visibility: visible ? 'visible' : 'none' }}
        paint={{
          'raster-opacity': 0.9,
          'raster-fade-duration': 0,
          'raster-resampling': 'linear',
        }}
      />
    </Source>
  );
}
