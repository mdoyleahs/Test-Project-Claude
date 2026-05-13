
import React from 'react';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Globe, Languages } from 'lucide-react';

interface LanguageDialogProps {
  isOpen: boolean;
  onLanguageSelect: (language: 'en' | 'es') => void;
  translations: any;
}

const LanguageDialog: React.FC<LanguageDialogProps> = ({
  isOpen,
  onLanguageSelect,
  translations
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-gradient-to-b from-white to-gray-50 border-primary/20">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <Globe className="h-8 w-8 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl font-bold text-primary">
            {translations.en.languageDialogTitle}
          </DialogTitle>
          <p className="text-center text-gray-600 mt-2">
            Please select your preferred language
          </p>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-6">
          <Button
            onClick={() => onLanguageSelect('en')}
            className="w-full text-lg py-6 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
            variant="default"
          >
            <Languages className="h-5 w-5 mr-3" />
            {translations.en.english}
          </Button>
          <Button
            onClick={() => onLanguageSelect('es')}
            className="w-full text-lg py-6 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
            variant="default"
          >
            <Languages className="h-5 w-5 mr-3" />
            {translations.es.spanish}
          </Button>
        </div>
        <div className="text-center text-sm text-gray-500 pb-2">
          Kansas City Dream Center
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LanguageDialog;
