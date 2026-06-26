"use client";

import LoginForm from "@/components/LoginForm";
import { ArrowLeft, ShieldCheck, MessageSquare, FileText, Activity, Star } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";

const Login = () => {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC]">
            {/* Back Button */}
            <Link
                href="/"
                className="absolute top-6 left-6 z-50 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors bg-white/80 backdrop-blur-sm lg:bg-transparent px-4 py-2 rounded-full lg:p-0"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
            </Link>

            {/* Left Content Section - Hidden on Mobile */}
            <div className="hidden lg:flex lg:w-1/2 p-8 lg:p-20 flex-col justify-center relative">
                <div className="max-w-xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-bold mb-8 uppercase tracking-wide">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Secure Access
                        </div>

                        <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                            Welcome Back to Buildstax
                        </h1>
                        <p className="text-slate-600 text-lg mb-12 leading-relaxed">
                            Access your project dashboard, track milestones, and manage your software development journey with complete transparency.
                        </p>

                        <div className="space-y-8 mb-16">
                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 mb-1">Real-Time Project Tracking</h3>
                                    <p className="text-slate-500 text-sm">Monitor your project progress, milestones, and deliverables in real-time.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 text-purple-600">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 mb-1">Direct Communication</h3>
                                    <p className="text-slate-500 text-sm">Connect with your development team instantly through our integrated messaging.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center shrink-0 text-rose-600">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 mb-1">Document Management</h3>
                                    <p className="text-slate-500 text-sm">Access all project files, contracts, and deliverables in one secure location.</p>
                                </div>
                            </div>
                        </div>

                        {/* Testimonial Card */}
                        {/* <div className="bg-[#5B21B6] rounded-2xl p-6 text-white relative overflow-hidden shadow-xl shadow-indigo-900/10">
                            <div className="relative z-10">
                                <div className="flex gap-1 mb-4 text-yellow-400">
                                    <Star className="w-4 h-4 fill-current" />
                                    <Star className="w-4 h-4 fill-current" />
                                    <Star className="w-4 h-4 fill-current" />
                                    <Star className="w-4 h-4 fill-current" />
                                    <Star className="w-4 h-4 fill-current" />
                                </div>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-full bg-white/20 overflow-hidden">
                                        <Image src="https://i.pravatar.cc/150?u=sarah" alt="Sarah Chen" width={40} height={40} />
                                    </div>
                                    <div>
                                        <p className="font-bold">Sarah Chen</p>
                                        <p className="text-xs text-indigo-200">Tech Startup Founder</p>
                                    </div>
                                </div>
                                <p className="text-sm text-indigo-100 leading-relaxed italic">
                                    "The client dashboard changed everything. I could see exactly what was happening with my project at any time. No more wondering or waiting for updates!"
                                </p>
                            </div>
                        </div> */}
                    </motion.div>
                </div>
            </div>

            {/* Right Login Form Section */}
            <div className="w-full lg:w-1/2 bg-[#F8FAFC] flex flex-1 items-center justify-center p-4 pt-24 lg:p-20">
                <LoginForm />
            </div>
        </div>
    );
};

export default Login;
