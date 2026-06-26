import { motion } from "framer-motion";
import { Eye, Target, MessageSquare, Lock, HeartHandshake, Lightbulb } from "lucide-react";

const reasons = [
  {
    icon: Eye,
    title: "Transparent Workflow",
    description: "See every step of your project in real-time through your dedicated dashboard.",
    color: "bg-indigo-50 text-indigo-600"
  },
  {
    icon: Target,
    title: "Milestone-Based Delivery",
    description: "Clear deliverables at every stage. You approve before we move forward.",
    color: "bg-purple-50 text-purple-600"
  },
  {
    icon: MessageSquare,
    title: "Clear Communication",
    description: "No confusing technical talk. We explain everything in plain language.",
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    icon: Lock,
    title: "Secure Document Handling",
    description: "NDA protection and encrypted file storage for all your sensitive information.",
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    icon: HeartHandshake,
    title: "Dedicated Support",
    description: "Direct access to your project team. Quick responses, no automated replies.",
    color: "bg-orange-50 text-orange-600"
  },
  {
    icon: Lightbulb,
    title: "Research + Development Expertise",
    description: "Unique combination of software development and academic research capabilities.",
    color: "bg-rose-50 text-rose-600"
  },
];

export const WhyUsSection = () => {
  return (
    <section id="why-us" className="py-16 bg-white  flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Why Choose Buildstax
          </h2>
          <p className="text-lg text-slate-600">
            We don&apos;t just build projects - we build partnerships based on trust and transparency.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((reason, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 group"
            >
              <div className={`w-12 h-12 rounded-xl ${reason.color.split(" ")[0]} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <reason.icon className={`w-6 h-6 ${reason.color.split(" ")[1]}`} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary transition-colors">
                {reason.title}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                {reason.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
