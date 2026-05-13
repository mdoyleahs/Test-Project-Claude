
import React from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { useOrganizationSettings } from '@/shared/hooks/useOrganizationSettings';

const Footer = () => {
  const { settings, loading } = useOrganizationSettings();

  // Show loading skeleton or fallback to defaults while loading
  const displayName = settings?.name || 'KC Dream Center';
  const displayStreet = settings?.address_street || '1500 Central Avenue';
  const displayLine2 = settings?.address_line_2;
  const displayCity = settings?.address_city || 'Kansas City';
  const displayState = settings?.address_state || 'KS';
  const displayZip = settings?.address_zip || '66102';
  const displayEmail = settings?.email || 'info@kcdreamcenter.org';
  const displayPhone = settings?.phone || '(913) 735-5337';

  return (
    <footer className="text-white py-16" style={{ backgroundColor: '#333333' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column - Logo and Contact */}
          <div className="space-y-6">
            {/* Logo */}
            <div className="mb-6">
              <img
                src="/images/5ac60ba9-0444-423c-b5a9-beaf56b2f75b.png"
                alt={`${displayName} Logo`}
                className="h-[30px] w-auto"
              />
            </div>

            {/* Contact Information */}
            <div className="space-y-3 text-sm">
              {loading ? (
                // Loading skeleton
                <>
                  <div className="h-4 bg-gray-600 rounded w-48 animate-pulse"></div>
                  <div className="h-4 bg-gray-600 rounded w-40 animate-pulse"></div>
                  <div className="h-4 bg-gray-600 rounded w-52 animate-pulse"></div>
                  <div className="h-4 bg-gray-600 rounded w-44 animate-pulse"></div>
                </>
              ) : (
                <>
                  <div>
                    <p>{displayStreet}</p>
                    {displayLine2 && <p>{displayLine2}</p>}
                    <p>{displayCity}, {displayState} {displayZip}</p>
                  </div>

                  <div>
                    <p>
                      <span className="text-gray-300">Email:</span>{' '}
                      <a
                        href={`mailto:${displayEmail}`}
                        className="text-white hover:text-blue-400 transition-colors"
                      >
                        {displayEmail}
                      </a>
                    </p>
                  </div>

                  <div>
                    <p>
                      <span className="text-gray-300">General Office:</span>{' '}
                      <a
                        href={`tel:${displayPhone.replace(/\D/g, '')}`}
                        className="text-white hover:text-blue-400 transition-colors"
                      >
                        {displayPhone}
                      </a>
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Center Column - Certification Badge */}
          <div className="flex justify-center items-start">
            <img
              src="/images/947d4a48-d4ec-4f88-9a77-9c23e2d9a7c5.png"
              alt="Platinum Transparency 2024 - Candid"
              className="w-auto h-48"
            />
          </div>

          {/* Right Column - Newsletter Signup */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-center lg:text-left">
                SUBSCRIBE AND STAY UP TO DATE!
              </h3>
            </div>

            <div className="space-y-4">
              <Input
                type="text"
                placeholder="First Name"
                className="bg-white text-gray-800 border-gray-300"
              />
              <Input
                type="email"
                placeholder="Email"
                className="bg-white text-gray-800 border-gray-300"
              />
              <Button
                className="w-full text-white font-semibold hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#005c97' }}
              >
                SUBSCRIBE
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
