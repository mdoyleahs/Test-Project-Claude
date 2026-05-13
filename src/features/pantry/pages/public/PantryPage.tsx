
import React from 'react';
import LanguageDialog from '../../components/user/LanguageDialog';
import PantryContent from '../../components/user/PantryContent';
import { pantryTranslations } from '../../components/user/PantryTranslations';
import { usePantryState } from '../../hooks/usePantryState';

const PantryPage = () => {
  const {
    showLanguageDialog,
    language,
    bookingModal,
    handleLanguageSelect,
    handleBookAppointment,
    closeBookingModal
  } = usePantryState();

  const t = pantryTranslations[language];

  if (showLanguageDialog) {
    return (
      <LanguageDialog
        isOpen={showLanguageDialog}
        onLanguageSelect={handleLanguageSelect}
        translations={pantryTranslations}
      />
    );
  }

  return (
    <PantryContent
      translations={t}
      bookingModal={bookingModal}
      onBookAppointment={handleBookAppointment}
      onCloseBookingModal={closeBookingModal}
    />
  );
};

export default PantryPage;
