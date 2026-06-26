import { motion } from "framer-motion";
import { Code2, Share2, GraduationCap } from "lucide-react";

const services = [
  {
    icon: Code2,
    title: "Custom Software Development",
    description: "Web apps, mobile apps, APIs, and enterprise systems built exactly to your specifications.",
    color: "bg-indigo-50 text-indigo-600",
    highlight: "Perfect for: Startups, businesses, and founders who need custom solutions",
    outcome: "Production-ready software that scales"
  },
  {
    icon: Share2,
    title: "Project-Based Development",
    description: "Fixed-scope projects with clear milestones, timelines, and deliverables. No ongoing retainers.",
    color: "bg-purple-50 text-purple-600",
    highlight: "Perfect for: Teams with defined requirements and budget constraints",
    outcome: "Delivered on time, within budget"
  },
  {
    icon: GraduationCap,
    title: "Research Paper Development",
    description: "Academic research support, paper structuring, data analysis, and publication-ready formatting.",
    color: "bg-emerald-50 text-emerald-600",
    highlight: "Perfect for: Students, researchers, and institutions",
    outcome: "High-quality, submission-ready work"
  }
];

export const ServicesSection = () => {
  return (
    <section id="services" className="py-20 bg-white min-h-screen flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            What We Do
          </h2>
          <p className="text-lg text-slate-600">
            We build software and support research projects with complete transparency and client involvement.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`p-8 rounded-2xl ${service.color.split(" ")[0]} bg-opacity-50 hover:bg-opacity-100 transition-all duration-300 border border-transparent hover:border-slate-200 group`}
            >
              <div className={`w-12 h-12 rounded-xl ${service.color.split(" ")[0]} flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform`}>
                <service.icon className={`w-6 h-6 ${service.color.split(" ")[1]}`} />
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {service.title}
              </h3>

              <p className="text-slate-600 mb-6 leading-relaxed">
                {service.description}
              </p>

              <div className="space-y-3 pt-6 border-t border-black/5">
                <div className="text-sm">
                  <span className={`font-semibold ${service.color.split(" ")[1]}`}>Perfect for:</span>
                  <p className="text-slate-600 mt-1">{service.highlight.replace("Perfect for: ", "")}</p>
                </div>
                <div className="text-sm">
                  <span className="font-bold text-slate-900">Outcome: </span>
                  <span className="text-slate-700">{service.outcome.replace("Outcome: ", "")}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
