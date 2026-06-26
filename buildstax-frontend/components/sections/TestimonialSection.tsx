import { motion } from "framer-motion";
import { Star } from "lucide-react";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { testimonialService } from "@/services/testimonialService";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const staticTestimonials = [
  {
    name: "Rahul Sharma",
    role: "Startup Founder",
    content: "Buildstax delivered our MVP in 8 weeks. The dashboard made it easy to track progress and the communication was excellent.",
    image: "/avatars/rahul.jpg",
    initials: "RS",
    color: "bg-indigo-100 text-indigo-600",
    rating: 5
  },
  {
    name: "Priya Patel",
    role: "PhD Candidate",
    content: "They helped structure my research paper and provided data analysis support. Professional, timely, and high quality work.",
    image: "/avatars/priya.jpg",
    initials: "PP",
    color: "bg-emerald-100 text-emerald-600",
    rating: 5
  },
  {
    name: "Amit Verma",
    role: "Operations Director",
    content: "Finally, a development team that keeps us informed. The transparency through their dashboard is exactly what we needed.",
    image: "/avatars/amit.jpg",
    initials: "AV",
    color: "bg-amber-100 text-amber-600",
    rating: 5
  },
  {
    name: "Sneha Gupta",
    role: "Product Manager",
    content: "The team at Buildstax is incredibly talented. They understood our vision perfectly and executed it with precision.",
    image: "/avatars/sneha.jpg",
    initials: "SG",
    color: "bg-rose-100 text-rose-600",
    rating: 5
  },
  {
    name: "Vikram Singh",
    role: "CTO",
    content: "Their technical expertise is top-notch. We were able to scale our platform effortlessly thanks to their robust architecture.",
    image: "/avatars/vikram.jpg",
    initials: "VS",
    color: "bg-blue-100 text-blue-600",
    rating: 5
  }
];

export const TestimonialSection = () => {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  );

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const data = await testimonialService.getTestimonials();
        if (data && data.length > 0) {
          setTestimonials(data);
        } else {
          setTestimonials(staticTestimonials);
        }
      } catch (error) {
        console.error("Failed to fetch testimonials", error);
        setTestimonials(staticTestimonials);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getColor = (index: number) => {
    const colors = [
      "bg-indigo-100 text-indigo-600",
      "bg-emerald-100 text-emerald-600",
      "bg-amber-100 text-amber-600",
      "bg-rose-100 text-rose-600",
      "bg-blue-100 text-blue-600"
    ];
    return colors[index % colors.length];
  };

  return (
    <section className="py-24 bg-slate-50 flex flex-col justify-center">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            What Our Clients Say
          </h2>
          <p className="text-lg text-slate-600">
            Real feedback from real projects. See how we've helped others succeed.
          </p>
        </div>

        <div className="px-8 md:px-12">
          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-64 animate-pulse">
                  <div className="flex gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                      <div className="h-3 w-32 bg-slate-200 rounded" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-slate-200 rounded" />
                    <div className="h-3 w-full bg-slate-200 rounded" />
                    <div className="h-3 w-2/3 bg-slate-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Carousel
              plugins={[plugin.current]}
              className="w-full"
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
              opts={{
                align: "start",
                loop: true,
              }}
            >
              <CarouselContent>
                {testimonials.map((testimonial, index) => (
                  <CarouselItem key={testimonial._id || index} className="md:basis-1/2 lg:basis-1/3 pl-4">
                    <div className="h-full p-1">
                      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col">
                        <div className="flex items-center gap-4 mb-6">
                          {testimonial.image ? (
                            <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0">
                              <Image
                                src={testimonial.image}
                                alt={testimonial.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className={`w-12 h-12 rounded-full ${getColor(index)} flex items-center justify-center font-bold text-lg shrink-0`}>
                              {getInitials(testimonial.name)}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-slate-900">{testimonial.name}</h4>
                            <p className="text-sm text-slate-500">{testimonial.role}{testimonial.company && ` at ${testimonial.company}`}</p>
                          </div>
                        </div>

                        <div className="flex gap-1 mb-4">
                          {[...Array(testimonial.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>

                        <p className="text-slate-600 leading-relaxed text-sm flex-grow">
                          &quot;{testimonial.content}&quot;
                        </p>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden md:flex -left-4 lg:-left-12" />
              <CarouselNext className="hidden md:flex -right-4 lg:-right-12" />
            </Carousel>
          )}
        </div>
      </div>
    </section>
  );
};

