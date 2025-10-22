import { useState, useEffect } from 'react';
import { CheckSquare, Square, Plus, Trash2, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type ChecklistItem = Database['public']['Tables']['emergency_checklist_items']['Row'];

export function EmergencyChecklist() {
  const { user } = useAuth();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadChecklist();
  }, [user]);

  async function loadChecklist() {
    try {
      const { data, error } = await supabase
        .from('emergency_checklist_items')
        .select('*')
        .eq('user_id', user?.id)
        .order('category', { ascending: true })
        .order('item_name', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error loading checklist:', error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleItem(item: ChecklistItem) {
    try {
      const { error } = await supabase
        .from('emergency_checklist_items')
        .update({
          checked: !item.checked,
          updated_at: new Date().toISOString()
        })
        .eq('id', item.id);

      if (error) throw error;
      await loadChecklist();
    } catch (error) {
      console.error('Error updating item:', error);
    }
  }

  async function addItem() {
    if (!newItem.trim()) return;

    try {
      const { error } = await supabase
        .from('emergency_checklist_items')
        .insert({
          user_id: user?.id,
          item_name: newItem,
          category: newCategory,
          checked: false,
        });

      if (error) throw error;
      setNewItem('');
      setShowAddForm(false);
      await loadChecklist();
    } catch (error) {
      console.error('Error adding item:', error);
    }
  }

  async function deleteItem(id: string) {
    try {
      const { error } = await supabase
        .from('emergency_checklist_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadChecklist();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  }

  const categories = Array.from(new Set(items.map(item => item.category)));
  const completedCount = items.filter(item => item.checked).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-3 rounded-lg">
            <Package className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Emergency Kit Checklist</h2>
            <p className="text-sm text-slate-600">
              {completedCount} of {items.length} items ready ({progressPercent}%)
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="mb-6">
        <div className="w-full bg-slate-200 rounded-full h-3">
          <div
            className="bg-emerald-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-slate-900 mb-3">Add New Item</h3>
          <div className="space-y-3">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Item name"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="General">General</option>
              <option value="Custom">Custom</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={addItem}
                className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {categories.map((category) => {
          const categoryItems = items.filter(item => item.category === category);
          const categoryCompleted = categoryItems.filter(item => item.checked).length;

          return (
            <div key={category} className="border-2 border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900">{category}</h3>
                <span className="text-sm text-slate-600">
                  {categoryCompleted}/{categoryItems.length}
                </span>
              </div>

              <div className="space-y-2">
                {categoryItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition group"
                  >
                    <button
                      onClick={() => toggleItem(item)}
                      className="flex-shrink-0"
                    >
                      {item.checked ? (
                        <CheckSquare className="w-6 h-6 text-emerald-600" />
                      ) : (
                        <Square className="w-6 h-6 text-slate-400" />
                      )}
                    </button>
                    <span
                      className={`flex-1 ${
                        item.checked
                          ? 'text-slate-500 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {item.item_name}
                    </span>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {items.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>No items in your checklist yet</p>
          <p className="text-sm">Click the + button to add items</p>
        </div>
      )}
    </div>
  );
}
