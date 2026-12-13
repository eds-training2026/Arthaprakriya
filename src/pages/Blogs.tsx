import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export const Blogs: React.FC = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPosts() {
      try {
        setLoading(true);
        const { data } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false });

        if (active) setPosts(data || []);
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPosts();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-6 border-b border-[#E5E7EB]">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="eyebrow text-xs uppercase tracking-wider">Insights &amp; Guides</span>
          <h1>Admissions &amp; Career Blog</h1>
          <p className="lead">
            Articles, exam preparation tips, college comparison guides, and scholarship insights.
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap border min-h-[40px] transition-colors ${
                  selectedCategory === cat
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#4B5563]">Loading articles...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-10 text-center flex flex-col items-center gap-3">
            <BookOpen className="w-7 h-7 text-[#DC2626]" aria-hidden="true" />
            <h2 className="text-base font-bold text-black">No Published Articles Yet</h2>
            <p className="text-sm text-[#4B5563]">
              New admission guides and articles will appear here once published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article key={post.id} className="bg-white border border-[#E5E7EB] flex flex-col justify-between">
                <div>
                  <div className="h-44 bg-[#F5F5F5] border-b border-[#E5E7EB] overflow-hidden">
                    {post.cover_image_url ? (
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-medium text-[#4B5563]">
                        {post.category || 'Article'}
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#DC2626] font-semibold uppercase tracking-wider">
                        {post.category || 'Guide'}
                      </span>
                      <span className="text-[#4B5563] tabular-nums">
                        {new Date(post.published_at || post.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-black leading-snug">{post.title}</h2>
                    {post.excerpt && (
                      <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <Link
                    to={`/blogs/${post.slug}`}
                    className="button button--outline text-xs py-2.5 px-4 w-full min-h-[44px]"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
