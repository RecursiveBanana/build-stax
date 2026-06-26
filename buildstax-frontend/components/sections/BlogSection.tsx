"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Calendar, User, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { blogService } from "@/services/blogService";
import { format } from "date-fns";

const staticBlogs = [
    {
        _id: "1",
        title: "The Future of Web Development: AI and Beyond",
        excerpt: "Explore how artificial intelligence is reshaping the landscape of web development and what it means for developers.",
        coverImage: "/blog/ai-web-dev.jpg",
        author: "Admin",
        publishedAt: new Date().toISOString(),
        slug: "future-of-web-dev"
    },
    {
        _id: "2",
        title: "Optimizing React Applications for Performance",
        excerpt: "Learn key strategies and best practices to make your React applications faster and more responsive.",
        coverImage: "/blog/react-perf.jpg",
        author: "Admin",
        publishedAt: new Date().toISOString(),
        slug: "optimizing-react-performance"
    },
    {
        _id: "3",
        title: "Why startup needs a custom website?",
        excerpt: "In this digital world, a website is the first impression of your business. Here is why you need a custom website.",
        coverImage: "/blog/startup-website.jpg",
        author: "Admin",
        publishedAt: new Date().toISOString(),
        slug: "startup-needs-website"
    }
];

export const BlogSection = () => {
    const [blogs, setBlogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await blogService.getPublicBlogs();
                if (data && data.length > 0) {
                    setBlogs(data.slice(0, 3));
                } else {
                    setBlogs(staticBlogs);
                }
            } catch (error) {
                console.error("Failed to fetch blogs", error);
                setBlogs(staticBlogs);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    // Remove early return to ensure fallback is shown
    // if (!isLoading && blogs.length === 0) return null;

    return (
        <section id="blog" className="py-16 bg-background">
            <div className="container mx-auto px-4">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-2xl mx-auto mb-16"
                >
                    <span className="text-accent font-semibold text-sm uppercase tracking-wider mb-4 block">
                        Latest News
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                        Insights & Updates
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Stay informed with the latest trends, company news, and industry insights.
                    </p>
                </motion.div>

                {/* Content */}
                {isLoading ? (
                    <div className="grid md:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-96 bg-gray-100 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-8">
                        {blogs.map((blog, index) => (
                            <motion.article
                                key={blog._id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="group flex flex-col h-full bg-card rounded-2xl overflow-hidden border border-border hover:border-accent/30 transition-all duration-300 shadow-sm hover:shadow-md"
                            >
                                {/* Image */}
                                <Link href={`/blog/${blog.slug}`} className="relative h-48 overflow-hidden block">
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent group-hover:from-black/80 group-hover:via-black/30 transition-all duration-300 z-10" />
                                    <img
                                        src={blog.coverImage || "/placeholder-blog.jpg"}
                                        alt={blog.title}
                                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                    />
                                </Link>

                                {/* Body */}
                                <div className="flex flex-col flex-1 p-6">
                                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {format(new Date(blog.publishedAt), "MMM d, yyyy")}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <User className="w-3.5 h-3.5" />
                                            {blog.author}
                                        </div>
                                    </div>

                                    <Link href={`/blog/${blog.slug}`}>
                                        <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors line-clamp-2">
                                            {blog.title}
                                        </h3>
                                    </Link>

                                    <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                                        {blog.excerpt}
                                    </p>

                                    <Link
                                        href={`/blog/${blog.slug}`}
                                        className="inline-flex items-center text-sm font-semibold text-accent hover:text-accent/80 transition-colors mt-auto"
                                    >
                                        Read Article <ArrowRight className="w-4 h-4 ml-1.5" />
                                    </Link>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                )}

                <div className="mt-12 text-center">
                    <Link href="/blog">
                        <span className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-border bg-background hover:bg-muted text-sm font-medium transition-colors">
                            View All Posts
                        </span>
                    </Link>
                </div>
            </div>
        </section>
    );
};
