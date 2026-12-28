import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Loader2, FileText, Calendar, Tag, Clock } from "lucide-react";
import Head from "next/head";
import { trackBlogView, trackBlogShare } from "@/lib/analytics";
import { PageHero } from "@/components/PageHero";

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHeading?: string;
  content: string;
  featuredImage: string;
  tags?: string[];
  category?: string;
  readingTime?: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function BlogDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<BlogPost[]>([]);
  const [latestBlogs, setLatestBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug || typeof slug !== 'string') return;

      try {
        setLoading(true);
        setError(null);
        
        // First try to find by slug through the list API
        const res = await fetch('/api/blog?published=true');
        const data = await res.json();
        
        if (data.success) {
          const foundBlog = data.data.find((b: BlogPost) => b.slug === slug);
          if (foundBlog) {
            setBlog(foundBlog);
            
            // Track blog view
            trackBlogView(foundBlog._id, foundBlog.slug, foundBlog.title, foundBlog.category);
            
            // Fetch related blogs (same category or similar tags)
            const related = data.data
              .filter((b: BlogPost) => b._id !== foundBlog._id)
              .filter((b: BlogPost) => 
                b.category === foundBlog.category || 
                (b.tags && foundBlog.tags && b.tags.some(tag => foundBlog.tags?.includes(tag)))
              )
              .slice(0, 4);
            setRelatedBlogs(related);
            
            // Fetch latest blogs
            const latest = data.data
              .filter((b: BlogPost) => b._id !== foundBlog._id)
              .slice(0, 5);
            setLatestBlogs(latest);
          } else {
            setError('Blog post not found');
          }
        } else {
          setError('Failed to load blog post');
        }
      } catch (err) {
        console.error('Error fetching blog:', err);
        setError('Failed to load blog post');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#0752a6]" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <FileText className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">{error || 'Blog post not found'}</p>
          <Link href="/blog" className="mt-4 inline-block text-[#0752a6] hover:text-[#154360]">
            ← Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.excerpt,
    image: blog.featuredImage,
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt,
    author: {
      '@type': 'Organization',
      name: 'Olen Mineral Water'
    },
    publisher: {
      '@type': 'Organization',
      name: 'Olen Mineral Water',
      logo: {
        '@type': 'ImageObject',
        url: '/images/olen-logo.svg'
      }
    }
  };

  return (
    <>
      <Head>
        <title>{blog.title} | Olen Mineral Water</title>
        <meta name="description" content={blog.excerpt} />
        
        {/* Open Graph */}
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={blog.excerpt} />
        <meta property="og:image" content={blog.featuredImage} />
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={blog.createdAt} />
        <meta property="article:modified_time" content={blog.updatedAt} />
        {blog.category && <meta property="article:section" content={blog.category} />}
        {blog.tags && blog.tags.map((tag, i) => (
          <meta key={i} property="article:tag" content={tag} />
        ))}
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={blog.title} />
        <meta name="twitter:description" content={blog.excerpt} />
        <meta name="twitter:image" content={blog.featuredImage} />
        
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <PageHero
        title={blog.title}
        subtitle=""
        backgroundImage="/images/hero-plant.jpg"
      />

      {/* Breadcrumb — below banner, top-left */}
      <div className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-[1400px] px-4 lg:px-6 py-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#0752a6] transition-colors">Home</Link>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            <Link href="/blog" className="hover:text-[#0752a6] transition-colors">Blog</Link>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-[#0752a6] font-medium line-clamp-1">{blog.title}</span>
          </div>
        </div>
      </div>

      {/* Main Blog Content */}
      <article className="bg-white pt-6 pb-8 lg:pt-10 lg:pb-12">
        <div className="mx-auto max-w-[1400px] px-4 lg:px-6">
          <div className="grid gap-12 lg:grid-cols-[1fr,350px]">
            {/* Main Content */}
            <div className="min-w-0">
              <h2 className="font-display text-3xl font-bold uppercase text-[#0752a6] mb-6">
                {blog.title}
              </h2>

              {/* Meta Information */}
              <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(blog.createdAt)}</span>
                </div>
                {blog.readingTime && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{blog.readingTime} min read</span>
                  </div>
                )}
                {blog.category && (
                  <span className="rounded-full bg-[#0752a6] px-3 py-1 font-semibold text-white text-xs">
                    {blog.category}
                  </span>
                )}
              </div>

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="mb-8 flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="clearfix">
                {/* Blog Featured Image (Floated Right on Desktop) */}
                {blog.featuredImage && (
                  <div className="mb-8 lg:float-right lg:w-1/2 lg:ml-8 lg:mb-6 rounded-xl overflow-hidden border border-slate-100 bg-slate-50 shadow-xl">
                    <Image
                      src={blog.featuredImage}
                      alt={blog.title}
                      width={1200}
                      height={800}
                      className="h-auto w-full object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority
                    />
                  </div>
                )}

                {/* Short Description */}
                <p className="text-lg leading-relaxed text-slate-600 mb-8 font-medium">
                  {blog.excerpt || "News, product updates, and hydration insights from Olen Mineral Water."}
                </p>

                {/* Full Content */}
                <div className="prose prose-lg max-w-none">
                  <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                    {blog.contentHeading && (
                      <h3 className="text-2xl font-bold text-[#0752a6] mb-4">
                        {blog.contentHeading}
                      </h3>
                    )}
                    {blog.content}
                  </div>
                </div>
              </div>

              {/* Back to Blog */}
              <div className="mt-12 border-t border-gray-200 pt-8 clear-both">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#0752a6] transition-colors hover:text-[#154360]"
                >
                  ← Back to Blog
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Latest Posts */}
              {latestBlogs.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
                  <h3 className="mb-4 font-display text-lg font-bold uppercase text-[#0752a6]">Latest Posts</h3>
                  <div className="space-y-4">
                    {latestBlogs.map((latestBlog) => (
                      <article key={latestBlog._id} className="group flex gap-3">
                        <Link href={`/blog/${latestBlog.slug}`} className="relative block flex-shrink-0 overflow-hidden aspect-square w-16 bg-gray-100">
                          <Image
                            src={latestBlog.featuredImage}
                            alt={latestBlog.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                            sizes="64px"
                          />
                        </Link>
                        <div className="flex-1">
                          <h4 className="font-display text-sm font-bold leading-snug text-[#0752a6]">
                            <Link href={`/blog/${latestBlog.slug}`} className="transition-colors hover:text-[#154360]">
                              {latestBlog.title}
                            </Link>
                          </h4>
                          <p className="mt-1 text-xs text-gray-500">{formatDate(latestBlog.createdAt)}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
