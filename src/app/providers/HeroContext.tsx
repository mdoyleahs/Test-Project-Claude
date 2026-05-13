
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface HeroContent {
  title: string;
  description: string;
  image: string;
}

interface HeroContextType {
  heroContent: Record<string, HeroContent>;
  updateHeroContent: (page: string, content: HeroContent) => void;
  getHeroContent: (page: string) => HeroContent;
}

const defaultHeroContent: Record<string, HeroContent> = {
  home: {
    title: 'Welcome to Kansas City Dream Center',
    description: 'Empowering our community through food assistance, clothing distribution, and volunteer opportunities. Together, we\'re building hope and creating lasting change.',
    image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
  },
  'food-pantry': {
    title: 'Food Pantry Services',
    description: 'Access fresh groceries and essential food items for your family. Our food pantry provides nutritious options to help sustain your household.',
    image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
  },
  'clothing-pantry': {
    title: 'Clothing Pantry',
    description: 'Find quality clothing for all ages and seasons. Our clothing pantry offers a variety of options to meet your family\'s needs.',
    image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
  },
  'volunteer-opportunities': {
    title: 'Volunteer Opportunities',
    description: 'Join our community and make a difference through service. Discover meaningful ways to contribute and help others in need.',
    image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
  },
  pantry: {
    title: 'Pantry Services',
    description: 'Comprehensive support services including food and clothing assistance for families in need.',
    image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
  }
};

const HeroContext = createContext<HeroContextType | undefined>(undefined);

export const HeroProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [heroContent, setHeroContent] = useState<Record<string, HeroContent>>(defaultHeroContent);

  const updateHeroContent = (page: string, content: HeroContent) => {
    setHeroContent(prev => ({
      ...prev,
      [page]: content
    }));
  };

  const getHeroContent = (page: string): HeroContent => {
    return heroContent[page] || defaultHeroContent.home;
  };

  return (
    <HeroContext.Provider value={{ heroContent, updateHeroContent, getHeroContent }}>
      {children}
    </HeroContext.Provider>
  );
};

export const useHero = () => {
  const context = useContext(HeroContext);
  if (context === undefined) {
    throw new Error('useHero must be used within a HeroProvider');
  }
  return context;
};
