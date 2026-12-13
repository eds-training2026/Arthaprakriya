import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export const BlogDetail: React.FC = () => {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPost() {
      if (!slug) return;
      try {
        setLoading(true);
        const { data } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .maybeSingle();
        if (active) setPost(data || null);
      } catch {
        if (active) setPost(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPost();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-24 text-center text-sm text-[#4B5563]">
        Loading article...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-24 text-center flex flex-col items-center gap-4">
        <h1 className="text-2xl font-bold text-black">Article Not Found</h1>
        <p className="text-sm text-[#4B5563]">This blog post may be unpublished or moved.</p>
        <Link to="/blogs" className="button text-xs min-h-[44px]">
          Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-6">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] w-fit min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to All Articles</span>
        </Link>

        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-6">
          <div className="flex items-center gap-3 text-xs">
            <span className="eyebrow uppercase tracking-wider">{post.category || 'Guide'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#4B5563] tabular-nums">
              {new Date(post.published_at || post.created_at).toLocaleDateString(undefined, {
                dateStyle: 'long',
              })}
            </span>
          </div>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="lead">{post.excerpt}</p>}
        </div>

        {post.cover_image_url && (
          <div className="border border-[#E5E7EB] bg-[#F5F5F5] overflow-hidden max-h-[420px]">
            <img
              src={post.cover_image_url}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="text-base text-black leading-relaxed whitespace-pre-line py-2">
          {post.content}
        </div>

        <div className="mt-6 bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-black">Need Personalized College Advice?</h2>
            <p className="text-xs text-[#4B5563] mt-1">
              Talk to our verified academic counsellors or browse partner universities.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
              className="button text-xs min-h-[44px]"
            >
              Get Free Counselling
            </button>
            <Link to="/colleges" className="button button--outline text-xs min-h-[44px]">
              Browse Colleges
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
