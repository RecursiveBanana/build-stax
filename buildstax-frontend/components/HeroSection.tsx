import Image from "next/image";

const HeroSection = () => {
  return (
    <div className="relative flex flex-col justify-between min-h-screen bg-hero-gradient p-8 lg:p-12 overflow-hidden">
      {/* Animated wave pattern overlay */}
      <div className="absolute inset-0 hero-wave-pattern bg-hero-glow" />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col h-full justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 relative">
            <Image
              src="/logo/logo-new.webp"
              alt="Buildstax Logo"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <span className="text-xl font-semibold text-white tracking-tight">Buildstax</span>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center space-y-10 text-center mt-32 pt-20">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-sans font-bold leading-tight tracking-tight max-w-4xl">
            <span className="block text-white mb-2">
              Building Tomorrow's
            </span>
            <span className="block text-white/90 mb-2">
              Technology
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent/60">
              Today
            </span>
          </h1>

          <div className="flex items-center justify-center gap-6 text-sm font-medium tracking-[0.2em] text-gray-400 uppercase">
            <span>AI</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>BLOCKCHAIN</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>WEB</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>IOT</span>
          </div>

          <p className="max-w-2xl text-gray-400 text-lg leading-relaxed font-light mx-auto mt-32">
            Join the ecosystem powering the next generation of autonomous systems and decentralized networks. Secure, scalable, and research-driven.
          </p>
        </div>

        <div className="text-sm text-gray-500 text-center">
          © 2026 Buildstax
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
