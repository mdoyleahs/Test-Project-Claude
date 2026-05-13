
import React from 'react';

interface WaysToGetInvolvedProps {
  sectionTitle?: string;
  volunteerTitle?: string;
  volunteerDescription?: string;
  volunteerButtonText?: string;
  volunteerButtonUrl?: string;
  donateTitle?: string;
  donateDescription?: string;
  donateButtonText?: string;
  donateButtonUrl?: string;
  backgroundColor?: string;
  buttonColor?: string;
  minHeight?: string;
}

/**
 * WaysToGetInvolved Component
 * 
 * A full-width section component featuring two call-to-action cards for volunteer 
 * and donation opportunities. Designed to be placed above the footer with a 
 * minimum height constraint. Features responsive design with cards stacking on 
 * mobile and side-by-side on larger screens.
 */
const WaysToGetInvolved: React.FC<WaysToGetInvolvedProps> = ({
  sectionTitle = "WAYS TO GET INVOLVED",
  volunteerTitle = "Volunteer",
  volunteerDescription = "Join us by volunteering your time and skills. From assisting at our food and clothing pantries to engaging in community outreach, your involvement helps us make a lasting impact in Kansas City.",
  volunteerButtonText = "VOLUNTEER",
  volunteerButtonUrl = "/volunteer",
  donateTitle = "Give Financially", 
  donateDescription = "Your monetary donation allows us to continue our vital programs and services. Every dollar goes directly toward making a lasting impact on the lives of those we serve.",
  donateButtonText = "DONATE",
  donateButtonUrl = "/donations",
  backgroundColor = "#FFFFFF",
  buttonColor = "#005c97",
  minHeight = "300px"
}) => {
  return (
    <div 
      className="w-full flex flex-col justify-center items-center"
      style={{ 
        minHeight: minHeight,
        backgroundColor: backgroundColor 
      }}
    >
      {/* Section Title */}
      <div className="w-full flex justify-center items-center py-6">
        <h2 
          className="text-xl md:text-2xl font-black tracking-wide text-gray-800"
          style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: '900' }}
        >
          {sectionTitle}
        </h2>
      </div>
      
      {/* Cards Container */}
      <div className="w-full flex justify-center items-center px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-12 max-w-4xl w-full">
          
          {/* Volunteer Section */}
          <div className="flex-1 flex flex-col items-center">
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 border-b-4 border-b-[#005c97] p-6 text-center w-full h-full hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <h3 
                className="text-lg font-black text-gray-800 mb-3 tracking-wide"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: '900' }}
              >
                {volunteerTitle}
              </h3>
              <p className="text-gray-600 text-xs leading-relaxed mb-4">
                {volunteerDescription}
              </p>
            </div>
            <a 
              href={volunteerButtonUrl}
              className="text-white font-semibold px-4 py-2 rounded uppercase tracking-wide text-xs hover:shadow-lg transition-shadow duration-300 mt-4 inline-block"
              style={{ backgroundColor: buttonColor }}
            >
              {volunteerButtonText}
            </a>
          </div>

          {/* Give Financially Section */}
          <div className="flex-1 flex flex-col items-center">
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 border-b-4 border-b-[#005c97] p-6 text-center w-full h-full hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <h3 
                className="text-lg font-black text-gray-800 mb-3 tracking-wide"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: '900' }}
              >
                {donateTitle}
              </h3>
              <p className="text-gray-600 text-xs leading-relaxed mb-4">
                {donateDescription}
              </p>
            </div>
            <a 
              href={donateButtonUrl}
              className="text-white font-semibold px-4 py-2 rounded uppercase tracking-wide text-xs hover:shadow-lg transition-shadow duration-300 mt-4 inline-block"
              style={{ backgroundColor: buttonColor }}
            >
              {donateButtonText}
            </a>
          </div>

        </div>
      </div>
    </div>
  );
};

export default WaysToGetInvolved;
