import { useState, useEffect } from 'react';
import { BookOpen, ChevronRight, AlertCircle, Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Guide = Database['public']['Tables']['survival_guides']['Row'];

export function SurvivalGuides() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGuides();
  }, []);

  async function loadGuides() {
    try {
      const { data, error } = await supabase
        .from('survival_guides')
        .select('*')
        .order('priority', { ascending: true });

      if (error) throw error;
      setGuides(data || []);
    } catch (error) {
      console.error('Error loading guides:', error);
    } finally {
      setLoading(false);
    }
  }

  const disasterTypes = Array.from(new Set(guides.map(g => g.disaster_type)));

  const filteredGuides = guides.filter(guide => {
    const typeMatch = selectedType === 'all' || guide.disaster_type === selectedType;
    const categoryMatch = selectedCategory === 'all' || guide.category === selectedCategory;
    return typeMatch && categoryMatch;
  });

  const categoryIcons = {
    before: '📋',
    during: '⚠️',
    after: '✅',
    first_aid: '🏥',
  };

  const categoryLabels = {
    before: 'Before',
    during: 'During',
    after: 'After',
    first_aid: 'First Aid',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-100 p-3 rounded-lg">
          <BookOpen className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Survival Tips & First Aid</h2>
          <p className="text-sm text-slate-600">Essential guides for disaster preparedness</p>
        </div>
      </div>

      <div className="mb-6 space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Disaster Type
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedType === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Types
            </button>
            {disasterTypes.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  selectedType === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {Object.entries(categoryLabels).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  selectedCategory === key
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {categoryIcons[key as keyof typeof categoryIcons]} {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {filteredGuides.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>No guides found for the selected filters</p>
          </div>
        ) : (
          filteredGuides.map((guide) => (
            <button
              key={guide.id}
              onClick={() => setSelectedGuide(guide)}
              className="w-full text-left p-4 border-2 border-slate-200 hover:border-blue-300 rounded-xl transition group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{categoryIcons[guide.category as keyof typeof categoryIcons]}</span>
                    <span className="text-xs font-semibold text-blue-600 uppercase">
                      {categoryLabels[guide.category as keyof typeof categoryLabels]}
                    </span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-slate-500">{guide.disaster_type}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1">{guide.title}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{guide.content}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition flex-shrink-0" />
              </div>
            </button>
          ))
        )}
      </div>

      {selectedGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-6">
              <div className="flex items-start gap-3 mb-2">
                <span className="text-3xl">{categoryIcons[selectedGuide.category as keyof typeof categoryIcons]}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase">
                      {categoryLabels[selectedGuide.category as keyof typeof categoryLabels]}
                    </span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
                      {selectedGuide.disaster_type}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedGuide.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedGuide(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                >
                  <ChevronRight className="w-6 h-6 rotate-180" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedGuide.content}
                </p>
              </div>

              {selectedGuide.category === 'first_aid' && (
                <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Activity className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-red-900 mb-1">Emergency Medical Attention</p>
                      <p className="text-sm text-red-800">
                        For serious injuries or life-threatening situations, call 911 immediately.
                        These guides are for reference and do not replace professional medical care.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
