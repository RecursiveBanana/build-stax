"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import Link from "next/link";

const dashboardFeatures = [
  {
    title: "Track Real-Time Progress",
    description: "See exactly what's being worked on and what's completed"
  },
  {
    title: "View Milestones & Payments",
    description: "Clear breakdown of deliverables and payment schedules"
  },
  {
    title: "Communicate in One Place",
    description: "No scattered emails - all communication in your dashboard"
  },
  {
    title: "Access Files & Deliverables",
    description: "Download documents, code, and assets anytime"
  }
];

export const DashboardSection = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'messages'>('overview');

  return (
    <section id="dashboard" className="py-24 bg-white overflow-hidden min-h-screen flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-[#4827EC] text-xs font-semibold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-[#4827EC]" />
              Key Differentiator
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
              Your Personal Client Dashboard
            </h2>

            <p className="text-lg text-slate-600 mb-8 max-w-lg">
              Most agencies keep you in the dark. We give you full visibility into your project with a dedicated dashboard where you can:
            </p>

            <div className="space-y-6 mb-10">
              {dashboardFeatures.map((feature, index) => (
                <div key={index} className="flex gap-4">
                  <div className="mt-1 flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{feature.title}</h3>
                    <p className="text-slate-600">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
              <p className="text-indigo-900 font-medium italic">
                &quot;No black-box development. You see everything, understand everything, control everything.&quot;
              </p>
            </div>
          </motion.div>

          {/* Right Content - Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="bg-[#4827EC] rounded-[2rem] p-4 md:p-8 shadow-2xl relative z-10 transform rotate-1 hover:rotate-0 transition-transform duration-500">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden h-[550px] lg:h-[420px] flex flex-col">
                {/* Header */}
                <div className="border-b border-slate-100 p-6 flex justify-between items-center bg-white shrink-0 relative">
                  <h3 className="font-bold text-slate-900 text-xl">
                    {activeTab === 'overview' ? 'Project Overview' : 'Team Chat'}
                  </h3>
                  {activeTab === 'overview' ? (
                    <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold uppercase">On Track</span>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-xs font-bold text-indigo-700">RS</div>
                        <div className="w-8 h-8 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-xs font-bold text-emerald-700">AP</div>
                      </div>
                      <button
                        onClick={() => setActiveTab('overview')}
                        className="lg:hidden text-xs font-bold text-[#4827EC] bg-indigo-50 px-2.5 py-1.5 rounded-lg"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <div className="p-6 bg-white flex-1 overflow-y-auto min-h-0">
                  {activeTab === 'overview' ? (
                    <div className="space-y-6">
                      {/* Stats Row */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-500 font-medium">Total Milestones</span>
                          <span className="font-bold text-slate-900">8</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-emerald-600 font-medium">Completed</span>
                          <span className="font-bold text-emerald-600">5</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-[#4827EC] font-medium">In Progress</span>
                          <span className="font-bold text-[#4827EC]">2</span>
                        </div>
                      </div>

                      {/* Progress */}
                      <div className="pt-2">
                        <div className="flex justify-between mb-2 text-sm">
                          <span className="text-slate-500 font-medium">Overall Completion</span>
                          <span className="text-[#4827EC] font-bold">72%</span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#4827EC] w-[72%]" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 pb-4">
                      {/* Chat Messages */}
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-indigo-600" />
                        </div>
                        <div className="bg-slate-100 rounded-2xl rounded-tl-none p-3 text-sm text-slate-600 max-w-[85%] shadow-sm">
                          Hey! We&apos;ve just deployed the latest update to the staging server.
                        </div>
                      </div>
                      <div className="flex gap-3 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-[#4827EC] flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-[#4827EC] text-white rounded-2xl rounded-tr-none p-3 text-sm max-w-[85%] shadow-lg shadow-indigo-500/20">
                          Awesome! I&apos;ll check it out right now.
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-emerald-700">PM</span>
                        </div>
                        <div className="bg-slate-100 rounded-2xl rounded-tl-none p-3 text-sm text-slate-600 max-w-[85%] shadow-sm">
                          Great. Let us know if you have any feedback on the new dashboard widgets.
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer / Input (Only for Chat) */}
                {activeTab === 'messages' && (
                  <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Type a message..."
                        className="w-full pl-4 pr-10 py-2.5 rounded-full border border-slate-200 text-sm focus:outline-none focus:border-[#4827EC] focus:ring-1 focus:ring-[#4827EC] transition-all"
                      />
                      <button className="absolute right-1.5 top-1.5 p-1.5 bg-[#4827EC] text-white rounded-full hover:bg-[#3719c8] transition-colors shadow-sm">
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Buttons (Persistent) */}
                <div className="p-6 pt-0 mt-auto bg-white border-t border-transparent shrink-0">
                  {/* Add top padding if coming after input */}
                  <div className={`flex gap-3 ${activeTab === 'messages' ? 'pt-4' : ''}`}>
                    <Link href="/login" className="flex-1">
                      <Button className="w-full bg-[#4827EC] hover:bg-[#3719c8] text-white shadow-lg shadow-indigo-500/20">View Details</Button>
                    </Link>
                    <Button
                      variant="outline"
                      className={`flex-1 border-slate-200 hover:text-[#4827EC] hover:border-[#4827EC] hover:bg-indigo-50 ${activeTab === 'messages' ? 'bg-indigo-50 text-[#4827EC] border-[#4827EC]' : 'text-slate-600'}`}
                      onClick={() => setActiveTab(activeTab === 'overview' ? 'messages' : 'overview')}
                    >
                      {activeTab === 'messages' ? 'Close Chat' : 'Messages'}
                    </Button>
                  </div>
                </div>

                {activeTab === 'messages' && (
                  <div className="hidden lg:block absolute top-6 right-24">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="text-xs text-slate-400 hover:text-[#4827EC] font-semibold transition-colors bg-slate-50 px-2 py-1 rounded-md border border-slate-100"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Background Decorations */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#4827EC] rounded-full blur-3xl opacity-20 pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500 rounded-full blur-3xl opacity-20 pointer-events-none" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
