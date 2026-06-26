import { motion } from "framer-motion";
import { MessageSquare, ListTodo, Rocket, LayoutDashboard, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: MessageSquare,
    title: "1. Requirement Discussion",
    description: "We listen to your needs, goals, and vision. No technical jargon - just clear conversation.",
    color: "bg-indigo-600"
  },
  {
    icon: ListTodo,
    title: "2. Planning & Milestones",
    description: "We break your project into clear milestones with timelines and deliverables you approve.",
    color: "bg-indigo-600"
  },
  {
    icon: Rocket,
    title: "3. Development Execution",
    description: "We build your project with regular updates. You see progress as it happens - no waiting in the dark.",
    color: "bg-indigo-600"
  },
  {
    icon: LayoutDashboard,
    title: "4. Client Dashboard Tracking",
    description: "Access your personal dashboard to track milestones, view files, and communicate with our team.",
    color: "bg-indigo-600"
  },
  {
    icon: CheckCircle,
    title: "5. Delivery & Ongoing Support",
    description: "We deliver your completed project with documentation and provide support for any questions or updates.",
    color: "bg-indigo-600"
  }
];

export const ProcessSection = () => {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50 min-h-screen flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            How Buildstax Works
          </h2>
          <p className="text-lg text-slate-600">
            A simple, transparent process that keeps you in control from start to finish.
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative">
          {/* Vertical Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-indigo-100 -translate-x-1/2 md:translate-x-0" />

          <div className="space-y-12 md:space-y-24">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative flex flex-col md:flex-row gap-8 items-center ${index % 2 === 0 ? "md:flex-row-reverse" : ""
                  }`}
              >
                {/* Content Side */}
                <div className={`flex-1 w-full md:w-auto pl-14 md:pl-0 ${index % 2 === 0 ? "md:text-left" : "md:text-right"}`}>
                  <div className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative group ${index % 2 === 0 ? "md:mr-auto" : "md:ml-auto"
                    }`}>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Center Icon */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-10">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200 border-4 border-white">
                    <step.icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Empty Side for alignment */}
                <div className="flex-1 hidden md:block" />
              </motion.div>
            ))}
          </div>

          {/* Bottom Message */}
          <div className="mt-20 text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              No black-box development. You&apos;re involved every step of the way.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
