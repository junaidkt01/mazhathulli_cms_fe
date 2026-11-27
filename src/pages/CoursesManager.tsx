import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Clock,
  Users,
  BookOpen,
  Edit2,
  Trash2,
  Loader2,
  X,
  UploadCloud,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { useCourses } from '../hooks/useCourses';
import { mediaApi } from '../api/media';
import { Course } from '../types';

export const CoursesManager: React.FC = () => {
  const [editingCourse, setEditingCourse] = useState<Partial<Course> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { courses, isLoading, isError, error, saveMutation, deleteMutation } = useCourses();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const result = await mediaApi.upload(file, 'courses');
      setEditingCourse((prev) => (prev ? { ...prev, instructor_avatar: result.url } : null));
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload instructor avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse || !editingCourse.title) return;

    setSaveError(null);
    try {
      await saveMutation.mutateAsync(editingCourse);
      setEditingCourse(null);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save course');
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm('Are you sure you want to delete this course from the academy?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err: any) {
        alert(err.message || 'Failed to delete course');
      }
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Academy & Courses</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage creative writing workshops, syllabi, instructors, and batches.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadError(null);
            setSaveError(null);
            setEditingCourse({
              title: '',
              category: 'Creative Writing',
              level: 'All Levels',
              duration: '4 Weeks',
              mode: 'Live Online',
              price: 2499,
              instructor_name: 'Distinguished Author',
              instructor_bio: 'Sahitya Akademi Award-winning writer & mentor',
              description: '',
              status: 'open',
            });
          }}
          className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#00A859]/20 transition"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </button>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
          <span>Loading academy courses...</span>
        </div>
      ) : isError ? (
        <div className="py-16 text-center text-rose-500 text-xs">
          Failed to load courses: {(error as Error)?.message || 'Internal error'}
        </div>
      ) : courses.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
          No courses found in database. Click "Add Course" to launch a workshop.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                    {course.category} • {course.mode}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-2 font-serif">{course.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{course.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{course.instructor_name}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-base font-bold text-slate-900">₹{course.price}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setUploadError(null);
                      setSaveError(null);
                      setEditingCourse(course);
                    }}
                    className="px-3 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    disabled={deleteMutation.isPending}
                    className="px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">
                {editingCourse.id ? 'Edit Academy Course' : 'Create New Course'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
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
                <label className="font-bold text-slate-700 block mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={editingCourse.title || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  placeholder="e.g. Masterclass in Malayalam Short Fiction"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <input
                  type="text"
                  value={editingCourse.category || 'Creative Writing'}
                  onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mode of Instruction</label>
                <select
                  value={editingCourse.mode || 'Live Online'}
                  onChange={(e) => setEditingCourse({ ...editingCourse, mode: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                >
                  <option value="Live Online">Live Online</option>
                  <option value="Offline Workshop">Offline Workshop</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Self-Paced">Self-Paced</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fee / Price (₹)</label>
                <input
                  type="number"
                  required
                  value={editingCourse.price || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Duration</label>
                <input
                  type="text"
                  value={editingCourse.duration || '4 Weeks'}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                  placeholder="e.g. 4 Weeks / 8 Sessions"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructor Name</label>
                <input
                  type="text"
                  required
                  value={editingCourse.instructor_name || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor_name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructor Designation / Role</label>
                <input
                  type="text"
                  value={editingCourse.instructor_role || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor_role: e.target.value })}
                  placeholder="e.g. Lead Faculty / Author"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Instructor Bio</label>
                <input
                  type="text"
                  value={editingCourse.instructor_bio || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor_bio: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>

              {/* Instructor Avatar Upload */}
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Instructor Photo / Poster (Saved in <code className="text-slate-500 font-mono text-[10px]">uploads/courses/</code>)
                </label>
                <div className="flex items-center gap-3 p-3 border border-dashed border-slate-300 rounded-xl bg-slate-50">
                  {editingCourse.instructor_avatar ? (
                    <img src={editingCourse.instructor_avatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover border" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-[#00A859] text-slate-700 rounded-lg text-xs font-semibold cursor-pointer shadow-sm">
                    {uploading ? 'Uploading...' : 'Choose Image'}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={handleAvatarUpload} />
                  </label>
                  {uploadError && <span className="text-xs text-rose-500">{uploadError}</span>}
                </div>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Course Description & Overview</label>
                <textarea
                  rows={3}
                  value={editingCourse.description || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#00A859] outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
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
                <span>Save Course</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
