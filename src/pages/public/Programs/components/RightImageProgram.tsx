
import React from 'react';

interface RightImageProgramProps {
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  buttonText?: string;
  buttonUrl?: string;
  backgroundColor?: string;
}

// Right Image Program Component (Text on Left, Image on Right)
const RightImageProgram: React.FC<RightImageProgramProps> = ({ 
  title, 
  description, 
  imageUrl, 
  imageAlt,
  buttonText = "LEARN MORE",
  buttonUrl = "#",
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
                className="w-80 h-80 sm:w-96 sm:h-96 md:w-[420px] md:h-[420px] lg:w-[480px] lg:h-[480px] xl:w-[520px] xl:h-[520px] rounded-lg shadow-lg object-cover"
                style={{ width: '400px', height: '400px' }}
              />
            </div>
          </div>

          {/* Content Section - LEFT */}
          <div className="flex-1 text-center sm:text-left flex flex-col justify-start">
            <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl montserrat-black text-gray-900 mb-4 tracking-wide uppercase">
              {title}
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed mb-6">
              {description}
            </p>
            {buttonText && buttonText.trim() !== "" && (
              <div className="flex justify-center sm:justify-start">
                <a 
                  href={buttonUrl}
                  className="inline-block text-white font-semibold px-6 py-3 rounded text-sm transition-colors duration-300 shadow-lg hover:shadow-xl uppercase tracking-wide"
                  style={{ backgroundColor: '#005c97' }}
                  onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = '#004a7a'}
                  onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = '#005c97'}
                >
                  {buttonText}
                </a>
              </div>
            )}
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

export default RightImageProgram;
