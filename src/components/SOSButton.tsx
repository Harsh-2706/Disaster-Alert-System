import { useState } from 'react';
import { AlertCircle, PhoneCall, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function SOSButton() {
  const { user, profile } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSOS() {
    setLoading(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
        });
      });

      const { latitude, longitude } = position.coords;

      await supabase.from('sos_alerts').insert({
        user_id: user?.id,
        location: profile?.location || 'Unknown location',
        latitude,
        longitude,
        status: 'pending',
        message: 'Emergency SOS alert triggered',
        contact_info: {
          name: profile?.full_name,
          phone: profile?.phone,
          email: profile?.email,
        },
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowConfirm(false);
      }, 3000);
    } catch (error) {
      console.error('Error sending SOS:', error);
      alert('Failed to send SOS alert. Please try calling emergency services directly.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="bg-white bg-opacity-20 p-2 rounded-full">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold">SOS Alert Sent!</p>
            <p className="text-sm">Emergency services have been notified</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-8 py-6 rounded-2xl shadow-2xl transition-all transform hover:scale-105 active:scale-95"
      >
        <div className="flex items-center gap-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-full animate-pulse">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="text-left">
            <p className="text-2xl font-bold">SOS</p>
            <p className="text-sm opacity-90">Emergency Alert</p>
          </div>
        </div>
      </button>

      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-3 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Confirm SOS Alert</h3>
              </div>
              <button
                onClick={() => setShowConfirm(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6 space-y-3">
              <p className="text-slate-700">
                This will send an emergency alert with your location to:
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2 text-slate-600">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  Emergency response teams
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  System administrators
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  Your emergency contacts
                </li>
              </ul>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
                <p className="text-sm font-medium text-amber-900">
                  For immediate life-threatening emergencies, call 911 directly.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={loading}
                className="flex-1 px-4 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSOS}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <PhoneCall className="w-5 h-5" />
                    Send SOS Alert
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
