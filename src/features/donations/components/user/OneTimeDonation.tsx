import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Heart } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';

const PRESET_AMOUNTS = [10, 25, 50, 100, 500, 1000];
const DEFAULT_AMOUNT = 50;

export function OneTimeDonation() {
  const [selectedAmount, setSelectedAmount] = useState<number>(DEFAULT_AMOUNT);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState(false);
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

  const handleDonate = async () => {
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
      console.log('One-time donation:', {
        amount,
        campaign,
        notes,
      });
      
      toast({
        title: "Payment Integration Pending",
        description: `One-time donation of $${amount.toFixed(2)} will be processed once Stripe is integrated.`,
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
          <Heart className="h-5 w-5 text-primary" />
          Make a One-Time Donation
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
                <Label htmlFor="custom-amount">Enter Custom Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="custom-amount"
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
          <Label htmlFor="campaign">Donation Purpose</Label>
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
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Add a personal message or specify how you'd like your donation to be used..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-medium">Donation Total:</span>
            <span className="text-2xl font-bold text-primary">
              ${getFinalAmount().toFixed(2)}
            </span>
          </div>
          <Button 
            onClick={handleDonate} 
            disabled={isLoading || getFinalAmount() < 1}
            className="w-full h-12"
            size="lg"
          >
            {isLoading ? "Processing..." : `Donate $${getFinalAmount().toFixed(2)}`}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}