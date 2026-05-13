
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ServiceCardProps {
  title: string;
  description: string;
  imageSrc: string;
  badgeText: string;
  badgeColor: string;
  features: string[];
  isAuthenticated: boolean;
  onBookAppointment: () => void;
  loginText: string;
  registerText: string;
  bookAppointmentText: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  imageSrc,
  badgeText,
  badgeColor,
  features,
  isAuthenticated,
  onBookAppointment,
  loginText,
  registerText,
  bookAppointmentText
}) => {
  return (
    <Card className="hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 hover:border-primary/20 flex flex-col">
      <CardHeader className="pb-4">
        <div className="relative">
          <img 
            src={imageSrc} 
            alt={title} 
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
          <Badge className={`absolute top-4 right-4 ${badgeColor} text-white`}>
            {badgeText}
          </Badge>
        </div>
        <CardTitle className="text-2xl text-primary mb-3">{title}</CardTitle>
        <CardDescription className="text-base text-gray-600 leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 flex-1 flex flex-col">
        <div className="space-y-4 flex-1">
          <div className="space-y-3">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-3 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="flex-1">{feature}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="pt-6 mt-auto">
          {!isAuthenticated ? (
            <div className="space-y-3">
              <Button 
                onClick={onBookAppointment}
                className="w-full bg-primary hover:bg-primary/90 text-lg py-6"
              >
                {bookAppointmentText}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-2">Have an account?</p>
                <div className="flex space-x-2">
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" className="w-full">
                      {loginText}
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button variant="outline" className="w-full">
                      {registerText}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <Button 
              onClick={onBookAppointment}
              className="w-full bg-primary hover:bg-primary/90 text-lg py-6"
            >
              {bookAppointmentText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceCard;
