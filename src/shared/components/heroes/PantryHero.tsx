import React from 'react';
import UniversalHero from '@/shared/components/ui/universal-hero';

interface PantryHeroProps {
  title: string;
  description: string;
}

const PantryHero: React.FC<PantryHeroProps> = ({ title, description }) => {
  return (
    <UniversalHero 
      title={title}
      description={description}
      images={[
        "/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png",
        "/images/372b9e55-975a-43da-8061-5b6591f3bfed.png",
        "/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png"
      ]}
    />
  );
};

export default PantryHero;