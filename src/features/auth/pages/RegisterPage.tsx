
import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Textarea } from '@/shared/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group';
import { useAuth } from '@/app/providers/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/shared/hooks/use-toast';


const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    confirmEmail: '',
    password: '',
    phone: '',
    hasVolunteeredBefore: '',
    dateOfBirth: '',
    gender: '',
    address: {
      street: '',
      addressLine2: '',
      city: '',
      state: '',
      zip: '',
      country: 'United States'
    },
    volunteerAvailability: [] as string[], // Changed from string to string[]
    communicationPreferences: [] as string[],
    emergencyContact: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      relationship: ''
    },
    waiverSignature: '',
    waiverSigned: false
  });

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev] as any,
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleArrayChange = (field: string, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field as keyof typeof prev] as string[], value]
        : (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
    }));
  };

  const handleNext = () => {
    // Basic validation for each step
    if (currentStep === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.confirmEmail || !formData.password || !formData.phone || !formData.hasVolunteeredBefore || !formData.dateOfBirth) {
        toast({
          title: "Missing required fields",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return;
      }
      if (formData.email !== formData.confirmEmail) {
        toast({
          title: "Email mismatch",
          description: "Email and confirm email must match.",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 2) {
      if (!formData.address.street || !formData.address.city || !formData.address.state || !formData.address.zip || !formData.volunteerAvailability || formData.communicationPreferences.length === 0) {
        toast({
          title: "Missing required fields",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStep === 3) {
      if (!formData.emergencyContact.firstName || !formData.emergencyContact.lastName || !formData.emergencyContact.email || !formData.emergencyContact.phone || !formData.emergencyContact.relationship) {
        toast({
          title: "Missing required fields",
          description: "Please fill in all emergency contact information.",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!formData.waiverSigned) {
      toast({
        title: "Waiver required",
        description: "You must accept the waiver to complete registration.",
        variant: "destructive",
      });
      return;
    }

    try {
      const registrationData = {
        ...formData,
        emergencyContact: {
          name: `${formData.emergencyContact.firstName} ${formData.emergencyContact.lastName}`,
          phone: formData.emergencyContact.phone,
          relationship: formData.emergencyContact.relationship
        }
      };

      const success = await register(registrationData);
      if (success) {
        toast({
          title: "Registration successful!",
          description: "Please check your email to confirm your account. Your registration data will be saved after confirmation.",
        });
        // Don't navigate to dashboard immediately since email confirmation is required
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        toast({
          title: "Registration failed",
          description: "Please try again or contact support if the issue persists.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };


  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmEmail">Confirm Email *</Label>
                <Input
                  id="confirmEmail"
                  type="email"
                  value={formData.confirmEmail}
                  onChange={(e) => handleInputChange('confirmEmail', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-base font-medium">Have you volunteered with us in the past? *</Label>
                <RadioGroup 
                  value={formData.hasVolunteeredBefore} 
                  onValueChange={(value) => handleInputChange('hasVolunteeredBefore', value)}
                  className="space-y-2 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="volunteered-yes" />
                    <Label htmlFor="volunteered-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="volunteered-no" />
                    <Label htmlFor="volunteered-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label className="text-base font-medium">Gender</Label>
                <RadioGroup 
                  value={formData.gender} 
                  onValueChange={(value) => handleInputChange('gender', value)}
                  className="space-y-2 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="male" id="male" />
                    <Label htmlFor="male">Male</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="female" id="female" />
                    <Label htmlFor="female">Female</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Address & Volunteer Information</h3>
            
            <div className="space-y-4">
              <h4 className="font-medium">Address</h4>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="street">Street Address *</Label>
                  <Input
                    id="street"
                    value={formData.address.street}
                    onChange={(e) => handleInputChange('address.street', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="addressLine2">Address Line 2</Label>
                  <Input
                    id="addressLine2"
                    value={formData.address.addressLine2}
                    onChange={(e) => handleInputChange('address.addressLine2', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={formData.address.city}
                      onChange={(e) => handleInputChange('address.city', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State / Province / Region *</Label>
                    <Input
                      id="state"
                      value={formData.address.state}
                      onChange={(e) => handleInputChange('address.state', e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="zip">ZIP / Postal Code *</Label>
                    <Input
                      id="zip"
                      value={formData.address.zip}
                      onChange={(e) => handleInputChange('address.zip', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Select value={formData.address.country} onValueChange={(value) => handleInputChange('address.country', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="United States">United States</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Mexico">Mexico</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="volunteerAvailability">How often are you available to volunteer? *</Label>
                <Select value={formData.volunteerAvailability[0] || ''} onValueChange={(value) => handleInputChange('volunteerAvailability', [value])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="bi-weekly">Bi-Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="bi-annually">Bi-Annually</SelectItem>
                    <SelectItem value="annually">Annually</SelectItem>
                    <SelectItem value="not-available">Not Available to Volunteer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Communication Preferences *</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
                  {[
                    { value: 'sms', label: 'SMS' },
                    { value: 'email', label: 'Email' },
                    { value: 'phone', label: 'Phone' }
                  ].map(preference => (
                    <div key={preference.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={preference.value}
                        checked={formData.communicationPreferences.includes(preference.value)}
                        onCheckedChange={(checked) => 
                          handleArrayChange('communicationPreferences', preference.value, checked as boolean)
                        }
                      />
                      <Label htmlFor={preference.value} className="text-sm">
                        {preference.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Emergency Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergencyFirstName">Emergency Contact First Name *</Label>
                <Input
                  id="emergencyFirstName"
                  value={formData.emergencyContact.firstName}
                  onChange={(e) => handleInputChange('emergencyContact.firstName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="emergencyLastName">Emergency Contact Last Name *</Label>
                <Input
                  id="emergencyLastName"
                  value={formData.emergencyContact.lastName}
                  onChange={(e) => handleInputChange('emergencyContact.lastName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="emergencyEmail">Emergency Contact Email *</Label>
                <Input
                  id="emergencyEmail"
                  type="email"
                  value={formData.emergencyContact.email}
                  onChange={(e) => handleInputChange('emergencyContact.email', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">Emergency Contact Phone *</Label>
                <Input
                  id="emergencyPhone"
                  value={formData.emergencyContact.phone}
                  onChange={(e) => handleInputChange('emergencyContact.phone', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="emergencyRelationship">Relationship to Emergency Contact *</Label>
                <Select onValueChange={(value) => handleInputChange('emergencyContact.relationship', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="spouse">Spouse</SelectItem>
                    <SelectItem value="parent">Parent</SelectItem>
                    <SelectItem value="sibling">Sibling</SelectItem>
                    <SelectItem value="child">Child</SelectItem>
                    <SelectItem value="friend">Friend</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Waiver & Agreement</h3>
            <div className="bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto">
              <h4 className="font-medium mb-2">Liability Waiver and Release</h4>
              <p className="text-sm text-gray-700 mb-4">
                I understand that participation in Kansas City Dream Center activities involves certain risks. 
                In consideration of being permitted to participate in these activities, I hereby release, 
                waive, discharge, and covenant not to sue Kansas City Dream Center, its officers, directors, 
                employees, and volunteers from any and all liability, claims, demands, actions, and causes 
                of action whatsoever arising out of or related to any loss, damage, or injury that may be 
                sustained while participating in such activities.
              </p>
              <p className="text-sm text-gray-700 mb-4">
                I acknowledge that I have read this waiver and release, understand that I have given up 
                substantial rights by signing it, and sign it freely and voluntarily without any inducement.
              </p>
              <p className="text-sm text-gray-700">
                This waiver is valid for 12 months from the date of signing.
              </p>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="signature">Digital Signature *</Label>
                <Input
                  id="signature"
                  placeholder="Type your full name as your signature"
                  value={formData.waiverSignature}
                  onChange={(e) => handleInputChange('waiverSignature', e.target.value)}
                  required
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="waiverAccept"
                  checked={formData.waiverSigned}
                  onCheckedChange={(checked) => handleInputChange('waiverSigned', checked)}
                  required
                />
                <Label htmlFor="waiverAccept" className="text-sm">
                  I have read and agree to the terms of this waiver and release *
                </Label>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-primary mb-2">Registration Summary</h4>
              <div className="space-y-1 text-sm">
                <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                <p><strong>Email:</strong> {formData.email}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
                <p><strong>Volunteer Availability:</strong> {formData.volunteerAvailability}</p>
                <p><strong>Communication Preferences:</strong> {formData.communicationPreferences.join(', ')}</p>
                <p><strong>Emergency Contact:</strong> {formData.emergencyContact.firstName} {formData.emergencyContact.lastName}</p>
                
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Registration - Step {currentStep} of 4</CardTitle>
            <CardDescription>
              Join the Kansas City Dream Center community
            </CardDescription>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / 4) * 100}%` }}
              />
            </div>
          </CardHeader>
          <CardContent>
            {renderStep()}
            
            <div className="flex justify-between mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              
              {currentStep < 4 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="bg-primary hover:bg-primary/90"
                >
                  Next
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!formData.waiverSigned}
                >
                  Complete Registration
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
