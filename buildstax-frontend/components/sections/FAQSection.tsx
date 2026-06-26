import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Do I have to pay for the whole project upfront?",
    answer: "No. We work on a milestone basis. You only pay for each milestone as it's completed and approved by you. This ensures you're always in control of your budget."
  },
  {
    question: "How do I track the progress of my project?",
    answer: "You'll have access to a personal client dashboard where you can see real-time updates, track milestones, view designs, and communicate directly with the team."
  },
  {
    question: "Who owns the code after the project is finished?",
    answer: "You do. Once the final payment is made, 100% of the Intellectual Property (IP) and code belongs to you. We don't hold your project hostage."
  },
  {
    question: "Can you help with academic research papers?",
    answer: "Yes. We have a dedicated team for academic research that assists with implementation, data analysis, and technical writing while adhering to academic integrity standards."
  },
  {
    question: "What happens if I need changes during development?",
    answer: "We're flexible. Minor changes are often included. For significant scope changes, we'll discuss the impact on timeline and budget before proceeding, so there are never any surprise bills."
  }
];

export const FAQSection = () => {
  return (
    <section id="faq" className="py-24 bg-white min-h-screen flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-slate-600">
            Everything you need to know about working with Buildstax.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-slate-50 border border-slate-100 rounded-xl px-6 data-[state=open]:border-primary/20 data-[state=open]:bg-indigo-50/30 transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <span className="font-bold text-primary/20 text-xl select-none">0{index + 1}</span>
                  <AccordionTrigger className="flex-1 text-left text-slate-900 font-semibold hover:text-primary hover:no-underline py-6 text-lg">
                    {faq.question}
                  </AccordionTrigger>
                </div>
                <AccordionContent className="text-slate-600 pb-6 pl-10 text-base leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
