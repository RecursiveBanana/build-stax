"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowLeft, ArrowRight, Share2, Facebook, Twitter, Linkedin } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { blogService } from "@/services/blogService";
import { format } from "date-fns";
import Image from "next/image";

const BlogPost = () => {
    const params = useParams();
    const slug = typeof params?.slug === 'string' ? params.slug : '';
    const router = useRouter();
    const [post, setPost] = useState<any>(null);
    const [relatedPosts, setRelatedPosts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBlogPost = async () => {
            try {
                const data = await blogService.getBlogBySlug(slug);
                setPost(data);

                // Fetch related posts
                const allBlogs = await blogService.getPublicBlogs();
                const related = allBlogs
                    .filter((b: any) => b.slug !== slug && b.tags && data.tags && b.tags.some((tag: string) => data.tags.includes(tag)))
                    .slice(0, 3);
                setRelatedPosts(related);
            } catch (error) {
                console.error("Failed to fetch blog post", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (slug) {
            fetchBlogPost();
        }
    }, [slug]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white">
                <Header />
                <main className="pt-24 pb-16">
                    <div className="container mx-auto px-4 md:px-8 text-center py-20">
                        <p className="text-xl text-slate-500">Loading article...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!post) {
        return (
            <div className="min-h-screen bg-white">
                <Header />
                <main className="pt-24 pb-16">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
                        <h1 className="text-4xl font-bold text-slate-900 mb-4">Post Not Found</h1>
                        <p className="text-slate-600 mb-8">The blog post you're looking for doesn't exist.</p>
                        <Button onClick={() => router.push("/blog")}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
                        </Button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <Header />
            <main className="pt-24 pb-16">
                {/* Hero Image */}
                <section className="relative h-[400px] md:h-[500px] overflow-hidden bg-slate-900">
                    <Image
                        src={post.coverImage || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop"}
                        alt={post.title}
                        fill
                        className="object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-8">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <Link
                                    href="/blog"
                                    className="inline-flex items-center gap-2 text-white hover:text-indigo-300 transition-colors mb-4"
                                >
                                    <ArrowLeft className="w-4 h-4" /> Back to Blog
                                </Link>
                                {post.tags && post.tags.length > 0 && (
                                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-600 text-white text-sm font-medium mb-4 ml-4">
                                        {post.tags[0]}
                                    </span>
                                )}
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Article Content */}
                <article className="py-12 lg:py-16">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl mx-auto">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                            >
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
                                    {post.title}
                                </h1>

                                {/* Author & Meta */}
                                <div className="flex flex-wrap items-center gap-6 text-slate-600 mb-8 pb-8 border-b border-slate-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">
                                            {post.author ? post.author[0] : 'A'}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{post.author || 'Admin'}</p>
                                            <p className="text-sm">Author</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {post.publishedAt ? format(new Date(post.publishedAt), "MMM d, yyyy") : 'Recently'}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {Math.ceil(post.content.split(' ').length / 200)} min read
                                        </span>
                                    </div>
                                </div>

                                {/* Article Body */}
                                <div className="prose prose-lg max-w-none">
                                    {post.content.split("\n").map((paragraph: string, index: number) => {
                                        if (paragraph.startsWith("## ")) {
                                            return (
                                                <h2 key={index} className="text-2xl font-bold text-slate-900 mt-10 mb-4">
                                                    {paragraph.replace("## ", "")}
                                                </h2>
                                            );
                                        }
                                        if (paragraph.startsWith("### ")) {
                                            return (
                                                <h3 key={index} className="text-xl font-semibold text-slate-900 mt-8 mb-3">
                                                    {paragraph.replace("### ", "")}
                                                </h3>
                                            );
                                        }
                                        if (paragraph.startsWith("- ")) {
                                            return (
                                                <li key={index} className="text-slate-600 mb-2 ml-4">
                                                    {paragraph.replace("- ", "")}
                                                </li>
                                            );
                                        }
                                        if (paragraph.trim()) {
                                            return (
                                                <p key={index} className="text-slate-600 mb-4 leading-relaxed">
                                                    {paragraph}
                                                </p>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>

                                {/* Tags */}
                                {post.tags && post.tags.length > 0 && (
                                    <div className="mt-12 pt-8 border-t border-slate-200">
                                        <p className="text-sm text-slate-500 mb-3">Tags:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {post.tags.map((tag: string) => (
                                                <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Share Section */}
                                <div className="mt-12 pt-8 border-t border-slate-200">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <p className="text-slate-900 font-semibold flex items-center gap-2">
                                            <Share2 className="w-5 h-5" /> Share this article
                                        </p>
                                        <div className="flex items-center gap-3">
                                            <button className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-600 transition-colors">
                                                <Facebook className="w-5 h-5" />
                                            </button>
                                            <button className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-600 transition-colors">
                                                <Twitter className="w-5 h-5" />
                                            </button>
                                            <button className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-600 transition-colors">
                                                <Linkedin className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </article>

                {/* Related Posts */}
                {relatedPosts.length > 0 && (
                    <section className="py-16 lg:py-20 bg-slate-50">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <h2 className="text-2xl font-bold text-slate-900 mb-8">Related Articles</h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {relatedPosts.map((relatedPost, index) => (
                                    <motion.article
                                        key={relatedPost._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                        viewport={{ once: true }}
                                        className="group"
                                    >
                                        <Link
                                            href={`/blog/${relatedPost.slug}`}
                                            className="block bg-white border border-slate-100 rounded-xl overflow-hidden hover:shadow-lg transition-all"
                                        >
                                            <div className="relative h-48 overflow-hidden">
                                                <Image
                                                    src={relatedPost.coverImage || "https://images.unsplash.com/photo-1460925895917-afdab827c52f"}
                                                    alt={relatedPost.title}
                                                    fill
                                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="p-5">
                                                <div className="flex items-center gap-3 text-sm text-slate-500 mb-3">
                                                    {relatedPost.tags && relatedPost.tags.length > 0 && (
                                                        <span className="text-indigo-600 font-medium">{relatedPost.tags[0]}</span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {Math.ceil(relatedPost.content.split(' ').length / 200)} min
                                                    </span>
                                                </div>
                                                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-2">
                                                    {relatedPost.title}
                                                </h3>
                                                <span className="text-indigo-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                                                    Read More <ArrowRight className="w-4 h-4" />
                                                </span>
                                            </div>
                                        </Link>
                                    </motion.article>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* CTA Section */}
                <section className="py-16 lg:py-20">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                            className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8 lg:p-12 text-center max-w-3xl mx-auto"
                        >
                            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                                Ready to Start Your Project?
                            </h2>
                            <p className="text-slate-600 mb-6">
                                Let's discuss how Buildstax can help bring your ideas to life with transparency and expertise.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Button className="bg-indigo-600 hover:bg-indigo-700" size="lg" asChild>
                                    <Link href="/#contact">Start a Project</Link>
                                </Button>
                                <Button variant="outline" size="lg" asChild>
                                    <Link href="/blog">Read More Articles</Link>
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default BlogPost;
