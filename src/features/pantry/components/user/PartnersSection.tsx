import React from 'react';

const PartnersSection = () => {
  return (
    <section className="w-full py-12" style={{ backgroundColor: '#005c97' }}>
      <div className="container mx-auto px-4 sm:px-8 lg:px-16 max-w-7xl">
        
        {/* Title */}
        <h2 className="text-xl md:text-2xl font-montserrat font-bold text-center text-white mb-8">
          CHECK OUT OUR PARTNERS
        </h2>
        
        {/* Partner Logos */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-12 lg:gap-16">
          {/* Christ's Light Logo */}
          <div className="flex justify-center">
            <img 
              src="/images/516b292e-984b-4662-8e72-8961ba88594a.png" 
              alt="Christ's Light Co Since 1991" 
              className="h-16 sm:h-20 w-auto object-contain"
            />
          </div>
          
          {/* HyVee Logo */}
          <div className="flex justify-center">
            <img 
              src="/images/963c54b9-9e2b-4dde-9016-3ece91e282b9.png" 
              alt="HyVee" 
              className="h-12 sm:h-16 w-auto object-contain"
            />
          </div>
          
          {/* Harvesters Logo */}
          <div className="flex justify-center">
            <img 
              src="/images/f7ec714e-f231-4a29-980b-b30d63b4bc5b.png" 
              alt="Harvesters Community Food Network" 
              className="h-12 sm:h-16 w-auto object-contain"
            />
          </div>
        </div>
        
      </div>
    </section>
  );
};

export default PartnersSection;
