import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  Search,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  X,
  AlertCircle,
  Tag,
  PackageCheck
} from 'lucide-react';
import { useDroplet } from '../hooks/useDroplet';
import { mediaApi } from '../api/media';
import { DropletProduct } from '../types';

export const DropletManager: React.FC = () => {
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [editingProduct, setEditingProduct] = useState<Partial<DropletProduct> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    products,
    isLoading,
    isError,
    error,
    saveMutation,
    deleteMutation
  } = useDroplet({
    category,
    search
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      // Save directly to uploads/droplet folder
      const result = await mediaApi.upload(file, 'droplet');
      setEditingProduct((prev) => (prev ? { ...prev, image: result.url } : null));
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload product image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title) return;

    setSaveError(null);
    try {
      await saveMutation.mutateAsync(editingProduct);
      setEditingProduct(null);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm('Are you sure you want to delete this Droplet store item?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err: any) {
        alert(err.message || 'Failed to delete product');
      }
    }
  };

  const handleAddSpec = () => {
    if (!editingProduct) return;
    const currentSpecs = editingProduct.specs || [];
    setEditingProduct({
      ...editingProduct,
      specs: [...currentSpecs, { label: '', value: '' }],
    });
  };

  const handleUpdateSpec = (index: number, field: 'label' | 'value', text: string) => {
    if (!editingProduct || !editingProduct.specs) return;
    const updated = [...editingProduct.specs];
    updated[index] = { ...updated[index], [field]: text };
    setEditingProduct({ ...editingProduct, specs: updated });
  };

  const handleRemoveSpec = (index: number) => {
    if (!editingProduct || !editingProduct.specs) return;
    const updated = editingProduct.specs.filter((_, i) => i !== index);
    setEditingProduct({ ...editingProduct, specs: updated });
  };

  const categories = ['All', 'Books', 'Frames', 'Gifts'];

  return (
    <div className="p-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Droplet.co Store</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 uppercase">
              Curated Crafts
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage merchandise, art frames, typography gifts, and indie stationery.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadError(null);
            setSaveError(null);
            setEditingProduct({
              title: '',
              category: 'Frames',
              price: 499,
              stock: 10,
              image: '',
              badge: 'Exclusive',
              description: '',
              short_info: '',
              specs: [
                { label: 'Material', value: 'Matte Wood Frame' },
                { label: 'Dimensions', value: 'A4 / 21x29 cm' },
              ],
            });
          }}
          className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#00A859]/20 transition"
        >
          <Plus className="w-4 h-4" />
          Add Droplet Item
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Droplet items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A859]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                category === cat ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
            <span>Loading Droplet items...</span>
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-rose-500 text-xs">
            Failed to load items: {(error as Error)?.message || 'Internal error'}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Item & Info</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Tag / Badge</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No products found. Click "Add Droplet Item" to add merchandise.
                  </td>
                </tr>
              ) : (
                products.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                        <p className="text-slate-400 text-xs">{item.short_info || 'Handcrafted collectible'}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">₹{item.price}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{item.stock} left</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {item.badge ? (
                        <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold uppercase">
                          {item.badge}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => {
                          setUploadError(null);
                          setSaveError(null);
                          setEditingProduct({
                            ...item,
                            specs: item.specs || [],
                          });
                        }}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="Edit Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deleteMutation.isPending}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition disabled:opacity-50"
                        title="Delete Item"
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

      {/* Droplet Add/Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">
                {editingProduct.id ? 'Edit Droplet Product' : 'Add New Droplet Item'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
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
                <label className="font-bold text-slate-700 block mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={editingProduct.title || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  placeholder="e.g. Handmade Wood Art Frame - Edition IV"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={editingProduct.category || 'Frames'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                >
                  <option value="Frames">Frames</option>
                  <option value="Books">Books</option>
                  <option value="Gifts">Gifts</option>
                  <option value="Stationery">Stationery</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Badge / Tag (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Best Seller, Handcrafted"
                  value={editingProduct.badge || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Price (₹)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.price || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Available Stock</label>
                <input
                  type="number"
                  value={editingProduct.stock ?? 10}
                  onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Product Image File Dropzone */}
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Product Image (Saved in <code className="text-slate-500 font-mono text-[10px]">uploads/droplet/</code>)
                </label>
                <div className="flex items-center gap-4 p-3.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/80">
                  {editingProduct.image ? (
                    <div className="relative w-16 h-16 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shadow-sm shrink-0">
                      <img
                        src={editingProduct.image}
                        alt="Product Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, image: '' })}
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-slate-200/80 flex flex-col items-center justify-center text-slate-400 shrink-0 border border-slate-300">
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
                          <span>{editingProduct.image ? 'Replace Image' : 'Choose Product Image'}</span>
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
                      High resolution PNG or JPG product shots. Auto-organized into Droplet uploads.
                    </p>
                    {uploadError && (
                      <p className="text-[11px] text-rose-600 font-semibold">{uploadError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Short Subtitle / Info</label>
                <input
                  type="text"
                  value={editingProduct.short_info || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, short_info: e.target.value })}
                  placeholder="e.g. Handcrafted pine wood with archival matte print"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Detailed Description</label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Artisan process, materials, care instructions..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Dynamic Product Specifications */}
              <div className="col-span-2 space-y-2 border-t pt-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-purple-600" />
                    <span>Product Specifications</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSpec}
                    className="text-xs font-semibold text-[#00A859] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Spec
                  </button>
                </div>

                {(editingProduct.specs || []).map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Spec label (e.g. Material)"
                      value={spec.label}
                      onChange={(e) => handleUpdateSpec(idx, 'label', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border rounded-lg text-xs outline-none focus:border-[#00A859]"
                    />
                    <input
                      type="text"
                      placeholder="Spec value (e.g. Teak wood)"
                      value={spec.value}
                      onChange={(e) => handleUpdateSpec(idx, 'value', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border rounded-lg text-xs outline-none focus:border-[#00A859]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpec(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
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
                <span>Save Product</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
