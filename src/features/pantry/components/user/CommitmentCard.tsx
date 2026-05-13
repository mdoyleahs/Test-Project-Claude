
import React from 'react';
import { Button } from '@/shared/components/ui/button';

interface CommitmentCardProps {
  title: string;
  description: string;
  image: string;
  descriptionClassName?: string;
}

const CommitmentCard: React.FC<CommitmentCardProps> = ({ 
  title, 
  description, 
  image, 
  descriptionClassName = '' 
}) => {
  return (
    <div className="relative bg-gray-800 rounded-lg overflow-hidden shadow-lg max-w-sm mx-auto lg:max-w-none" style={{ aspectRatio: '9/16' }}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end p-4 sm:p-6 lg:p-8 text-white text-center">
        {/* Empty space at top */}
        <div className="flex-grow"></div>
        
        {/* Content at bottom */}
        <div className="space-y-3 sm:space-y-4">
          <h3 className="text-lg md:text-xl font-montserrat font-black">
            {title}
          </h3>
          <p className={`text-xs sm:text-sm font-montserrat leading-relaxed ${descriptionClassName}`}>
            {description}
          </p>
          
          {/* CTA Button */}
          <Button 
            className="px-4 sm:px-6 py-2 text-xs sm:text-sm font-montserrat font-bold rounded-md w-full"
            style={{ backgroundColor: '#005c97' }}
          >
            VIEW PROGRAMS
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CommitmentCard;
