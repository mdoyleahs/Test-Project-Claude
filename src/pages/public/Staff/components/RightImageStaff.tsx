import React from 'react';

interface RightImageStaffProps {
  name: string;
  position: string;
  biography: string;
  imageUrl: string;
  imageAlt: string;
  backgroundColor?: string;
}

// Right Image Staff Component (Text on Left, Image on Right)
const RightImageStaff: React.FC<RightImageStaffProps> = ({ 
  name, 
  position, 
  biography, 
  imageUrl, 
  imageAlt,
  backgroundColor = "#f1f1f1" 
}) => {
  return (
    <div 
      className="py-12 lg:py-16 shadow-inner"
      style={{ 
        backgroundColor,
        boxShadow: 'inset 0 4px 8px rgba(0, 0, 0, 0.1), inset 0 -4px 8px rgba(0, 0, 0, 0.1)'
      }}
    >
      <div className="responsive-container mx-auto">
        <div className="flex flex-col sm:flex-row-reverse items-stretch gap-6 lg:gap-8 xl:gap-12">
          
          {/* Photo Section - RIGHT */}
          <div className="flex-shrink-0 flex justify-center sm:justify-start">
            <div className="relative">
              <img
                src={imageUrl}
                alt={imageAlt}
                className="w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-84 lg:h-84 xl:w-88 xl:h-88 rounded-lg shadow-lg object-cover"
                style={{ width: '288px', height: '288px' }}
              />
            </div>
          </div>

          {/* Content Section - LEFT */}
          <div className="flex-1 text-center sm:text-left flex flex-col justify-start">
            <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl montserrat-black text-gray-900 mb-2 tracking-wide">
              {name}
            </h3>
            <h4 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-gray-600 mb-4 tracking-wide">
              {position}
            </h4>
            <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
              {biography}
            </p>
          </div>
        </div>
      </div>
      
      {/* Responsive Padding Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .responsive-container {
            padding-left: 1rem;
            padding-right: 1rem;
          }
          
          @media (min-width: 640px) {
            .responsive-container {
              padding-left: calc(2rem + 8vw);
              padding-right: calc(2rem + 8vw);
            }
          }
          
          @media (min-width: 1024px) {
            .responsive-container {
              padding-left: calc(6rem + 10vw);
              padding-right: calc(6rem + 10vw);
            }
          }
          
          @media (min-width: 1280px) {
            .responsive-container {
              padding-left: calc(8rem + 12vw);
              padding-right: calc(8rem + 12vw);
            }
          }
          
          @media (min-width: 1920px) {
            .responsive-container {
              padding-left: 250px;
              padding-right: 250px;
            }
          }
        `
      }} />
    </div>
  );
};

export default RightImageStaff;