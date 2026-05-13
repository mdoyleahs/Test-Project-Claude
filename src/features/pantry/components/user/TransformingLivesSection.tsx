
import React from 'react';
import { Button } from '@/shared/components/ui/button';

const TransformingLivesSection = () => {
  return (
    <section className="w-full py-16 bg-gray-50">
      <div className="container mx-auto px-8 max-w-6xl">
        
        {/* Title */}
        <h2 className="text-3xl md:text-4xl font-montserrat font-black text-center text-gray-900 mb-12">
          TRANSFORMING LIVES
        </h2>
        
        {/* Video Placeholder */}
        <div className="mb-12">
          <div className="relative w-full max-w-4xl mx-auto bg-gray-200 rounded-lg overflow-hidden shadow-lg" style={{ aspectRatio: '16/9' }}>
            <div className="absolute inset-0 flex items-center justify-center bg-gray-300">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg">
                <div className="w-0 h-0 border-l-[16px] border-l-gray-600 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent ml-1"></div>
              </div>
            </div>
            {/* Placeholder for future video */}
            <img 
              src="/images/e44a2285-ddc4-4783-994c-f76e5bf23d43.png" 
              alt="Transforming Lives Video" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        
        {/* Mission and Vision */}
        <div className="text-center max-w-4xl mx-auto mb-8">
          <h3 className="text-xl md:text-2xl font-montserrat font-black font-bold text-gray-900 mb-6">
            MISSION AND VISION
          </h3>
          <p className="text-base text-gray-700 leading-relaxed font-montserrat">
            We are committed to building long-lasting relationships to transform lives and create new beginnings. Our vision is to work toward ending homelessness, human trafficking, and hunger.
          </p>
        </div>
        
        {/* CTA Button */}
        <div className="text-center">
          <Button 
            className="px-8 py-3 text-sm font-montserrat font-bold rounded-md"
            style={{ backgroundColor: '#005c97' }}
          >
            LEARN MORE
          </Button>
        </div>
        
      </div>
    </section>
  );
};

export default TransformingLivesSection;
