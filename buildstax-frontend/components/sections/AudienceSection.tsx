import { motion } from "framer-motion";
import { Rocket, Building2, GraduationCap, Lightbulb, Landmark } from "lucide-react";

const audiences = [
  {
    icon: Rocket,
    label: "Startups",
    color: "bg-indigo-50 text-indigo-600"
  },
  {
    icon: Building2,
    label: "Businesses",
    color: "bg-purple-50 text-purple-600"
  },
  {
    icon: GraduationCap,
    label: "Students",
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    icon: Lightbulb,
    label: "Founders",
    color: "bg-amber-50 text-amber-600"
  },
  {
    icon: Landmark,
    label: "Institutions",
    color: "bg-rose-50 text-rose-600"
  },
];

export const AudienceSection = () => {
  return (
    <section className="py-24 bg-white  flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Who We Work With
          </h2>
          <p className="text-lg text-slate-600">
            From startups to enterprises, students to researchers - we help diverse clients achieve their goals.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {audiences.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`flex flex-col items-center p-6 rounded-2xl ${item.color.split(" ")[0]} bg-opacity-50 hover:bg-opacity-100 transition-colors cursor-default`}
            >
              <item.icon className={`w-8 h-8 mb-3 ${item.color.split(" ")[1]}`} />
              <span className="font-bold text-slate-900">{item.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
