import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const trustPoints = [
  "Process-driven approach with clear documentation",
  "NDA & confidentiality assurance for all projects",
  "Secure payment processing with escrow",
  "Revision & approval workflow at every milestone",
  "Professional project handling with dedicated support",
  "Long-term maintenance and support availability",
];

export const TrustSection = () => {
  return (
    <section className="py-20 bg-background  flex flex-col justify-center">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="text-accent font-semibold text-sm uppercase tracking-wider mb-4 block">
              Trust & Credibility
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Your Project Is In Safe Hands
            </h2>
            <p className="text-muted-foreground">
              We take confidentiality, quality, and professionalism seriously.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-4">
            {trustPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-start gap-3 bg-card rounded-xl p-4 border border-border"
              >
                <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <span className="text-foreground/90">{point}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
