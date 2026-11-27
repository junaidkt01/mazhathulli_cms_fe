import React, { useState } from 'react';
import {
  Newspaper,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Search,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  X,
  AlertCircle
} from 'lucide-react';
import { useMagazine } from '../hooks/useMagazine';
import { mediaApi } from '../api/media';
import { Article } from '../types';

export const MagazineManager: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    articles,
    isLoading,
    isError,
    error,
    saveMutation,
    deleteMutation
  } = useMagazine(categoryFilter);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      // Upload directly into uploads/magazine/ folder
      const result = await mediaApi.upload(file, 'magazine');
      setEditingArticle((prev) => (prev ? { ...prev, cover_image: result.url } : null));
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload cover image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title) return;

    setSaveError(null);
    try {
      await saveMutation.mutateAsync(editingArticle);
      setEditingArticle(null);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to publish article');
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm('Are you sure you want to delete this magazine article?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err: any) {
        alert(err.message || 'Failed to delete article');
      }
    }
  };

  const categories = ['All', 'Essays', 'Poetry', 'Stories', 'Cinema', 'Interviews', 'Culture'];

  return (
    <div className="p-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Web Magazine & Literary Journal</h1>
          <p className="text-xs text-slate-500 mt-1">
            Publish Malayalam poems, short fiction, cinema essays, and author memoirs.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadError(null);
            setSaveError(null);
            setEditingArticle({
              title: '',
              category: 'Essays',
              cover_image: '',
              excerpt: '',
              content: '',
              author_name: 'Editorial Desk',
              author_bio: 'Staff Writer, Mazhathulli',
              read_time: '5 min read',
              status: 'published',
            });
          }}
          className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#00A859]/20 transition"
        >
          <Plus className="w-4 h-4" />
          Write New Article
        </button>
      </div>

      {/* Filter and Categories */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              categoryFilter === cat ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
            <span>Loading articles...</span>
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-rose-500 text-xs">
            Failed to load articles: {(error as Error)?.message || 'Internal error'}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Author</th>
                <th className="py-3 px-4">Read Time</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {articles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No articles found in this category. Click "Write New Article" to publish.
                  </td>
                </tr>
              ) : (
                articles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        {art.cover_image ? (
                          <img src={art.cover_image} alt={art.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{art.title}</p>
                        <p className="text-slate-400 text-[11px] truncate max-w-sm">{art.excerpt}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {art.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{art.author_name}</td>
                    <td className="py-3.5 px-4 text-slate-500">{art.read_time || '5 min'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        art.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {art.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => {
                          setUploadError(null);
                          setSaveError(null);
                          setEditingArticle(art);
                        }}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="Edit Article"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(art.id)}
                        disabled={deleteMutation.isPending}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition disabled:opacity-50"
                        title="Delete Article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Article Add/Edit Modal */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">
                {editingArticle.id ? 'Edit Article' : 'Publish New Magazine Article'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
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
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  placeholder="e.g. മലയാള സാഹിത്യത്തിലെ ആധുനിക പ്രവണതകൾ"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={editingArticle.category || 'Essays'}
                  onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                >
                  <option value="Essays">Essays</option>
                  <option value="Poetry">Poetry</option>
                  <option value="Stories">Stories</option>
                  <option value="Cinema">Cinema</option>
                  <option value="Interviews">Interviews</option>
                  <option value="Culture">Culture</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Estimated Read Time</label>
                <input
                  type="text"
                  placeholder="e.g. 6 min read"
                  value={editingArticle.read_time || '5 min read'}
                  onChange={(e) => setEditingArticle({ ...editingArticle, read_time: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Author Name</label>
                <input
                  type="text"
                  required
                  value={editingArticle.author_name || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, author_name: e.target.value })}
                  placeholder="Author or essayist name"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Author Bio</label>
                <input
                  type="text"
                  value={editingArticle.author_bio || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, author_bio: e.target.value })}
                  placeholder="Short one-line bio"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Cover Image Upload Dropzone */}
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Article Header Image (Saved in <code className="text-slate-500 font-mono text-[10px]">uploads/magazine/</code>)
                </label>
                <div className="flex items-center gap-4 p-3.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/80">
                  {editingArticle.cover_image ? (
                    <div className="relative w-20 h-14 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shadow-sm shrink-0">
                      <img
                        src={editingArticle.cover_image}
                        alt="Article Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingArticle({ ...editingArticle, cover_image: '' })}
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-14 rounded-lg bg-slate-200/80 flex flex-col items-center justify-center text-slate-400 shrink-0 border border-slate-300">
                      <ImageIcon className="w-5 h-5" />
                      <span className="text-[9px] mt-1 font-semibold">No Image</span>
                    </div>
                  )}

                  <div className="flex-1 space-y-1.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-300 hover:border-[#00A859] rounded-xl text-xs font-semibold text-slate-700 hover:text-[#00A859] cursor-pointer shadow-sm transition">
                      {uploading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00A859]" />
                          <span>Uploading image...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-3.5 h-3.5 text-[#00A859]" />
                          <span>{editingArticle.cover_image ? 'Replace Image' : 'Choose Cover Image'}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden"
                        disabled={uploading}
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Upload wide aspect ratio artworks or photographs for header editorial banner.
                    </p>
                    {uploadError && (
                      <p className="text-[11px] text-rose-600 font-semibold">{uploadError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Excerpt / Brief Summary</label>
                <textarea
                  rows={2}
                  value={editingArticle.excerpt || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                  placeholder="One or two sentences summarizing the piece..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Article Body (Markdown or Plain Text)</label>
                <textarea
                  rows={6}
                  value={editingArticle.content || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                  placeholder="Full text of the essay or poem..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none font-serif text-sm leading-relaxed"
                />
              </div>

              <div className="col-span-2 flex items-center gap-4 pt-1">
                <label className="font-bold text-slate-700">Publication Status:</label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="article_status"
                    checked={editingArticle.status === 'published'}
                    onChange={() => setEditingArticle({ ...editingArticle, status: 'published' })}
                    className="accent-[#00A859]"
                  />
                  <span>Published</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="article_status"
                    checked={editingArticle.status === 'draft'}
                    onChange={() => setEditingArticle({ ...editingArticle, status: 'draft' })}
                    className="accent-[#00A859]"
                  />
                  <span>Draft</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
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
                <span>Publish Article</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
