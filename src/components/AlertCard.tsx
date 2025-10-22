import { AlertTriangle, Clock, MapPin, Flame, CloudRain, Wind, Waves } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Alert = Database['public']['Tables']['disaster_alerts']['Row'];

interface AlertCardProps {
  alert: Alert;
}

const severityColors = {
  info: 'bg-blue-100 border-blue-300 text-blue-800',
  warning: 'bg-yellow-100 border-yellow-300 text-yellow-800',
  severe: 'bg-orange-100 border-orange-300 text-orange-800',
  critical: 'bg-red-100 border-red-300 text-red-800',
};

const severityBadgeColors = {
  info: 'bg-blue-600 text-white',
  warning: 'bg-yellow-600 text-white',
  severe: 'bg-orange-600 text-white',
  critical: 'bg-red-600 text-white',
};

const disasterIcons: Record<string, any> = {
  fire: Flame,
  flood: CloudRain,
  hurricane: Wind,
  tornado: Wind,
  tsunami: Waves,
  earthquake: AlertTriangle,
  default: AlertTriangle,
};

export function AlertCard({ alert }: AlertCardProps) {
  const Icon = disasterIcons[alert.disaster_type.toLowerCase()] || disasterIcons.default;
  const isExpired = alert.expires_at && new Date(alert.expires_at) < new Date();

  return (
    <div
      className={`border-2 rounded-xl p-6 transition-all hover:shadow-lg ${
        isExpired ? 'opacity-60' : severityColors[alert.severity]
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full ${isExpired ? 'bg-gray-200' : severityBadgeColors[alert.severity]}`}>
          <Icon className="w-6 h-6" />
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h3 className="text-xl font-bold mb-1">{alert.title}</h3>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                  isExpired ? 'bg-gray-400 text-white' : severityBadgeColors[alert.severity]
                }`}>
                  {isExpired ? 'Expired' : alert.severity}
                </span>
                <span className="px-3 py-1 bg-slate-200 text-slate-700 rounded-full text-xs font-semibold uppercase">
                  {alert.disaster_type}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm mb-4 leading-relaxed">{alert.description}</p>

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span className="font-medium">{alert.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>
                {new Date(alert.issued_at).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          {alert.expires_at && (
            <div className="mt-3 text-sm font-medium">
              {isExpired ? (
                <span className="text-gray-600">
                  Expired on {new Date(alert.expires_at).toLocaleString()}
                </span>
              ) : (
                <span>
                  Expires: {new Date(alert.expires_at).toLocaleString()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
