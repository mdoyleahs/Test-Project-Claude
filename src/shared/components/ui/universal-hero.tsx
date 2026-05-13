import React from 'react';
import { motion } from 'framer-motion';
import { ImagesSlider } from '@/shared/components/ui/images-slider';

interface UniversalHeroProps {
  title?: string;
  description?: string;
  images?: string[];
}

const UniversalHero: React.FC<UniversalHeroProps> = ({ 
  title, 
  description, 
  images = [
    "/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png",
    "/images/372b9e55-975a-43da-8061-5b6591f3bfed.png",
    "/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png"
  ]
}) => {
  return (
    <>
      <link 
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&display=swap" 
        rel="stylesheet" 
      />
      <ImagesSlider className="h-[355px] shadow-[0_8px_16px_rgba(0,0,0,0.1)]" images={images}>
        <motion.div
          initial={{
            opacity: 0,
            y: -80,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          className="z-50 flex flex-col justify-center items-center text-center px-8"
        >
          {title && (
            <motion.h1 className="text-4xl md:text-6xl font-montserrat font-bold mb-6 text-white">
              {title}
            </motion.h1>
          )}
          {description && (
            <motion.p className="text-base md:text-lg max-w-5xl mx-auto font-montserrat text-white">
              {description}
            </motion.p>
          )}
        </motion.div>
      </ImagesSlider>
    </>
  );
};

export default UniversalHero;