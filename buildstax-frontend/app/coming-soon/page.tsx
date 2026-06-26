"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Moon, Sun, Globe, Share2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ComingSoonPage() {
    const [isDark, setIsDark] = useState(false);

    // Countdown Timer State
    const [timeLeft, setTimeLeft] = useState({
        days: 12,
        hours: 8,
        minutes: 33,
        seconds: 34
    });

    useEffect(() => {
        // Set a target date 12 days from now for demo purposes
        // In a real app, this would be a fixed timestamp
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + 12);
        targetDate.setHours(targetDate.getHours() + 8);
        targetDate.setMinutes(targetDate.getMinutes() + 33);
        targetDate.setSeconds(targetDate.getSeconds() + 34);

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate.getTime() - now;

            if (distance < 0) {
                clearInterval(timer);
                return;
            }

            setTimeLeft({
                days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((distance % (1000 * 60)) / 1000)
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <div className={`min-h-screen font-sans selection:bg-[#4827EC] selection:text-white ${isDark ? 'bg-[#0F172A] text-white' : 'bg-[#F8F9FF] text-slate-900'}`}>
            {/* Background Gradients */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#4827EC]/10 rounded-full blur-3xl opacity-50 mix-blend-multiply filter" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#4827EC]/10 rounded-full blur-3xl opacity-50 mix-blend-multiply filter" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Header */}
                <header className="w-full px-6 py-6 md:px-12 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="relative w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl shadow-lg shadow-indigo-500/10 flex items-center justify-center p-1.5 transition-transform duration-300 group-hover:scale-105 border border-indigo-50">
                            <Image
                                src="/logo/logo-new.webp"
                                alt="Buildstax Logo"
                                fill
                                className="object-contain p-1"
                            />
                        </div>
                        <span className="font-bold text-xl md:text-2xl tracking-tight">Buildstax</span>
                    </Link>


                </header>

                {/* Main Content */}
                <main className="flex-grow flex flex-col items-center justify-center px-4 w-full max-w-7xl mx-auto text-center py-12 md:py-20 lg:py-24">

                    {/* Badge */}
                    <div className="mb-8 md:mb-12 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4827EC]/10 text-[#4827EC] border border-[#4827EC]/20 shadow-sm animate-fade-in">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4827EC] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#4827EC]"></span>
                        </span>
                        <span className="text-sm font-semibold tracking-wide">Launching Soon</span>
                    </div>

                    {/* Heading */}
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 md:mb-8 leading-[1.1]">
                        Something Great is <br className="hidden md:block" />
                        <span className="text-[#4827EC]">Under Construction</span>
                    </h1>

                    {/* Subheading */}
                    <p className="max-w-2xl text-base md:text-lg lg:text-xl text-slate-500 leading-relaxed mb-12 px-4">
                        We're building a transparent way for you to track your custom software development. Stay tuned for a revolution in project management.
                    </p>

                    {/* Countdown Timer */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-16 w-full max-w-4xl px-4">
                        {[
                            { label: "DAYS", value: timeLeft.days },
                            { label: "HOURS", value: timeLeft.hours },
                            { label: "MINUTES", value: timeLeft.minutes },
                            { label: "SECONDS", value: timeLeft.seconds }
                        ].map((item, index) => (
                            <div key={index} className="bg-white border border-indigo-50 rounded-2xl md:rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center shadow-[0_8px_30px_rgb(72,39,236,0.04)] hover:shadow-[0_8px_30px_rgb(72,39,236,0.08)] transition-all duration-300 transform hover:-translate-y-1">
                                <span className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-2 font-mono">
                                    {String(item.value).padStart(2, '0')}
                                </span>
                                <span className="text-xs md:text-sm font-semibold text-slate-400 tracking-widest uppercase">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Notify Form */}
                    <div className="w-full max-w-md mx-auto relative px-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Input
                                type="email"
                                placeholder="Enter your email address"
                                className="h-12 md:h-14 rounded-xl md:rounded-2xl border-indigo-100 focus-visible:ring-[#4827EC] bg-white shadow-sm text-base px-6 placeholder:text-slate-400"
                            />
                            <Button className="h-12 md:h-14 px-8 rounded-xl md:rounded-2xl bg-[#4827EC] hover:bg-[#3719c8] text-white font-semibold text-base shadow-lg shadow-indigo-500/20 transition-all duration-300 whitespace-nowrap">
                                Notify Me
                            </Button>
                        </div>
                        <p className="mt-4 text-sm text-slate-400 font-medium">
                            No spam, only the important updates.
                        </p>

                        {/* Visual Indicators (Dots) */}
                        <div className="hidden md:flex absolute -left-20 top-1/2 -translate-y-1/2 gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-100" />
                            <div className="w-3 h-3 rounded-full bg-yellow-100" />
                            <div className="w-3 h-3 rounded-full bg-green-100" />
                        </div>
                    </div>

                </main>

                {/* Footer */}
                <footer className="w-full px-6 py-8 border-t border-indigo-50 bg-white/50 backdrop-blur-sm mt-auto">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-slate-500 font-medium text-center md:text-left">
                            © 2024 Buildstax Agency. All rights reserved.
                        </p>
                        <div className="flex items-center gap-6 text-slate-400">
                            <Link href="#" className="hover:text-[#4827EC] transition-colors">
                                <Globe className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="hover:text-[#4827EC] transition-colors">
                                <Share2 className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="hover:text-[#4827EC] transition-colors">
                                <Mail className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
