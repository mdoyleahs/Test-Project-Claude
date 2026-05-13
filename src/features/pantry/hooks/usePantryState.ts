
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export const usePantryState = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'both';
  const [showLanguageDialog, setShowLanguageDialog] = useState(true);
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    serviceType: 'food' | 'clothing';
    serviceName: string;
  }>({
    isOpen: false,
    serviceType: 'food',
    serviceName: ''
  });

  const handleLanguageSelect = (selectedLanguage: 'en' | 'es') => {
    setLanguage(selectedLanguage);
    setShowLanguageDialog(false);
  };

  const handleBookAppointment = (serviceType: 'food' | 'clothing', serviceName: string) => {
    setBookingModal({
      isOpen: true,
      serviceType,
      serviceName
    });
  };

  const closeBookingModal = () => {
    setBookingModal(prev => ({ ...prev, isOpen: false }));
  };

  return {
    initialType,
    showLanguageDialog,
    language,
    bookingModal,
    handleLanguageSelect,
    handleBookAppointment,
    closeBookingModal
  };
};
