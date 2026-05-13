import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { RefreshCw, Calendar } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';

const PRESET_AMOUNTS = [10, 25, 50, 100, 500, 1000];
const DEFAULT_AMOUNT = 50;

const FREQUENCIES = [
  { value: 'weekly', label: 'Weekly', description: 'Every week' },
  { value: 'monthly', label: 'Monthly', description: 'Every month' },
  { value: 'quarterly', label: 'Quarterly', description: 'Every 3 months' },
  { value: 'yearly', label: 'Yearly', description: 'Every year' },
];

export function RecurringDonation() {
  const [selectedAmount, setSelectedAmount] = useState<number>(DEFAULT_AMOUNT);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState(false);
  const [frequency, setFrequency] = useState<string>('monthly');
  const [campaign, setCampaign] = useState<string>('general');
  const [notes, setNotes] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setIsCustom(false);
    setCustomAmount('');
  };

  const handleCustomAmount = () => {
    setIsCustom(true);
    setSelectedAmount(0);
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      setSelectedAmount(numValue);
    }
  };

  const getFinalAmount = () => {
    return isCustom ? parseFloat(customAmount) || 0 : selectedAmount;
  };

  const getNextPaymentDate = () => {
    const today = new Date();
    const nextPayment = new Date(today);
    
    switch (frequency) {
      case 'weekly':
        nextPayment.setDate(today.getDate() + 7);
        break;
      case 'monthly':
        nextPayment.setMonth(today.getMonth() + 1);
        break;
      case 'quarterly':
        nextPayment.setMonth(today.getMonth() + 3);
        break;
      case 'yearly':
        nextPayment.setFullYear(today.getFullYear() + 1);
        break;
    }
    
    return nextPayment.toLocaleDateString();
  };

  const calculateYearlyAmount = () => {
    const amount = getFinalAmount();
    switch (frequency) {
      case 'weekly':
        return amount * 52;
      case 'monthly':
        return amount * 12;
      case 'quarterly':
        return amount * 4;
      case 'yearly':
        return amount;
      default:
        return amount * 12;
    }
  };

  const handleSetupRecurring = async () => {
    const amount = getFinalAmount();
    
    if (amount < 1) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a donation amount of at least $1.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // TODO: Integrate with Stripe when ready
      console.log('Recurring donation setup:', {
        amount,
        frequency,
        campaign,
        notes,
      });
      
      toast({
        title: "Payment Integration Pending",
        description: `Recurring donation of $${amount.toFixed(2)} ${frequency} will be set up once Stripe is integrated.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-primary" />
          Set Up Recurring Donation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label className="text-base font-medium">Select Amount</Label>
          <div className="grid grid-cols-3 gap-3 mt-3">
            {PRESET_AMOUNTS.map((amount) => (
              <Button
                key={amount}
                variant={selectedAmount === amount && !isCustom ? "default" : "outline"}
                onClick={() => handleAmountSelect(amount)}
                className="h-12"
              >
                ${amount}
              </Button>
            ))}
          </div>
          <div className="mt-3">
            <Button
              variant={isCustom ? "default" : "outline"}
              onClick={handleCustomAmount}
              className="w-full h-12"
            >
              Custom Amount
            </Button>
            {isCustom && (
              <div className="mt-3">
                <Label htmlFor="custom-recurring-amount">Enter Custom Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="custom-recurring-amount"
                    type="number"
                    placeholder="0.00"
                    value={customAmount}
                    onChange={(e) => handleCustomAmountChange(e.target.value)}
                    className="pl-7"
                    min="1"
                    step="0.01"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="frequency">Giving Frequency</Label>
          <Select value={frequency} onValueChange={setFrequency}>
            <SelectTrigger>
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              {FREQUENCIES.map((freq) => (
                <SelectItem key={freq.value} value={freq.value}>
                  <div>
                    <div className="font-medium">{freq.label}</div>
                    <div className="text-sm text-muted-foreground">{freq.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="recurring-campaign">Donation Purpose</Label>
          <Select value={campaign} onValueChange={setCampaign}>
            <SelectTrigger>
              <SelectValue placeholder="Select campaign" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General Fund</SelectItem>
              <SelectItem value="food-pantry">Food Pantry</SelectItem>
              <SelectItem value="clothing-pantry">Clothing Pantry</SelectItem>
              <SelectItem value="community-programs">Community Programs</SelectItem>
              <SelectItem value="emergency-assistance">Emergency Assistance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="recurring-notes">Notes (Optional)</Label>
          <Textarea
            id="recurring-notes"
            placeholder="Add a personal message or specify how you'd like your donation to be used..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        <div className="bg-muted p-4 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Donation Summary</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Amount per payment:</span>
              <span className="font-medium">${getFinalAmount().toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Frequency:</span>
              <span className="font-medium capitalize">{frequency}</span>
            </div>
            <div className="flex justify-between">
              <span>Next payment:</span>
              <span className="font-medium">{getNextPaymentDate()}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span>Yearly total:</span>
              <span className="font-bold text-primary">${calculateYearlyAmount().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <Button 
          onClick={handleSetupRecurring} 
          disabled={isLoading || getFinalAmount() < 1}
          className="w-full h-12"
          size="lg"
        >
          {isLoading ? "Processing..." : `Set Up $${getFinalAmount().toFixed(2)} ${frequency.charAt(0).toUpperCase() + frequency.slice(1)} Donation`}
        </Button>
      </CardContent>
    </Card>
  );
}