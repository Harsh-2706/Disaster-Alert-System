import { useState, useEffect } from 'react';
import { Shield, Heart, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type Alert = Database['public']['Tables']['disaster_alerts']['Row'];

export function MarkSafeButton() {
  const { user, profile } = useAuth();
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);
  const [status, setStatus] = useState<'safe' | 'needs_help'>('safe');
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadActiveAlerts();
  }, []);

  async function loadActiveAlerts() {
    const { data } = await supabase
      .from('disaster_alerts')
      .select('*')
      .eq('status', 'active')
      .order('issued_at', { ascending: false })
      .limit(5);

    if (data) setActiveAlerts(data);
  }

  async function handleMarkSafe() {
    setLoading(true);

    try {
      let latitude = profile?.latitude;
      let longitude = profile?.longitude;

      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 3000,
            });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (e) {
          console.log('Using profile location');
        }
      }

      await supabase.from('safety_status').insert({
        user_id: user?.id,
        alert_id: selectedAlert || activeAlerts[0]?.id || null,
        status,
        location: profile?.location || 'Unknown',
        latitude: latitude || null,
        longitude: longitude || null,
        message: message || null,
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowModal(false);
        setMessage('');
      }, 2000);
    } catch (error) {
      console.error('Error updating safety status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="bg-white bg-opacity-20 p-2 rounded-full">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold">Status Updated!</p>
            <p className="text-sm">Your loved ones have been notified</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-6 rounded-2xl shadow-2xl transition-all transform hover:scale-105 active:scale-95"
      >
        <div className="flex items-center gap-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-full">
            <Shield className="w-8 h-8" />
          </div>
          <div className="text-left">
            <p className="text-2xl font-bold">Mark Me Safe</p>
            <p className="text-sm opacity-90">Update Status</p>
          </div>
        </div>
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Update Your Safety Status</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Your Status
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setStatus('safe')}
                    className={`p-4 rounded-xl border-2 transition ${
                      status === 'safe'
                        ? 'border-green-600 bg-green-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Shield className={`w-8 h-8 mx-auto mb-2 ${
                      status === 'safe' ? 'text-green-600' : 'text-slate-400'
                    }`} />
                    <p className={`font-semibold ${
                      status === 'safe' ? 'text-green-900' : 'text-slate-600'
                    }`}>
                      I'm Safe
                    </p>
                  </button>

                  <button
                    onClick={() => setStatus('needs_help')}
                    className={`p-4 rounded-xl border-2 transition ${
                      status === 'needs_help'
                        ? 'border-orange-600 bg-orange-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${
                      status === 'needs_help' ? 'text-orange-600' : 'text-slate-400'
                    }`} />
                    <p className={`font-semibold ${
                      status === 'needs_help' ? 'text-orange-900' : 'text-slate-600'
                    }`}>
                      Need Help
                    </p>
                  </button>
                </div>
              </div>

              {activeAlerts.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Related to Alert (Optional)
                  </label>
                  <select
                    value={selectedAlert || ''}
                    onChange={(e) => setSelectedAlert(e.target.value || null)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">General Status Update</option>
                    {activeAlerts.map((alert) => (
                      <option key={alert.id} value={alert.id}>
                        {alert.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Message (Optional)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={3}
                  placeholder="Add any additional information..."
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={loading}
                className="flex-1 px-4 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleMarkSafe}
                disabled={loading}
                className={`flex-1 px-4 py-3 text-white font-semibold rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 ${
                  status === 'safe'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5" />
                    Update Status
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
