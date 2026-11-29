# 🚛 Spotter Frontend - Weather-Aware Truck Routing UI

React + TypeScript + Tailwind CSS frontend for the Weather-Aware Truck Routing application.

## 🔗 Links

- **Live App**: https://spotter-frontend-sigma.vercel.app
- **Backend Repo**: https://github.com/TechMussab/spotter-backend
- **Backend API**: https://spotter-backend-ten.vercel.app/api/

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | React 18 + TypeScript |
| Styling | Tailwind CSS |
| Maps | MapLibre GL + react-map-gl |
| Icons | Lucide React |
| Build | Vite |
| Deployment | Vercel |

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your backend URL
# VITE_API_BASE_URL=http://localhost:8000/api

# Start development server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── TripForm.tsx           # Origin/destination input form
│   │   ├── RouteCards.tsx         # Route comparison cards
│   │   ├── RouteMap.tsx           # MapLibre map with routes
│   │   ├── WeatherHeatLayer.tsx   # 48-hour weather grid overlay
│   │   ├── ForecastHeatmapBar.tsx # Time slider (0-48h)
│   │   ├── ConnectionBadge.tsx    # API status indicator
│   │   └── LoadingSkeleton.tsx    # Loading states
│   ├── api/
│   │   └── routingApi.ts          # Backend API client
│   ├── types/
│   │   └── routing.ts             # TypeScript interfaces
│   ├── App.tsx                    # Main application
│   └── main.tsx                   # Entry point
├── public/                        # Static assets
├── index.html                     # HTML template
├── package.json                   # Dependencies
├── tailwind.config.js             # Tailwind configuration
├── tsconfig.json                  # TypeScript configuration
└── vite.config.ts                 # Vite configuration
```

---

## ✨ Features

### Interactive Route Map
- **3 Route Options**: Visualize alternative routes on the map
- **Risk Markers**: Color-coded checkpoints showing weather risk
- **Click for Details**: Checkpoint popups with weather data

### Weather Heatmap
- **48-Hour Forecast**: Grid overlay showing weather conditions
- **Time Slider**: Scrub through forecast hours (0-48h)
- **Risk Coloring**: Green (Low) → Purple (No Travel)

### Route Comparison
- **Side-by-Side Cards**: Compare distance, duration, risk
- **Risk Breakdown**: Miles by risk level
- **Recommendation**: AI-selected safest route

---

## 🧪 Development

### Type Check
```bash
npx tsc --noEmit
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

---

## 🌐 Deployment (Vercel)

### Environment Variables (Vercel Dashboard)
```
VITE_API_BASE_URL=https://spotter-backend-ten.vercel.app/api
```

### Deploy
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or simply push to GitHub - Vercel auto-deploys on every push.

---

## 🎨 UI Components

### Risk Level Colors
| Risk | Color | Hex |
|------|-------|-----|
| Low | Emerald | `#10b981` |
| Moderate | Amber | `#f59e0b` |
| High | Orange | `#f97316` |
| Severe | Red | `#ef4444` |
| No Travel | Purple | `#7c3aed` |

### Map Styling
- **Base Map**: CARTO Dark Matter
- **Selected Route**: Blue (#3b82f6), 5px width
- **Alternate Routes**: Gray (#64748b), 3px width, 50% opacity

---

## 📱 Responsive Design

The UI is fully responsive:
- **Desktop**: Side-by-side sidebar + map layout
- **Tablet/Mobile**: Collapsible sidebar with overlay

---

## 📄 License

MIT License
