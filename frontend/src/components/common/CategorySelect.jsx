import React, { useState, useEffect } from 'react';
import { categoryService } from '../../services/category';
import { ChevronDown, Tag, Loader2 } from 'lucide-react';

export const CategorySelect = ({ value, onChange, label, error, type = 'expense' }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await categoryService.getCategories();
        const allCats = response.data || [];
        const filtered = type ? allCats.filter(c => c.type === type || c.type === 'both') : allCats;
        setCategories(filtered);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [type]);

  const selectedCategory = categories.find(c => c.id === value);

  return (
    <div className="space-y-1.5 relative">
      {label && <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">{label}</label>}
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-10 bg-[#0a0a0a] border ${error ? 'border-red-500' : 'border-white/10'} rounded-lg px-3 flex items-center justify-between cursor-pointer hover:bg-white/[0.05] transition-all`}
      >
        <div className="flex items-center gap-2">
          {loading ? (
            <Loader2 className="w-3 h-3 text-white animate-spin" />
          ) : (
            <span className={`text-sm ${selectedCategory ? 'text-white' : 'text-zinc-700'}`}>
              {selectedCategory ? selectedCategory.name : 'Select Category'}
            </span>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-zinc-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-[#0a0a0a] border border-white/10 rounded-lg shadow-xl z-[100] py-2 max-h-48 overflow-y-auto no-scrollbar">
          {categories.length > 0 ? (
            categories.map(cat => (
              <div 
                key={cat.id}
                onClick={() => {
                  onChange(cat.id);
                  setIsOpen(false);
                }}
                className={`px-4 py-2 hover:bg-white/5 cursor-pointer flex items-center justify-between transition-colors ${value === cat.id ? 'bg-white/10' : ''}`}
              >
                <span className={`text-xs ${value === cat.id ? 'text-white font-bold' : 'text-zinc-500'}`}>{cat.name}</span>
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.color || '#fff' }}></div>
              </div>
            ))
          ) : (
            <div className="px-4 py-2 text-zinc-700 italic text-xs">No categories</div>
          )}
        </div>
      )}

      {error && <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest ml-1">{error}</p>}
    </div>
  );
};
