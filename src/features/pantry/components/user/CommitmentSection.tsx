
import React from 'react';
import RelationalCard from './RelationalCard';
import SpiritualCard from './SpiritualCard';
import PhysicalCard from './PhysicalCard';

const CommitmentSection = () => {
  return (
    <section className="w-full py-16" style={{ backgroundColor: '#f1f1f1', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.1)' }}>
      <div className="container mx-auto px-4 sm:px-8 lg:px-16 max-w-7xl">
        
        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-montserrat font-black text-center text-gray-900 mb-6">
          OUR COMMITMENT IN ACTION
        </h2>
        
        {/* Description */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <p className="text-sm text-gray-700 leading-relaxed font-montserrat">
            Bringing dreams to life means transforming lives and building strong, resilient communities. To do that, we focus our efforts on three core areas—Relational, Physical and Spiritual. By providing a variety of programs, we offer support and resources that address these vital needs, creating the foundation for lasting and meaningful change.
          </p>
        </div>
        
        {/* Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 px-4 sm:px-0">
          <RelationalCard />
          <SpiritualCard />
          <PhysicalCard />
        </div>
        
        {/* Bottom CTA */}
        <div className="text-center">
          <p className="text-sm text-gray-600 font-montserrat">
            Seeking resources? <span className="text-blue-500 underline cursor-pointer">Contact us</span> to learn more.
          </p>
        </div>
        
      </div>
    </section>
  );
};

export default CommitmentSection;
