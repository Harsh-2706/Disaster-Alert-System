import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AlertCard } from './AlertCard';
import { CreateAlertModal } from './CreateAlertModal';
import { ProfileSettings } from './ProfileSettings';
import { SOSButton } from './SOSButton';
import { MarkSafeButton } from './MarkSafeButton';
import { SurvivalGuides } from './SurvivalGuides';
import { EmergencyChecklist } from './EmergencyChecklist';
import { NearbyFacilities } from './NearbyFacilities';
import { DisasterDrills } from './DisasterDrills';
import { AlertTriangle, Plus, LogOut, Settings, Filter, LifeBuoy } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Alert = Database['public']['Tables']['disaster_alerts']['Row'];

type View = 'alerts' | 'guides' | 'checklist' | 'facilities' | 'drills';

export function Dashboard() {
  const { signOut, profile } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('active');
  const [currentView, setCurrentView] = useState<View>('alerts');

  useEffect(() => {
    loadAlerts();

    const channel = supabase
      .channel('disaster_alerts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'disaster_alerts',
        },
        () => {
          loadAlerts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function loadAlerts() {
    try {
      let query = supabase
        .from('disaster_alerts')
        .select('*')
        .order('issued_at', { ascending: false });

      const { data, error } = await query;

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredAlerts = alerts.filter((alert) => {
    const isExpired = alert.expires_at && new Date(alert.expires_at) < new Date();

    if (filter === 'active') return !isExpired && alert.status === 'active';
    if (filter === 'expired') return isExpired || alert.status !== 'active';
    return true;
  });

  if (showSettings) {
    return <ProfileSettings onBack={() => setShowSettings(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Disaster Alert System</h1>
                <p className="text-sm text-slate-600">
                  Welcome, {profile?.full_name || profile?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {profile?.is_admin && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                >
                  <Plus className="w-5 h-5" />
                  Create Alert
                </button>
              )}

              <button
                onClick={() => setShowSettings(true)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                title="Settings"
              >
                <Settings className="w-6 h-6 text-slate-700" />
              </button>

              <button
                onClick={signOut}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                title="Sign out"
              >
                <LogOut className="w-6 h-6 text-slate-700" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-wrap gap-4">
          <SOSButton />
          <MarkSafeButton />
        </div>

        <div className="mb-6 bg-white rounded-2xl shadow-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            <LifeBuoy className="w-6 h-6 text-slate-700" />
            <h3 className="font-bold text-slate-900">Safety Resources</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentView('alerts')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'alerts'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Active Alerts
            </button>
            <button
              onClick={() => setCurrentView('guides')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'guides'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Survival Tips
            </button>
            <button
              onClick={() => setCurrentView('checklist')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'checklist'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Emergency Kit
            </button>
            <button
              onClick={() => setCurrentView('facilities')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'facilities'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Nearby Facilities
            </button>
            <button
              onClick={() => setCurrentView('drills')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'drills'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Disaster Drills
            </button>
          </div>
        </div>

        {currentView === 'alerts' && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-white" />
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilter('active')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      filter === 'active'
                        ? 'bg-white text-slate-900'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    }`}
                  >
                    Active Alerts
                  </button>
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      filter === 'all'
                        ? 'bg-white text-slate-900'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    }`}
                  >
                    All Alerts
                  </button>
                  <button
                    onClick={() => setFilter('expired')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      filter === 'expired'
                        ? 'bg-white text-slate-900'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    }`}
                  >
                    Expired
                  </button>
                </div>
              </div>

              <div className="text-white font-medium">
                {filteredAlerts.length} {filteredAlerts.length === 1 ? 'alert' : 'alerts'}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12 text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p>Loading alerts...</p>
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl">
                <AlertTriangle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No alerts found</h3>
                <p className="text-slate-600">
                  {filter === 'active'
                    ? 'There are no active disaster alerts at this time.'
                    : 'No alerts match your current filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAlerts.map((alert) => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
              </div>
            )}
          </>
        )}

        {currentView === 'guides' && <SurvivalGuides />}
        {currentView === 'checklist' && <EmergencyChecklist />}
        {currentView === 'facilities' && <NearbyFacilities />}
        {currentView === 'drills' && <DisasterDrills />}
      </main>

      {showCreateModal && (
        <CreateAlertModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={loadAlerts}
        />
      )}
    </div>
  );
}
