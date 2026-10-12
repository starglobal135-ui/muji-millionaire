import React, { useState } from 'react';

interface ManageListsModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  platforms: string[];
  onAddCategory: (name: string) => Promise<void>;
  onDeleteCategory: (name: string) => Promise<void>;
  onAddPlatform: (name: string) => Promise<void>;
  onDeletePlatform: (name: string) => Promise<void>;
}

export const ManageListsModal: React.FC<ManageListsModalProps> = ({
  isOpen,
  onClose,
  categories,
  platforms,
  onAddCategory,
  onDeleteCategory,
  onAddPlatform,
  onDeletePlatform,
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [newPlatform, setNewPlatform] = useState('');
  const [loadingCat, setLoadingCat] = useState(false);
  const [loadingPlat, setLoadingPlat] = useState(false);
  const [deletingItem, setDeletingItem] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    setLoadingCat(true);
    await onAddCategory(name);
    setNewCategory('');
    setLoadingCat(false);
  };

  const handleAddPlatform = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPlatform.trim();
    if (!name) return;
    setLoadingPlat(true);
    await onAddPlatform(name);
    setNewPlatform('');
    setLoadingPlat(false);
  };

  const handleDelete = async (type: 'category' | 'platform', name: string) => {
    const key = `${type}:${name}`;
    setDeletingItem(key);
    if (type === 'category') await onDeleteCategory(name);
    else await onDeletePlatform(name);
    setDeletingItem(null);
  };

  return (
    <div
      className="fixed inset-0 bg-[#090e0b]/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white border border-[#c4c7c3] rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#c4c7c3]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#090e0b]">tune</span>
            <h3 className="text-lg font-semibold text-[#090e0b] font-headline">
              Manage Lists
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#444845] hover:text-[#090e0b] rounded-lg transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div className="mt-4 space-y-6">
          {/* ── Asset Categories ── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-base text-[#3a674f]">category</span>
              <h4 className="text-xs font-semibold text-[#090e0b] uppercase tracking-wider">
                Asset Categories
              </h4>
              <span className="ml-auto text-[11px] text-[#747874]">{categories.length} items</span>
            </div>

            <ul className="space-y-1.5 mb-3 max-h-44 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <li
                  key={cat}
                  className="flex items-center justify-between bg-[#f5f6f5] border border-[#e8eae8] rounded-lg px-3 py-2"
                >
                  <span className="text-xs text-[#090e0b]">{cat}</span>
                  <button
                    onClick={() => handleDelete('category', cat)}
                    disabled={deletingItem === `category:${cat}`}
                    className="p-0.5 text-[#747874] hover:text-red-600 transition-colors disabled:opacity-40 cursor-pointer"
                    title="Remove category"
                  >
                    <span className="material-symbols-outlined text-base">
                      {deletingItem === `category:${cat}` ? 'hourglass_empty' : 'delete'}
                    </span>
                  </button>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="text-xs text-[#747874] text-center py-3">No categories yet</li>
              )}
            </ul>

            <form onSubmit={handleAddCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Islamic REITs"
                className="flex-1 bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
              <button
                type="submit"
                disabled={!newCategory.trim() || loadingCat}
                className="px-3 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-colors disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                {loadingCat ? 'Adding…' : 'Add'}
              </button>
            </form>
          </section>

          <div className="border-t border-[#c4c7c3]" />

          {/* ── Custody Platforms ── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-base text-[#3a674f]">account_balance</span>
              <h4 className="text-xs font-semibold text-[#090e0b] uppercase tracking-wider">
                Custody Platforms
              </h4>
              <span className="ml-auto text-[11px] text-[#747874]">{platforms.length} items</span>
            </div>

            <ul className="space-y-1.5 mb-3 max-h-44 overflow-y-auto pr-1">
              {platforms.map((plat) => (
                <li
                  key={plat}
                  className="flex items-center justify-between bg-[#f5f6f5] border border-[#e8eae8] rounded-lg px-3 py-2"
                >
                  <span className="text-xs text-[#090e0b]">{plat}</span>
                  <button
                    onClick={() => handleDelete('platform', plat)}
                    disabled={deletingItem === `platform:${plat}`}
                    className="p-0.5 text-[#747874] hover:text-red-600 transition-colors disabled:opacity-40 cursor-pointer"
                    title="Remove platform"
                  >
                    <span className="material-symbols-outlined text-base">
                      {deletingItem === `platform:${plat}` ? 'hourglass_empty' : 'delete'}
                    </span>
                  </button>
                </li>
              ))}
              {platforms.length === 0 && (
                <li className="text-xs text-[#747874] text-center py-3">No platforms yet</li>
              )}
            </ul>

            <form onSubmit={handleAddPlatform} className="flex gap-2">
              <input
                type="text"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                placeholder="e.g. Binance"
                className="flex-1 bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
              <button
                type="submit"
                disabled={!newPlatform.trim() || loadingPlat}
                className="px-3 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-colors disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                {loadingPlat ? 'Adding…' : 'Add'}
              </button>
            </form>
          </section>
        </div>

        {/* Footer */}
        <div className="pt-4 mt-2 border-t border-[#c4c7c3] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
