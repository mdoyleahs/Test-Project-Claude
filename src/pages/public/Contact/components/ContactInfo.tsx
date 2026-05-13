import React from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const ContactInfo: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h2>
      
      <div className="space-y-6">
        {/* Address */}
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <MapPin className="h-6 w-6 text-primary mt-1" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Our Location</h3>
            <p className="text-gray-600 leading-relaxed">
              123 Community Service Drive<br />
              Suite 100<br />
              Helping Hands City, HC 12345<br />
              United States
            </p>
          </div>
        </div>

        {/* Phone */}
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <Phone className="h-6 w-6 text-primary mt-1" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Phone Number</h3>
            <p className="text-gray-600">
              <a href="tel:+1234567890" className="hover:text-primary transition-colors">
                (123) 456-7890
              </a>
            </p>
          </div>
        </div>

        {/* Email */}
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <Mail className="h-6 w-6 text-primary mt-1" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Email Address</h3>
            <p className="text-gray-600">
              <a href="mailto:contact@example.org" className="hover:text-primary transition-colors">
                contact@example.org
              </a>
            </p>
          </div>
        </div>

        {/* Office Hours */}
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <Clock className="h-6 w-6 text-primary mt-1" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Office Hours</h3>
            <div className="text-gray-600 space-y-1">
              <p>Monday - Friday: 9:00 AM - 5:00 PM</p>
              <p>Saturday: 10:00 AM - 2:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-blue-50 rounded-lg p-4 mt-6">
          <h4 className="font-semibold text-blue-900 mb-2">Need Immediate Assistance?</h4>
          <p className="text-blue-800 text-sm">
            For urgent matters outside of office hours, please call our emergency line at{' '}
            <a href="tel:+1234567899" className="font-semibold hover:underline">
              (123) 456-7899
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;