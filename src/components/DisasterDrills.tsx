import { useState, useEffect } from 'react';
import { Target, Play, CheckCircle, Clock, TrendingUp, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type Drill = Database['public']['Tables']['disaster_drills']['Row'];
type DrillCompletion = Database['public']['Tables']['drill_completions']['Row'];

interface DrillStep {
  step: number;
  title: string;
  description: string;
}

export function DisasterDrills() {
  const { user } = useAuth();
  const [drills, setDrills] = useState<Drill[]>([]);
  const [completions, setCompletions] = useState<DrillCompletion[]>([]);
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isDrilling, setIsDrilling] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDrills();
    loadCompletions();
  }, [user]);

  async function loadDrills() {
    try {
      const { data, error } = await supabase
        .from('disaster_drills')
        .select('*')
        .order('disaster_type', { ascending: true });

      if (error) throw error;
      setDrills(data || []);
    } catch (error) {
      console.error('Error loading drills:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadCompletions() {
    try {
      const { data, error } = await supabase
        .from('drill_completions')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;
      setCompletions(data || []);
    } catch (error) {
      console.error('Error loading completions:', error);
    }
  }

  function startDrill(drill: Drill) {
    setSelectedDrill(drill);
    setCurrentStep(0);
    setIsDrilling(true);
  }

  async function completeDrill() {
    if (!selectedDrill) return;

    try {
      await supabase.from('drill_completions').insert({
        user_id: user?.id,
        drill_id: selectedDrill.id,
        score: 100,
        notes: 'Completed successfully',
      });

      await loadCompletions();
      setIsDrilling(false);
      setSelectedDrill(null);
      setCurrentStep(0);
    } catch (error) {
      console.error('Error completing drill:', error);
    }
  }

  function getDrillCompletions(drillId: string) {
    return completions.filter(c => c.drill_id === drillId).length;
  }

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-red-100 text-red-700',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-indigo-100 p-3 rounded-lg">
          <Target className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Disaster Drills & Preparedness</h2>
          <p className="text-sm text-slate-600">Practice emergency procedures to stay ready</p>
        </div>
      </div>

      <div className="mb-6 bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-indigo-600" />
          <div>
            <p className="font-bold text-indigo-900">Your Progress</p>
            <p className="text-sm text-indigo-700">
              {completions.length} drill{completions.length !== 1 ? 's' : ''} completed
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {drills.map((drill) => {
          const timesCompleted = getDrillCompletions(drill.id);
          const steps = drill.instructions as unknown as DrillStep[];

          return (
            <div
              key={drill.id}
              className="border-2 border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
                      {drill.disaster_type}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[drill.difficulty as keyof typeof difficultyColors]}`}>
                      {drill.difficulty}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1">{drill.title}</h3>
                  <p className="text-sm text-slate-600 mb-2">{drill.description}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{drill.duration_minutes} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>Completed {timesCompleted}x</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => startDrill(drill)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Start
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isDrilling && selectedDrill && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900">{selectedDrill.title}</h2>
                <button
                  onClick={() => {
                    setIsDrilling(false);
                    setSelectedDrill(null);
                    setCurrentStep(0);
                  }}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-slate-600" />
                <span className="text-slate-600">{selectedDrill.duration_minutes} minutes</span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / (selectedDrill.instructions as unknown as DrillStep[]).length) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="p-6">
              {(() => {
                const steps = selectedDrill.instructions as unknown as DrillStep[];
                const step = steps[currentStep];

                return (
                  <div>
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
                          {step.step}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                      </div>
                      <p className="text-slate-700 leading-relaxed ml-13">
                        {step.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-slate-200">
                      <p className="text-sm text-slate-600">
                        Step {currentStep + 1} of {steps.length}
                      </p>
                      <div className="flex gap-3">
                        {currentStep > 0 && (
                          <button
                            onClick={() => setCurrentStep(currentStep - 1)}
                            className="px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition"
                          >
                            Previous
                          </button>
                        )}
                        {currentStep < steps.length - 1 ? (
                          <button
                            onClick={() => setCurrentStep(currentStep + 1)}
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                          >
                            Next Step
                          </button>
                        ) : (
                          <button
                            onClick={completeDrill}
                            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition flex items-center gap-2"
                          >
                            <CheckCircle className="w-5 h-5" />
                            Complete Drill
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {drills.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          <Target className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>No drills available</p>
        </div>
      )}
    </div>
  );
}
