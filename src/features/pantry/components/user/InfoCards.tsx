
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, Clock, Users, CheckCircle, MapPin } from 'lucide-react';

interface InfoCardsProps {
  translations: any;
}

const InfoCards: React.FC<InfoCardsProps> = ({ translations: t }) => {
  return (
    <section className="bg-gradient-to-b from-primary via-primary to-primary/90 text-white py-12 relative shadow-inner">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/5"></div>
      <div className="absolute inset-x-0 top-0 h-8 shadow-inner bg-gradient-to-b from-black/10 to-transparent"></div>
      <div className="absolute inset-x-0 bottom-0 h-8 shadow-inner bg-gradient-to-t from-black/10 to-transparent"></div>
      <div className="relative container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl text-primary flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                {t.operationHours}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-gray-600">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium">{t.openDays}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{t.openTime}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl text-primary flex items-center">
                <Users className="h-5 w-5 mr-2" />
                {t.quickFacts}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{t.monthlyLimit}</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{t.noIncomeVerification}</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{t.bringId}</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl text-primary flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                {t.appointmentRequired}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-gray-600">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{t.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">{t.entranceNote}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default InfoCards;
