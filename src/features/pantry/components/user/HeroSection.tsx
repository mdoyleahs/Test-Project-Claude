
import React, { useEffect, useState } from 'react';

interface HeroSectionProps {
  title: string;
  description: string;
  backgroundImage?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({ title, description, backgroundImage = '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png' }) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <link 
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&display=swap" 
        rel="stylesheet" 
      />
      <section className="relative bg-gradient-to-r from-gray-900 to-gray-700 text-white py-20 min-h-[275px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${backgroundImage})`,
            transform: `translateY(${scrollY * 0.5}px)`
          }}
        ></div>
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="relative container mx-auto px-8 text-center flex items-center justify-center min-h-[235px]">
          <div>
            {title && <h1 className="text-4xl md:text-6xl font-montserrat font-bold mb-6">{title}</h1>}
            {description && (
              <p className="text-base md:text-lg max-w-5xl mx-auto font-montserrat">
                {description}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default HeroSection;
