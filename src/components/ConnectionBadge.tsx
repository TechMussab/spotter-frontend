/**
 * API connection status badge component.
 */

import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { checkHealth } from '../api/routingApi';

type ConnectionStatus = 'checking' | 'connected' | 'disconnected';

export function ConnectionBadge() {
  const [status, setStatus] = useState<ConnectionStatus>('checking');

  useEffect(() => {
    const check = async () => {
      try {
        await checkHealth();
        setStatus('connected');
      } catch {
        setStatus('disconnected');
      }
    };

    check();

    // Re-check every 30 seconds
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  const statusConfig = {
    checking: {
      icon: Loader2,
      text: 'Connecting...',
      className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      iconClassName: 'animate-spin',
    },
    connected: {
      icon: Wifi,
      text: 'API Connected',
      className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      iconClassName: '',
    },
    disconnected: {
      icon: WifiOff,
      text: 'API Offline',
      className: 'bg-red-500/20 text-red-400 border-red-500/30',
      iconClassName: '',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full border ${config.className}`}>
      <Icon className={`w-4 h-4 ${config.iconClassName}`} />
      {config.text}
    </span>
  );
}
