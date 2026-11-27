import React, { useState } from 'react';
import {
  Award,
  Plus,
  Calendar,
  MapPin,
  Edit2,
  Trash2,
  Loader2,
  X,
  UploadCloud,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { useAwards } from '../hooks/useAwards';
import { mediaApi } from '../api/media';
import { AwardEdition } from '../types';

export const AwardsManager: React.FC = () => {
  const [editingAward, setEditingAward] = useState<Partial<AwardEdition> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { awards, isLoading, isError, error, saveMutation, deleteMutation } = useAwards();

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const result = await mediaApi.upload(file, 'awards');
      setEditingAward((prev) => (prev ? { ...prev, cover_image: result.url } : null));
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload ceremony banner');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAward || !editingAward.theme) return;

    setSaveError(null);
    try {
      await saveMutation.mutateAsync(editingAward);
      setEditingAward(null);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save awards edition');
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm('Are you sure you want to delete this award edition?')) {
      try {
        await deleteMutation.mutateAsync(Number(id));
      } catch (err: any) {
        alert(err.message || 'Failed to delete award edition');
      }
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mazhathulli Literary Awards</h1>
          <p className="text-xs text-slate-500 mt-1">
            Annual literary honors, award ceremonies, winners, and citations.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadError(null);
            setSaveError(null);
            setEditingAward({
              year: new Date().getFullYear(),
              theme: '',
              ceremony_date: 'December 2026',
              venue: 'Tagore Theatre, Thiruvananthapuram',
              description: '',
              cover_image: '',
            });
          }}
          className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#00A859]/20 transition"
        >
          <Plus className="w-4 h-4" />
          Add Edition / Ceremony
        </button>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
          <span>Loading awards editions...</span>
        </div>
      ) : isError ? (
        <div className="py-16 text-center text-rose-500 text-xs">
          Failed to load awards: {(error as Error)?.message || 'Internal error'}
        </div>
      ) : awards.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
          No award editions listed yet. Click "Add Edition" to create one.
        </div>
      ) : (
        <div className="space-y-4">
          {awards.map((edition) => (
            <div
              key={edition.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col md:flex-row items-start gap-6 hover:shadow-md transition"
            >
              <div className="w-full md:w-48 h-32 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                {edition.cover_image ? (
                  <img src={edition.cover_image} alt={edition.theme} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[#00A859] text-white text-[10px] font-bold">
                    {edition.year} Edition
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {edition.ceremony_date}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm font-serif">{edition.theme}</h3>
                <p className="text-xs text-slate-500">{edition.description}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {edition.venue}
                </p>
              </div>
              <div className="flex md:flex-col gap-2 shrink-0">
                <button
                  onClick={() => {
                    setUploadError(null);
                    setSaveError(null);
                    setEditingAward(edition);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Edit Edition
                </button>
                <button
                  onClick={() => handleDelete(edition.id)}
                  disabled={deleteMutation.isPending}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Awards Modal */}
      {editingAward && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">
                {editingAward.id ? 'Edit Award Ceremony' : 'Add New Award Edition'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingAward(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {saveError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Edition Year</label>
                <input
                  type="number"
                  required
                  value={editingAward.year || 2026}
                  onChange={(e) => setEditingAward({ ...editingAward, year: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Ceremony Date</label>
                <input
                  type="text"
                  value={editingAward.ceremony_date || ''}
                  onChange={(e) => setEditingAward({ ...editingAward, ceremony_date: e.target.value })}
                  placeholder="e.g. 14 November 2026"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Ceremony Theme / Title</label>
                <input
                  type="text"
                  required
                  value={editingAward.theme || ''}
                  onChange={(e) => setEditingAward({ ...editingAward, theme: e.target.value })}
                  placeholder="e.g. മഴത്തുള്ളി സാഹിത്യ പുരസ്കാരം 2026"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Venue Location</label>
                <input
                  type="text"
                  value={editingAward.venue || ''}
                  onChange={(e) => setEditingAward({ ...editingAward, venue: e.target.value })}
                  placeholder="e.g. Tagore Theatre, Vazhuthacaud, Thiruvananthapuram"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Ceremony Cover Image */}
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Ceremony Banner (Saved in <code className="text-slate-500 font-mono text-[10px]">uploads/awards/</code>)
                </label>
                <div className="flex items-center gap-3 p-3 border border-dashed border-slate-300 rounded-xl bg-slate-50">
                  {editingAward.cover_image ? (
                    <img src={editingAward.cover_image} alt="Ceremony Banner" className="w-16 h-12 object-cover rounded border" />
                  ) : (
                    <div className="w-16 h-12 rounded bg-slate-200 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-[#00A859] text-slate-700 rounded-lg text-xs font-semibold cursor-pointer shadow-sm">
                    {uploading ? 'Uploading banner...' : 'Choose Banner'}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={handleCoverUpload} />
                  </label>
                  {uploadError && <span className="text-xs text-rose-500">{uploadError}</span>}
                </div>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Ceremony Description</label>
                <textarea
                  rows={3}
                  value={editingAward.description || ''}
                  onChange={(e) => setEditingAward({ ...editingAward, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setEditingAward(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending || uploading}
                className="px-5 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold shadow-md transition disabled:opacity-70 flex items-center gap-1.5"
              >
                {saveMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Edition</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
