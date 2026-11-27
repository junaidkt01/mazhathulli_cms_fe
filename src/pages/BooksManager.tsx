import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  Star,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  X,
  AlertCircle
} from 'lucide-react';
import { useBooks } from '../hooks/useBooks';
import { mediaApi } from '../api/media';
import { Book } from '../types';

export const BooksManager: React.FC = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editingBook, setEditingBook] = useState<Partial<Book> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    books,
    isLoading,
    isError,
    error,
    saveMutation,
    deleteMutation,
    toggleFeaturedMutation,
    toggleBestsellerMutation
  } = useBooks({
    category: categoryFilter,
    search: search
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      // Save directly to uploads/books folder
      const result = await mediaApi.upload(file, 'books');
      setEditingBook((prev) => (prev ? { ...prev, cover: result.url } : null));
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload cover image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook || !editingBook.title) return;

    setSaveError(null);
    try {
      await saveMutation.mutateAsync(editingBook);
      setEditingBook(null);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save book record');
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm('Are you sure you want to remove this book from the catalogue?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err: any) {
        alert(err.message || 'Failed to delete book');
      }
    }
  };

  const categories = ['All', 'Fiction', 'Poetry', 'Novel', "Children's", 'Essays', 'Stories', 'Memoirs'];

  return (
    <div className="p-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Books Catalogue</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage books, cover artworks, pricing, and bestseller spotlights.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadError(null);
            setSaveError(null);
            setEditingBook({
              title: '',
              author: '',
              category: 'Fiction',
              cover: '',
              price: 350,
              paperback_price: 350,
              language: 'Malayalam',
              is_featured: false,
              is_bestseller: false,
            });
          }}
          className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#00A859]/20 transition"
        >
          <Plus className="w-4 h-4" />
          Add New Book
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search title, author, ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A859]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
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
      </div>

      {/* Books Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
            <span>Loading books catalogue...</span>
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-rose-500 text-xs">
            Failed to load books: {(error as Error)?.message || 'Internal error'}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Cover & Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Spotlight</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {books.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No books found in the database. Click "Add New Book" to publish one.
                  </td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <div className="w-10 h-14 bg-slate-100 rounded overflow-hidden shrink-0 border border-slate-200">
                        {book.cover ? (
                          <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{book.title}</p>
                        <p className="text-slate-500 text-xs">{book.author}</p>
                        {book.isbn && <p className="text-[10px] text-slate-400">ISBN: {book.isbn}</p>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {book.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{book.language || 'Malayalam'}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">₹{book.price || book.paperback_price}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => toggleFeaturedMutation.mutate(book.id)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                            book.is_featured ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                          }`}
                          title="Toggle Featured"
                        >
                          Featured
                        </button>
                        <button
                          onClick={() => toggleBestsellerMutation.mutate(book.id)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                            book.is_bestseller ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                          }`}
                          title="Toggle Bestseller"
                        >
                          Bestseller
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => {
                          setUploadError(null);
                          setSaveError(null);
                          setEditingBook(book);
                        }}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="Edit book"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        disabled={deleteMutation.isPending}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition disabled:opacity-50"
                        title="Delete book"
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

      {/* Book Add/Edit Modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">
                {editingBook.id ? 'Edit Book Record' : 'Add New Book to Catalogue'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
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
                <label className="font-bold text-slate-700 block mb-1">Book Title (English or Malayalam)</label>
                <input
                  type="text"
                  required
                  value={editingBook.title || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Author Name</label>
                <input
                  type="text"
                  required
                  value={editingBook.author || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={editingBook.category || 'Fiction'}
                  onChange={(e) => setEditingBook({ ...editingBook, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                >
                  <option value="Fiction">Fiction</option>
                  <option value="Poetry">Poetry</option>
                  <option value="Novel">Novel</option>
                  <option value="Children's">Children's</option>
                  <option value="Essays">Essays</option>
                  <option value="Stories">Stories</option>
                  <option value="Memoirs">Memoirs</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Paperback Price (₹)</label>
                <input
                  type="number"
                  value={editingBook.price || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, price: Number(e.target.value), paperback_price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={editingBook.stock_quantity ?? 50}
                  onChange={(e) => setEditingBook({ ...editingBook, stock_quantity: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Cover Image File Upload Dropzone */}
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Book Cover Image (Saved in <code className="text-slate-500 font-mono text-[10px]">uploads/books/</code>)
                </label>
                <div className="flex items-center gap-4 p-3.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/80">
                  {editingBook.cover ? (
                    <div className="relative w-16 h-22 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shadow-sm shrink-0">
                      <img
                        src={editingBook.cover}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingBook({ ...editingBook, cover: '' })}
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition"
                        title="Remove cover"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-22 rounded-lg bg-slate-200/80 flex flex-col items-center justify-center text-slate-400 shrink-0 border border-slate-300">
                      <ImageIcon className="w-6 h-6" />
                      <span className="text-[9px] mt-1 font-semibold">No Image</span>
                    </div>
                  )}

                  <div className="flex-1 space-y-1.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-300 hover:border-[#00A859] rounded-xl text-xs font-semibold text-slate-700 hover:text-[#00A859] cursor-pointer shadow-sm transition">
                      {uploading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00A859]" />
                          <span>Uploading cover file...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-3.5 h-3.5 text-[#00A859]" />
                          <span>{editingBook.cover ? 'Replace Cover File' : 'Choose Cover File'}</span>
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
                      Upload PNG, JPG, or WEBP book covers. Files organize cleanly in backend storage.
                    </p>
                    {uploadError && (
                      <p className="text-[11px] text-rose-600 font-semibold">{uploadError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Summary Description</label>
                <textarea
                  rows={2}
                  value={editingBook.summary || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, summary: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2 flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBook.is_featured || false}
                    onChange={(e) => setEditingBook({ ...editingBook, is_featured: e.target.checked })}
                    className="accent-[#00A859] w-4 h-4"
                  />
                  <span>Show as Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBook.is_bestseller || false}
                    onChange={(e) => setEditingBook({ ...editingBook, is_bestseller: e.target.checked })}
                    className="accent-[#00A859] w-4 h-4"
                  />
                  <span>Mark as Bestseller</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setEditingBook(null)}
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
                <span>Save Book</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
