/**
 * Forecast heatmap controls with time slider and metric selector.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Thermometer, 
  Wind, 
  CloudRain, 
  Play, 
  Pause, 
  Layers,
  Clock
} from 'lucide-react';

interface ForecastHeatmapBarProps {
  showHeatmap: boolean;
  onToggleHeatmap: (show: boolean) => void;
  heatmapMetric: 'risk' | 'wind' | 'precipitation';
  onMetricChange: (metric: 'risk' | 'wind' | 'precipitation') => void;
  forecastHourOffset: number;
  onForecastHourChange: (hour: number) => void;
  departureTime: string | null;
  isDisabled: boolean;
}

function formatForecastTime(departureTime: string | null, hourOffset: number): string {
  if (!departureTime) return `+${hourOffset}h`;
  
  const departure = new Date(departureTime);
  const forecast = new Date(departure.getTime() + hourOffset * 60 * 60 * 1000);
  
  return forecast.toLocaleString('en-US', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function ForecastHeatmapBar({
  showHeatmap,
  onToggleHeatmap,
  heatmapMetric,
  onMetricChange,
  forecastHourOffset,
  onForecastHourChange,
  departureTime,
  isDisabled,
}: ForecastHeatmapBarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Animation loop for play/pause
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = (timestamp: number) => {
      if (timestamp - lastUpdateRef.current >= 100) { // Update every 100ms
        lastUpdateRef.current = timestamp;
        onForecastHourChange((forecastHourOffset + 1) % 49); // Loop 0-48
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, forecastHourOffset, onForecastHourChange]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    onForecastHourChange(value);
  }, [onForecastHourChange]);

  const handleSliderMouseDown = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const metrics = [
    { id: 'risk' as const, label: 'Overall Risk', icon: Thermometer },
    { id: 'wind' as const, label: 'Wind', icon: Wind },
    { id: 'precipitation' as const, label: 'Precipitation', icon: CloudRain },
  ];

  return (
    <div className={`bg-slate-800/95 backdrop-blur-sm border-t border-slate-700 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="px-4 py-3">
        {/* Top Row: Toggle and Metric Selector */}
        <div className="flex items-center justify-between mb-3">
          {/* Heatmap Toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <div className={`relative w-10 h-5 rounded-full transition-colors ${showHeatmap ? 'bg-blue-600' : 'bg-slate-600'}`}>
              <input
                type="checkbox"
                checked={showHeatmap}
                onChange={(e) => onToggleHeatmap(e.target.checked)}
                className="sr-only"
              />
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${showHeatmap ? 'translate-x-5' : ''}`} />
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300">Weather Heatmap</span>
            </div>
          </label>

          {/* Metric Selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-700/50 rounded-lg">
            {metrics.map((metric) => (
              <button
                key={metric.id}
                onClick={() => onMetricChange(metric.id)}
                disabled={!showHeatmap}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-all ${
                  heatmapMetric === metric.id && showHeatmap
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-600/50'
                } ${!showHeatmap ? 'opacity-50' : ''}`}
              >
                <metric.icon className="w-3.5 h-3.5" />
                {metric.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Row: Time Slider */}
        <div className="flex items-center gap-4">
          {/* Play/Pause Button */}
          <button
            onClick={togglePlay}
            disabled={!showHeatmap}
            className={`p-2 rounded-lg transition-colors ${
              showHeatmap
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                : 'bg-slate-700/50 text-slate-500'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>

          {/* Time Display */}
          <div className="flex items-center gap-2 min-w-[140px]">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-300">
              {formatForecastTime(departureTime, forecastHourOffset)}
            </span>
            <span className="text-xs text-slate-500">
              (+{forecastHourOffset}h)
            </span>
          </div>

          {/* Slider */}
          <div className="flex-1 flex items-center gap-3">
            <span className="text-xs text-slate-500 w-8">+0h</span>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={forecastHourOffset}
              onChange={handleSliderChange}
              onMouseDown={handleSliderMouseDown}
              onTouchStart={handleSliderMouseDown}
              disabled={!showHeatmap}
              className={`flex-1 h-2 rounded-full appearance-none cursor-pointer ${
                showHeatmap ? 'bg-slate-600' : 'bg-slate-700'
              } [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-500 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer`}
            />
            <span className="text-xs text-slate-500 w-10">+48h</span>
          </div>
        </div>

        {/* Gradient Legend */}
        {showHeatmap && (
          <div className="mt-3 pt-3 border-t border-slate-700">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Low Risk</span>
              <span>High Risk</span>
            </div>
            <div className="h-2 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 via-orange-500 to-purple-500" />
          </div>
        )}
      </div>
    </div>
  );
}
