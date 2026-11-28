/**
 * Trip planning form component with inputs for route analysis.
 */

import { useState, useCallback } from 'react';
import { MapPin, Calendar, Weight, Ruler, Loader2, AlertCircle, Navigation } from 'lucide-react';
import type { AnalyzeRequest } from '../types/routing';
import { LOAD_WEIGHT_PRESETS, SAMPLE_INTERVAL_OPTIONS } from '../types/routing';
import { getDefaultDepartureTime } from '../api/routingApi';

interface TripFormProps {
  onSubmit: (request: AnalyzeRequest) => void;
  isLoading: boolean;
  error: string | null;
}

export function TripForm({ onSubmit, isLoading, error }: TripFormProps) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDateTime, setDepartureDateTime] = useState(getDefaultDepartureTime());
  const [loadWeight, setLoadWeight] = useState(40000);
  const [sampleInterval, setSampleInterval] = useState<10 | 25 | 50>(25);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!origin.trim() || !destination.trim()) {
      return;
    }

    const request: AnalyzeRequest = {
      origin: origin.trim(),
      destination: destination.trim(),
      departure_datetime: new Date(departureDateTime).toISOString(),
      load_weight_lbs: loadWeight,
      sample_interval_miles: sampleInterval,
    };

    onSubmit(request);
  }, [origin, destination, departureDateTime, loadWeight, sampleInterval, onSubmit]);

  const handleWeightChange = (value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 0 && num <= 80000) {
      setLoadWeight(num);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Navigation className="w-5 h-5 text-blue-400" />
          Trip Planning
        </h2>
      </div>

      <div className="flex-1 p-4 space-y-5 overflow-y-auto">
        {/* Origin Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Origin</label>
          <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
            <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Enter starting location..."
              className="flex-1 bg-transparent text-sm placeholder-slate-500 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Destination Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Destination</label>
          <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
            <MapPin className="w-4 h-4 text-red-400 flex-shrink-0" />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Enter destination..."
              className="flex-1 bg-transparent text-sm placeholder-slate-500 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Departure Date & Time */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Departure Date & Time</label>
          <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
            <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <input
              type="datetime-local"
              value={departureDateTime}
              onChange={(e) => setDepartureDateTime(e.target.value)}
              className="flex-1 bg-transparent text-sm text-slate-200 focus:outline-none [&::-webkit-calendar-picker-indicator]:invert"
              required
            />
          </div>
        </div>

        {/* Load Weight */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Load Weight (lbs)</label>
          <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
            <Weight className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <input
              type="number"
              value={loadWeight}
              onChange={(e) => handleWeightChange(e.target.value)}
              min={0}
              max={80000}
              step={1000}
              className="flex-1 bg-transparent text-sm placeholder-slate-500 focus:outline-none"
              required
            />
            <span className="text-xs text-slate-500">lbs</span>
          </div>
          
          {/* Weight Presets */}
          <div className="flex flex-wrap gap-2 mt-2">
            {LOAD_WEIGHT_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setLoadWeight(preset.value)}
                className={`px-2.5 py-1 text-xs rounded-full border transition-all ${
                  loadWeight === preset.value
                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                    : 'bg-slate-700/50 border-slate-600 text-slate-400 hover:border-slate-500'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Checkpoint Interval */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Checkpoint Interval</label>
          <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg">
            <Ruler className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div className="flex-1 flex gap-2">
              {SAMPLE_INTERVAL_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSampleInterval(option.value)}
                  className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-all ${
                    sampleInterval === option.value
                      ? 'bg-purple-500/20 border border-purple-500/50 text-purple-400'
                      : 'bg-slate-600/50 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="p-4 border-t border-slate-700">
        <button
          type="submit"
          disabled={isLoading || !origin.trim() || !destination.trim()}
          className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing Routes...
            </>
          ) : (
            <>
              <Navigation className="w-5 h-5" />
              Calculate Routes
            </>
          )}
        </button>
      </div>
    </form>
  );
}
