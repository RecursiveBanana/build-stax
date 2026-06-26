import { useState } from "react";
import { motion } from "framer-motion";
import { Send, MapPin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { miscService } from "@/services/miscService";

export const ContactSection = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "",
    budget: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.description) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await miscService.createInquiry(formData);
      toast({
        title: "Message Sent!",
        description: "We'll get back to you within 24 hours.",
      });
      setFormData({ name: "", email: "", projectType: "", budget: "", description: "" });
    } catch (error) {
      console.error(error);
      toast({
        title: "Submission Failed",
        description: "Something went wrong. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-slate-50 min-h-screen flex flex-col justify-center">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left Column: Intro & Map */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Let&apos;s Build Something <span className="text-indigo-600">Great Together</span>
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed max-w-lg">
                Ready to transform your ideas into reality? Our team is standing by to help you launch your next big project.
              </p>
            </div>

            {/* Google Map */}
            <div className="w-full h-[300px] rounded-2xl overflow-hidden shadow-lg border border-slate-200 ring-4 ring-white">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d16243.56225370226!2d81.67126044982238!3d16.757293782908672!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37b7a3fb5bac09%3A0xc1bafe2b7f898ae4!2sAbhaya%20anjaneya%20nagar!5e0!3m2!1sen!2sin!4v1770702466651!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Map"
              ></iframe>
            </div>

            {/* Contact Details Card */}
            <div className="flex flex-col gap-6 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Visit Us</h3>
                  <p className="text-slate-600 mt-1">35-51-26, abhyanjaneya nagar, teachers colony, Tanuku-534211, Andhra pradesh, India</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Email Us</h3>
                  <p className="text-slate-600 mt-1">buildstax.company@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl shadow-xl shadow-indigo-900/5 p-8 md:p-10 border border-slate-100"
          >
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-slate-900">Send us a message</h3>
              <p className="text-slate-500 mt-2">Fill out the form below and we&apos;ll reply within 24 hours.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2 text-left">
                <label className="text-sm font-bold text-slate-700">Your Name</label>
                <Input
                  required
                  placeholder="Rajesh Kumar"
                  className="h-12 bg-white border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2 text-left">
                <label className="text-sm font-bold text-slate-700">Email Address</label>
                <Input
                  required
                  type="email"
                  placeholder="rajesh@company.com"
                  className="h-12 bg-white border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="space-y-2 text-left">
                <label className="text-sm font-bold text-slate-700">Project Type</label>
                <Select
                  onValueChange={(value) => setFormData({ ...formData, projectType: value })}
                  value={formData.projectType}
                >
                  <SelectTrigger className="w-full h-12 bg-white border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20">
                    <SelectValue placeholder="Select a project type" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Custom Software",
                      "Research Paper",
                      "Mobile App",
                      "Web Development",
                      "Other"
                    ].map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>


              <div className="space-y-2 text-left">
                <label className="text-sm font-bold text-slate-700">Tell Us About Your Project</label>
                <Textarea
                  required
                  placeholder="Describe your project goals, requirements, and timeline..."
                  className="min-h-[150px] bg-white border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 resize-none p-4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-lg shadow-indigo-600/20 transition-all"
              >
                {isSubmitting ? "Sending..." : "Submit Inquiry"} <Send className="ml-2 w-4 h-4" />
              </Button>

              <p className="text-center text-xs text-slate-400 mt-4">
                We typically respond within 24 hours. All inquiries are confidential.
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
