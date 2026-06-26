import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const CTASection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[#4F46E5]">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      </div>

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-white/90 text-sm font-medium mb-8 backdrop-blur-sm border border-white/10">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>Ready to bring your ideas to life?</span>
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-8 leading-tight">
            Stop Guessing. Start Building <br />
            With Total Clarity.

          </h2>

          <p className="text-xl text-indigo-100 mb-12 max-w-2xl mx-auto leading-relaxed">
            Join the founders and researchers who built their projects with Buildstax. No hidden fees, no black boxes—just results.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="https://calendar.app.google/hf2KkUXgm95DDg5X6" target="_blank" className="w-full sm:w-auto">
              <Button size="xl" className="w-full sm:w-auto bg-white text-indigo-600 hover:bg-emerald-50 hover:scale-105 transition-all duration-200 h-14 px-8 text-lg font-bold shadow-xl shadow-indigo-900/20">
                Start Your Project <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/portfolio" className="w-full sm:w-auto">
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-white/20 bg-white/5 text-white hover:bg-white/10 h-14 px-8 text-lg backdrop-blur-sm">
                View Our Work
              </Button>
            </Link>
          </div>

          <p className="mt-8 text-indigo-200 text-sm">
            Free consultation • No commitment required • 100% IP Ownership
          </p>
        </motion.div>
      </div>
    </section>
  );
};
