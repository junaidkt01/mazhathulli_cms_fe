import React from 'react';
import { Mail, Check, Phone, User, Calendar, Trash2, Loader2 } from 'lucide-react';
import { useEnquiries } from '../hooks/useEnquiries';
import { Enquiry } from '../types';

export const EnquiriesManager: React.FC = () => {
  const { enquiries, isLoading, isError, error, updateStatusMutation, deleteMutation } = useEnquiries();

  const handleMarkRead = async (id: number) => {
    await updateStatusMutation.mutateAsync({ id, status: 'read' });
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this enquiry?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err: any) {
        alert(err.message || 'Failed to delete enquiry');
      }
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Enquiries & Submissions</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manuscript submissions, customer questions, and course registration inquiries.
        </p>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
          <span>Loading enquiries...</span>
        </div>
      ) : isError ? (
        <div className="py-16 text-center text-rose-500 text-xs">
          Failed to load enquiries: {(error as Error)?.message || 'Internal error'}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
          No enquiries or submissions found in database.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className={`p-5 rounded-2xl border bg-white shadow-sm flex flex-col sm:flex-row items-start justify-between gap-4 transition hover:shadow-md ${
                enq.status === 'unread' ? 'border-[#00A859] ring-1 ring-[#00A859]/20' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                    {enq.type || 'General'}
                  </span>
                  {enq.status === 'unread' && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[#00A859]/10 text-[#00A859]">
                      New
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">{enq.created_at?.split('T')[0] || enq.created_at}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{enq.subject || 'Direct Inquiry'}</h3>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {enq.message}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1 font-semibold text-slate-800">
                    <User className="w-3.5 h-3.5 text-slate-400" /> {enq.name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {enq.phone}
                  </span>
                  {enq.email && <span>{enq.email}</span>}
                </div>
              </div>

              <div className="flex gap-2 shrink-0">
                {enq.phone && (
                  <a
                    href={`https://wa.me/${enq.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(enq.name)},%20thank%20you%20for%20contacting%20Mazhathulli...`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-[#00A859] hover:bg-[#008a47] text-white text-xs font-semibold rounded-xl transition"
                  >
                    Reply on WhatsApp
                  </a>
                )}
                {enq.status === 'unread' && (
                  <button
                    onClick={() => handleMarkRead(enq.id)}
                    disabled={updateStatusMutation.isPending}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition disabled:opacity-50"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  onClick={() => handleDelete(enq.id)}
                  disabled={deleteMutation.isPending}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition disabled:opacity-50"
                  title="Delete Enquiry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
