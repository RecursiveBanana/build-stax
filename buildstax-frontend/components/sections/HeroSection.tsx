import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Clock, CheckCircle2, Circle } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden bg-white">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-gradient-to-bl from-indigo-50 to-white -z-10 rounded-bl-full opacity-50" />
      <div className="absolute bottom-0 left-0 w-1/4 h-1/3 bg-gradient-to-tr from-purple-50 to-white -z-10 rounded-tr-full opacity-50" />

      <div className="container mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-primary text-sm font-medium mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              Transparent Development Process
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-slate-900 mb-6">
              Custom Software Development Built With  <span className="text-primary">Total Transparency</span>
            </h1>

            <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-xl">
              Track every milestone. See real-time progress. Get exactly what you need - no surprises, no hidden work.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="https://calendar.app.google/hf2KkUXgm95DDg5X6" target="_blank">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-lg px-8 h-12 shadow-lg shadow-primary/20 text-base font-medium w-full sm:w-auto">
                  Start Your Project <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="outline" size="lg" className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg px-8 h-12 text-base font-medium w-full sm:w-auto">
                  View How We Work
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right Content - Dashboard Preview Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-8 relative z-10 w-full max-w-lg mx-auto lg:ml-auto">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Client Dashboard</span>
              </div>

              {/* Status List */}
              <div className="space-y-4 mb-8">
                {/* Item 1 - Completed */}
                <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-lg border border-emerald-100/50">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm font-medium text-slate-700">Requirements Review</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">Completed</span>
                </div>

                {/* Item 2 - In Progress */}
                <div className="flex items-center justify-between p-3 bg-indigo-50/50 rounded-lg border border-indigo-100/50">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 animate-pulse">
                      <Circle className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm font-medium text-slate-700">Development Phase 2</span>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-100 px-2 py-1 rounded">In Progress</span>
                </div>

                {/* Item 3 - Upcoming */}
                <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-lg border border-slate-100/50">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm font-medium text-slate-500">Testing & QA</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded">Upcoming</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500">Overall Progress</span>
                  <span className="font-bold text-primary">65%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[65%] rounded-full relative">
                    <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-white/30" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -right-4 md:-right-10 bg-white p-3 rounded-xl shadow-xl shadow-slate-200/50 border border-slate-50 flex items-center gap-3 z-20 max-w-[200px]"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800">NDA Protected</span>
                <span className="text-[10px] text-slate-500 font-medium">Secure & Private</span>
              </div>
            </motion.div>

            {/* Decor Elements */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-rose-200 rounded-full blur-3xl opacity-20" />
            <div className="absolute top-1/2 -left-10 w-32 h-32 bg-indigo-200 rounded-full blur-3xl opacity-20" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
