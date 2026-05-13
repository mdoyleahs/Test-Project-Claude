import React from 'react';

interface BackgroundImageSectionProps {
  title: string;
  description: string;
  backgroundImageUrl: string;
  buttonText: string;
  buttonUrl: string;
}

const BackgroundImageSection: React.FC<BackgroundImageSectionProps> = ({
  title,
  description,
  backgroundImageUrl,
  buttonText,
  buttonUrl
}) => {
  return (
    <div 
      className="py-8 lg:py-12 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${backgroundImageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: '50% 20%',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="responsive-container mx-auto text-center">
        <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl montserrat-black text-white mb-4 tracking-wide uppercase">
          {title}
        </h3>
        <p className="text-sm sm:text-base md:text-lg text-white leading-relaxed mb-4 max-w-3xl mx-auto">
          {description}
        </p>
        <div className="flex justify-center">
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

export default BackgroundImageSection;