import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Admissions',
  excerpt: '',
  content: '',
  cover_image_url: '',
  is_published: true,
};

export const AdminBlogs: React.FC = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPosts(data || []);
    } catch (err: any) {
      setError(err.message || 'Could not load blog posts.');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const url = await uploadFileToSupabase(file, 'website-assets');
      setForm((prev) => ({ ...prev, cover_image_url: url }));
    } catch (err: any) {
      setError(err.message || 'Cover image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (row: any) => {
    setEditingId(row.id);
    setForm({
      title: row.title || '',
      slug: row.slug || '',
      category: row.category || 'Admissions',
      excerpt: row.excerpt || '',
      content: row.content || '',
      cover_image_url: row.cover_image_url || '',
      is_published: row.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required.');
      return;
    }

    const generatedSlug = (
      form.slug.trim() ||
      form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    );

    if (!generatedSlug) {
      setError('A valid slug is required.');
      return;
    }

    try {
      setError(null);
      const payload: Record<string, any> = {
        title: form.title.trim(),
        slug: generatedSlug,
        category: form.category.trim() || null,
        excerpt: form.excerpt.trim() || null,
        content: form.content.trim(),
        cover_image_url: form.cover_image_url.trim() || null,
        is_published: form.is_published,
        published_at: form.is_published ? new Date().toISOString() : null,
      };

      if (editingId) {
        const { error: err } = await supabase.from('blog_posts').update(payload).eq('id', editingId);
        if (err) throw err;
        setSuccessMsg('Blog post updated!');
      } else {
        const { error: err } = await supabase.from('blog_posts').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Blog post created!');
      }
      setIsModalOpen(false);
      fetchPosts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save blog post.');
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      const next = !current;
      const { error: err } = await supabase
        .from('blog_posts')
        .update({ is_published: next, published_at: next ? new Date().toISOString() : null })
        .eq('id', id);
      if (err) throw err;
      setPosts(posts.map((p) => (p.id === id ? { ...p, is_published: next } : p)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: err } = await supabase.from('blog_posts').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Blog post deleted.');
      fetchPosts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Editorial</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight mt-1">Blog Posts</h1>
        </div>
        <button type="button" onClick={handleOpenAdd} className="button min-h-[44px] text-xs w-full sm:w-auto">
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Article</span>
        </button>
      </div>

      {successMsg && (
        <div role="status" className="p-4 bg-[#F5F5F5] border border-black text-black text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white border border-[#E5E7EB]">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin" aria-hidden="true" />
            <span className="text-xs text-[#4B5563]">Loading articles...</span>
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {posts.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#4B5563]">No articles created yet.</div>
              ) : (
                posts.map((p) => (
                  <div key={p.id} className="p-4 flex flex-col gap-3">
                    <div>
                      <span className="eyebrow text-[11px] uppercase">{p.category || 'Guide'}</span>
                      <h2 className="text-sm font-bold text-black">{p.title}</h2>
                      <span className="text-xs text-[#4B5563]">/{p.slug}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p.id, p.is_published)}
                        className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase border ${
                          p.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                        }`}
                      >
                        {p.is_published ? 'Published' : 'Draft'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => handleOpenEdit(p)} aria-label={`Edit ${p.title}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center">
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === p.id ? (
                          <div className="flex gap-1">
                            <button type="button" onClick={() => handleDelete(p.id)} className="min-h-[44px] px-3 bg-[#DC2626] text-white text-xs font-semibold">Confirm</button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-[44px] px-3 border border-[#E5E7EB] text-xs">Cancel</button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(p.id)} aria-label={`Delete ${p.title}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white">
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F5F5] border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider font-semibold">
                    <th className="px-5 py-4">Title</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Slug</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {posts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-[#4B5563]">No blog posts yet.</td>
                    </tr>
                  ) : (
                    posts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F5F5F5]">
                        <td className="px-5 py-4 font-bold text-black">{p.title}</td>
                        <td className="px-5 py-4 text-[#4B5563]">{p.category || 'Guide'}</td>
                        <td className="px-5 py-4 text-[#4B5563]">{p.slug}</td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(p.id, p.is_published)}
                            className={`px-3 py-1 text-[11px] font-semibold uppercase border ${
                              p.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                            }`}
                          >
                            {p.is_published ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button type="button" onClick={() => handleOpenEdit(p)} aria-label={`Edit ${p.title}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-black hover:text-white">
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === p.id ? (
                              <div className="flex gap-1">
                                <button type="button" onClick={() => handleDelete(p.id)} className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold">Confirm</button>
                                <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2.5 py-1.5 border border-[#E5E7EB] bg-white">Cancel</button>
                              </div>
                            ) : (
                              <button type="button" onClick={() => setConfirmDeleteId(p.id)} aria-label={`Delete ${p.title}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-[#DC2626] hover:text-white">
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-2xl w-full max-h-[92dvh] overflow-y-auto p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Article' : 'Create Blog Article'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">URL Slug</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated-from-title"
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Admissions / Exams / Careers"
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Cover Image (website-assets)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="min-h-[44px] px-4 py-2 bg-[#F5F5F5] border border-black font-semibold flex items-center justify-center gap-2 cursor-pointer hover:bg-black hover:text-white">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Cover'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverUpload} disabled={uploading} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={form.cover_image_url}
                    onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                    placeholder="Or paste cover image URL"
                    className="flex-1 min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Excerpt</label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="border border-[#E5E7EB] p-3 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Full Content *</label>
                <textarea
                  rows={7}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="border border-[#E5E7EB] p-3 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="w-4 h-4 accent-black"
                />
                <span>Published on public blog</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="button button--outline text-xs min-h-[44px]">Cancel</button>
                <button type="submit" className="button text-xs min-h-[44px]">Save Article</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
