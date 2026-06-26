import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { miscService } from "@/services/miscService";
import { useToast } from "@/hooks/use-toast";

const popularTopics = [
    "Agile Development",
    "Client Dashboards",
    "MVP Strategy",
    "Research Methods",
    "Project Management",
    "Transparent Development",
    "API Development",
    "Academic Writing",
    "SaaS Development",
    "Data Analysis"
];

export const NewsletterSection = () => {
    const { toast } = useToast();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        try {
            await miscService.subscribeNewsletter(email);
            toast({
                title: "Subscribed!",
                description: "You have successfully subscribed to our newsletter.",
            });
            setEmail("");
        } catch (error: any) {
            console.error(error);
            toast({
                title: "Subscription Failed",
                description: error.response?.data?.message || "Failed to subscribe. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4 md:px-8">

                {/* Purple Newsletter Card */}
                <div className="max-w-5xl mx-auto bg-[#4F46E5] rounded-[2.5rem] p-8 md:p-16 text-center text-white mb-20 shadow-2xl shadow-indigo-900/20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="flex justify-center mb-6">
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                                <Mail className="w-6 h-6 text-white" />
                            </div>
                        </div>

                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Subscribe to Our Newsletter
                        </h2>
                        <p className="text-indigo-100 text-lg mb-10 max-w-2xl mx-auto">
                            Get the latest insights on software development, research, and project management delivered to your inbox.
                        </p>

                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto mb-6">
                            <Input
                                type="email"
                                placeholder="Enter your email address"
                                className="h-12 bg-white text-slate-900 border-0 placeholder:text-slate-400 focus-visible:ring-offset-0 focus-visible:ring-white/50"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <Button
                                type="submit"
                                size="lg"
                                disabled={isLoading}
                                className="h-12 bg-white text-indigo-600 hover:bg-indigo-50 font-bold px-8"
                            >
                                {isLoading ? "Subscribing..." : "Subscribe"}
                            </Button>
                        </form>

                        <p className="text-indigo-200/60 text-xs">
                            No spam. Unsubscribe anytime.
                        </p>
                    </motion.div>
                </div>

            </div>
        </section>
    );
};
