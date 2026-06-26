"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Calendar, User, Clock, ChevronRight } from "lucide-react";
import Image from "next/image";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { useEffect, useState } from "react";
import { blogService } from "@/services/blogService";
import { format } from "date-fns";

const BlogPage = () => {
    const [blogPosts, setBlogPosts] = useState<any[]>([]);
    const [allPosts, setAllPosts] = useState<any[]>([]);
    const [featuredPost, setFeaturedPost] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [categories, setCategories] = useState<string[]>(["All Posts"]);
    const [selectedCategory, setSelectedCategory] = useState("All Posts");
    const [showAllCategories, setShowAllCategories] = useState(false);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await blogService.getPublicBlogs();
                if (data && data.length > 0) {
                    setFeaturedPost(data[0]); // First post as featured
                    setAllPosts(data.slice(1)); // Store all posts
                    setBlogPosts(data.slice(1)); // Initialize with all non-featured posts

                    // Extract unique categories from tags
                    const uniqueTags = new Set<string>();
                    data.forEach((post: any) => {
                        if (post.tags && Array.isArray(post.tags)) {
                            post.tags.forEach((tag: string) => uniqueTags.add(tag));
                        }
                    });
                    setCategories(["All Posts", ...Array.from(uniqueTags).sort()]);
                }
            } catch (error) {
                console.error("Failed to fetch blogs", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    // Filter posts by category
    const handleCategoryChange = (category: string) => {
        setSelectedCategory(category);
        setCurrentPage(1); // Reset to first page when filtering

        if (category === "All Posts") {
            setBlogPosts(allPosts);
        } else {
            const filtered = allPosts.filter((post: any) =>
                post.tags && post.tags.includes(category)
            );
            setBlogPosts(filtered);
        }
    };

    // Calculate pagination values
    const indexOfLastPost = currentPage * itemsPerPage;
    const indexOfFirstPost = indexOfLastPost - itemsPerPage;
    const currentPosts = blogPosts.slice(indexOfFirstPost, indexOfLastPost);
    const totalPages = Math.ceil(blogPosts.length / itemsPerPage);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
        // Optional: Scroll to top of grid or page
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white">
                <Header />
                <main className="pt-24 pb-16">
                    <div className="container mx-auto px-4 md:px-8 text-center">
                        <p className="text-xl text-slate-500">Loading articles...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const displayedCategories = showAllCategories ? categories : categories.slice(0, 6);

    return (
        <div className="min-h-screen bg-white">
            <Header />

            <main className="pt-24 pb-16">
                <div className="container mx-auto px-4 md:px-8">

                    {/* Header */}
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-bold mb-6 uppercase tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            Insights & Resources
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 font-playfair">
                            Buildstax Blog
                        </h1>
                        <p className="text-lg text-slate-600 leading-relaxed">
                            Expert insights on software development, research methodologies, project management, and industry best practices.
                        </p>
                    </div>

                    {/* Featured Post */}
                    {featuredPost && (
                        <Link href={`/blog/${featuredPost.slug}`} className="block mb-24 group">
                            <div className="relative w-full rounded-3xl overflow-hidden bg-[#6D28D9] text-white shadow-2xl shadow-indigo-200">
                                <div className="grid lg:grid-cols-2 gap-0">
                                    {/* Image Side */}
                                    <div className="relative h-64 lg:h-[500px] overflow-hidden">
                                        <div className="absolute inset-0 bg-indigo-900/20 z-10" />
                                        <Image
                                            src={featuredPost.coverImage || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop"}
                                            alt={featuredPost.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                    </div>

                                    {/* Content Side */}
                                    <div className="p-8 lg:p-12 flex flex-col justify-center relative bg-[#6D28D9]">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-900/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

                                        <div className="relative z-10">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-bold mb-6 uppercase tracking-wide">
                                                <span className="w-4 h-4 text-yellow-400 fill-current">★</span>
                                                Featured
                                            </div>

                                            <h2 className="text-3xl lg:text-4xl font-bold mb-6 leading-tight group-hover:text-indigo-100 transition-colors">
                                                {featuredPost.title}
                                            </h2>

                                            <p className="text-indigo-100 text-lg mb-8 leading-relaxed line-clamp-3">
                                                {featuredPost.excerpt}
                                            </p>

                                            <div className="flex items-center justify-between mt-auto">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-white/20 p-0.5 flex items-center justify-center text-white font-bold">
                                                        {featuredPost.author ? featuredPost.author[0] : 'A'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm">{featuredPost.author || 'Admin'}</p>
                                                        <p className="text-indigo-200 text-xs">
                                                            {featuredPost.publishedAt ? format(new Date(featuredPost.publishedAt), "MMM d, yyyy") : 'Recently'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="bg-white text-[#6D28D9] px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-indigo-50 transition-colors">
                                                    Read Article
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    )}

                    {/* Categories */}
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-bold text-slate-900">Browse by Category</h3>
                            {categories.length > 6 && (
                                <button
                                    onClick={() => setShowAllCategories(!showAllCategories)}
                                    className="text-indigo-600 text-sm font-bold hover:underline"
                                >
                                    {showAllCategories ? "View Less Categories" : "View All Categories"}
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {displayedCategories.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => handleCategoryChange(category)}
                                    className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap border ${selectedCategory === category
                                        ? "bg-white border-[#6D28D9] text-[#6D28D9] shadow-sm"
                                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                        }`}
                                >
                                    {category === "All Posts" && <span className="mr-2">🌐</span>}
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Blog Grid */}
                    {totalPages > 0 ? (
                        <>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                                {currentPosts.map((post) => (
                                    <Link href={`/blog/${post.slug}`} key={post._id} className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300">
                                        {/* Image */}
                                        <div className="relative h-56 overflow-hidden">
                                            <Image
                                                src={post.coverImage || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop"}
                                                alt={post.title}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        </div>

                                        {/* Content */}
                                        <div className="p-6 flex flex-col flex-1">
                                            <div className="flex items-center gap-2 mb-4">
                                                {post.tags && post.tags.length > 0 && (
                                                    <span className="px-2.5 py-1 rounded bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider">
                                                        {post.tags[0]}
                                                    </span>
                                                )}
                                                <span className="text-[10px] text-slate-400 font-bold">•</span>
                                                <span className="text-[10px] text-slate-400 font-bold">
                                                    {post.publishedAt ? format(new Date(post.publishedAt), "MMM d, yyyy") : ''}
                                                </span>
                                            </div>

                                            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-[#6D28D9] transition-colors line-clamp-2">
                                                {post.title}
                                            </h3>

                                            <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-3">
                                                {post.excerpt}
                                            </p>

                                            <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-100">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                                        {post.author ? post.author[0] : 'A'}
                                                    </div>
                                                    <span className="text-xs font-semibold text-slate-700">{post.author || 'Admin'}</span>
                                                </div>
                                                <span className="text-xs font-bold text-[#6D28D9] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                                    Read More <ArrowRight className="w-3 h-3" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex justify-center gap-2">
                                    <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Previous Page"
                                    >
                                        <ChevronRight className="w-5 h-5 rotate-180" />
                                    </button>

                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => handlePageChange(page)}
                                            className={`w-10 h-10 rounded-lg font-bold flex items-center justify-center transition-colors ${currentPage === page
                                                ? "bg-[#6D28D9] text-white shadow-lg shadow-indigo-200"
                                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Next Page"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-20">
                            <p className="text-slate-500">No additional posts found.</p>
                        </div>
                    )}

                </div>
            </main>

            <NewsletterSection />
            <Footer />
            <WhatsAppButton />
        </div>
    );
};

export default BlogPage;
