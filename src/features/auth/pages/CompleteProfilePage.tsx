import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthContext';
import { authAPI } from '@/shared/lib/api-client';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { toast } from '@/shared/hooks/use-toast';
import { Loader2, Calendar, Phone, Mail, User, MapPin, Globe, Heart, Bell } from 'lucide-react';

const CompleteProfilePage = () => {
  const navigate = useNavigate();
  const { user, profileComplete, checkProfileCompletion } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    // Personal Information
    dateOfBirth: '',
    gender: '',
    preferredLanguage: 'english',

    // Contact
    phone: '',

    // Address
    street: '',
    line_2: '',
    city: '',
    state: '',
    zip: '',
    country: 'USA',

    // Emergency Contact
    emergencyFirstName: '',
    emergencyLastName: '',
    emergencyPhone: '',
    emergencyEmail: '',
    emergencyRelationship: 'spouse',
    emergencyOtherDescription: '',
    emergencyGender: '',

    // Volunteer Information
    volunteerAvailability: 'daily',
    daysAvailable: [] as string[],

    // Communication Preferences
    emailEnabled: true,
    smsEnabled: false,
    phoneEnabled: false,
    newsletterEnabled: false
  });

  useEffect(() => {
    // Use the profileComplete value from AuthContext instead of making another API call
    console.log('[CompleteProfilePage] Profile complete from context:', profileComplete);

    if (profileComplete) {
      console.log('[CompleteProfilePage] Profile is complete, redirecting to dashboard');
      navigate('/dashboard');
      return;
    }

    if (user) {
      setFormData(prev => ({
        ...prev,
        // Phone comes from the persons table (via profile.person_id)
        phone: user.profile?.person?.phone || '',

        // Address comes from addresses table (via profile.address_id)
        street: user.profile?.address?.street || '',
        city: user.profile?.address?.city || '',
        state: user.profile?.address?.state || '',
        zip: user.profile?.address?.zip || '',

        // Date of birth and gender come from persons table
        dateOfBirth: user.profile?.person?.date_of_birth || '',
        gender: user.profile?.person?.gender || '',

        // Preferred language comes from profiles table
        preferredLanguage: user.profile?.preferred_language || 'english'
      }));
    }

    setIsLoading(false);
  }, [profileComplete, navigate, user]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      daysAvailable: prev.daysAvailable.includes(day)
        ? prev.daysAvailable.filter(d => d !== day)
        : [...prev.daysAvailable, day]
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1: // Personal Information
        if (!formData.dateOfBirth || !formData.gender || !formData.phone) {
          toast({
            title: "Missing Information",
            description: "Please fill in all required personal information.",
            variant: "destructive",
          });
          return false;
        }
        break;
      case 2: // Address
        if (!formData.street || !formData.city || !formData.state || !formData.zip) {
          toast({
            title: "Missing Information",
            description: "Please fill in all required address fields.",
            variant: "destructive",
          });
          return false;
        }
        break;
      case 3: // Emergency Contact
        if (!formData.emergencyFirstName || !formData.emergencyLastName || !formData.emergencyPhone || !formData.emergencyRelationship) {
          toast({
            title: "Missing Information",
            description: "Please fill in all required emergency contact fields.",
            variant: "destructive",
          });
          return false;
        }
        // Check if relationship is 'other' and description is missing
        if (formData.emergencyRelationship === 'other' && !formData.emergencyOtherDescription.trim()) {
          toast({
            title: "Missing Information",
            description: "Please describe the relationship when selecting 'Other'.",
            variant: "destructive",
          });
          return false;
        }
        // Check if emergency contact email is same as user's email
        if (formData.emergencyEmail && formData.emergencyEmail.toLowerCase() === user?.email?.toLowerCase()) {
          toast({
            title: "Invalid Emergency Contact",
            description: "Emergency contact email cannot be the same as your email address.",
            variant: "destructive",
          });
          return false;
        }
        break;
      case 4: // Volunteer & Communication Preferences
        if (!formData.volunteerAvailability) {
          toast({
            title: "Missing Information",
            description: "Please select your volunteer availability.",
            variant: "destructive",
          });
          return false;
        }
        // If volunteer availability is not 'never', days must be selected
        if (formData.volunteerAvailability !== 'never' && formData.daysAvailable.length === 0) {
          toast({
            title: "Missing Information",
            description: "Please select at least one day you're available for volunteering.",
            variant: "destructive",
          });
          return false;
        }
        // At least one communication preference must be selected
        if (!formData.emailEnabled && !formData.smsEnabled && !formData.phoneEnabled && !formData.newsletterEnabled) {
          toast({
            title: "Missing Information",
            description: "Please select at least one communication preference.",
            variant: "destructive",
          });
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      return;
    }

    // Only submit to API on the final step
    if (currentStep < totalSteps) {
      handleNext();
      return;
    }

    setIsSubmitting(true);

    try {
      // Update profile with all the provided information
      await authAPI.updateProfile({
        // Personal Information
        date_of_birth: formData.dateOfBirth,
        gender: formData.gender,
        phone: formData.phone,
        preferred_language: formData.preferredLanguage,

        // Address
        address: {
          street: formData.street,
          line_2: formData.line_2,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country
        },

        // Emergency Contact
        emergency_contact: {
          first_name: formData.emergencyFirstName,
          last_name: formData.emergencyLastName,
          phone: formData.emergencyPhone,
          email: formData.emergencyEmail,
          relationship: formData.emergencyRelationship,
          other_relationship_description: formData.emergencyRelationship === 'other' ? formData.emergencyOtherDescription : null,
          gender: formData.emergencyGender || null
        },

        // Volunteer Information
        volunteer_availability: formData.volunteerAvailability,
        // Only send days_available if volunteer availability is not 'never'
        ...(formData.volunteerAvailability !== 'never' && { days_available: formData.daysAvailable }),

        // Communication Preferences
        communication_preferences: {
          email_enabled: formData.emailEnabled,
          sms_enabled: formData.smsEnabled,
          phone_enabled: formData.phoneEnabled,
          newsletter_enabled: formData.newsletterEnabled
        }
      });

      // Mark profile as complete
      await authAPI.markProfileComplete();

      toast({
        title: "Profile Completed!",
        description: "Your profile has been successfully updated.",
      });

      // Update auth context and redirect
      await checkProfileCompletion();
      navigate('/dashboard');
    } catch (error: any) {
      console.error('[CompleteProfilePage] Error updating profile:', error);
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
            <CardDescription>
              Step {currentStep} of {totalSteps} - Please provide the following information to complete your profile
            </CardDescription>
            <div className="flex gap-2 mt-4">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`flex-1 h-2 rounded-full ${step <= currentStep ? 'bg-primary' : 'bg-gray-200'
                    }`}
                />
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Personal Information</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                          required
                          disabled={isSubmitting}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="gender">Gender *</Label>
                      <Select
                        value={formData.gender}
                        onValueChange={(value) => handleInputChange('gender', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id="gender">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          placeholder="(555) 123-4567"
                          required
                          disabled={isSubmitting}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="preferredLanguage">Preferred Language *</Label>
                      <Select
                        value={formData.preferredLanguage}
                        onValueChange={(value) => handleInputChange('preferredLanguage', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id="preferredLanguage">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="english">English</SelectItem>
                          <SelectItem value="spanish">Spanish</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Address Information */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Address Information</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="street">Street Address *</Label>
                      <Input
                        id="street"
                        type="text"
                        value={formData.street}
                        onChange={(e) => handleInputChange('street', e.target.value)}
                        placeholder="123 Main St"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <Label htmlFor="line_2">Apartment, Suite, etc. (Optional)</Label>
                      <Input
                        id="line_2"
                        type="text"
                        value={formData.line_2}
                        onChange={(e) => handleInputChange('line_2', e.target.value)}
                        placeholder="Apt 4B"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          type="text"
                          value={formData.city}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          placeholder="Kansas City"
                          required
                          disabled={isSubmitting}
                        />
                      </div>

                      <div>
                        <Label htmlFor="state">State *</Label>
                        <Input
                          id="state"
                          type="text"
                          value={formData.state}
                          onChange={(e) => handleInputChange('state', e.target.value.toUpperCase())}
                          placeholder="MO"
                          maxLength={2}
                          required
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="zip">ZIP Code *</Label>
                        <Input
                          id="zip"
                          type="text"
                          value={formData.zip}
                          onChange={(e) => handleInputChange('zip', e.target.value)}
                          placeholder="64111"
                          maxLength={10}
                          required
                          disabled={isSubmitting}
                        />
                      </div>

                      <div>
                        <Label htmlFor="country">Country</Label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="country"
                            type="text"
                            value={formData.country}
                            disabled
                            className="bg-gray-50 pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Emergency Contact */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Heart className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Emergency Contact</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="emergencyFirstName">First Name *</Label>
                      <Input
                        id="emergencyFirstName"
                        type="text"
                        value={formData.emergencyFirstName}
                        onChange={(e) => handleInputChange('emergencyFirstName', e.target.value)}
                        placeholder="Jane"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <Label htmlFor="emergencyLastName">Last Name *</Label>
                      <Input
                        id="emergencyLastName"
                        type="text"
                        value={formData.emergencyLastName}
                        onChange={(e) => handleInputChange('emergencyLastName', e.target.value)}
                        placeholder="Doe"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <Label htmlFor="emergencyPhone">Phone Number *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="emergencyPhone"
                          type="tel"
                          value={formData.emergencyPhone}
                          onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                          placeholder="(555) 987-6543"
                          required
                          disabled={isSubmitting}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="emergencyEmail">Email (Optional)</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="emergencyEmail"
                          type="email"
                          value={formData.emergencyEmail}
                          onChange={(e) => handleInputChange('emergencyEmail', e.target.value)}
                          placeholder="jane.doe@example.com"
                          disabled={isSubmitting}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="emergencyRelationship">Relationship *</Label>
                      <Select
                        value={formData.emergencyRelationship}
                        onValueChange={(value) => handleInputChange('emergencyRelationship', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id="emergencyRelationship">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="spouse">Spouse</SelectItem>
                          <SelectItem value="sibling">Sibling</SelectItem>
                          <SelectItem value="child">Child</SelectItem>
                          <SelectItem value="friend">Friend</SelectItem>
                          <SelectItem value="aunt">Aunt</SelectItem>
                          <SelectItem value="uncle">Uncle</SelectItem>
                          <SelectItem value="mother">Mother</SelectItem>
                          <SelectItem value="father">Father</SelectItem>
                          <SelectItem value="pastor">Pastor</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="emergencyGender">Gender (Optional)</Label>
                      <Select
                        value={formData.emergencyGender}
                        onValueChange={(value) => handleInputChange('emergencyGender', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id="emergencyGender">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Show description field when 'other' is selected */}
                  {formData.emergencyRelationship === 'other' && (
                    <div className="mt-4">
                      <Label htmlFor="emergencyOtherDescription">Describe Relationship *</Label>
                      <Input
                        id="emergencyOtherDescription"
                        type="text"
                        value={formData.emergencyOtherDescription}
                        onChange={(e) => handleInputChange('emergencyOtherDescription', e.target.value)}
                        placeholder="e.g., Family Friend, Neighbor, Coworker"
                        required={formData.emergencyRelationship === 'other'}
                        disabled={isSubmitting}
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Please describe how this person is related to you
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Volunteer & Communication Preferences */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Bell className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Volunteer & Communication Preferences</h3>
                  </div>

                  <div className="space-y-4">
                    {/* Volunteer Availability */}
                    <div>
                      <Label htmlFor="volunteerAvailability">Volunteer Availability</Label>
                      <Select
                        value={formData.volunteerAvailability}
                        onValueChange={(value) => handleInputChange('volunteerAvailability', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id="volunteerAvailability">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="never">Never</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Days Available */}
                    {formData.volunteerAvailability && formData.volunteerAvailability !== 'never' && (
                      <div>
                        <Label>Days Available for Volunteering</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                          {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                            <div key={day} className="flex items-center space-x-2">
                              <Checkbox
                                id={day}
                                checked={formData.daysAvailable.includes(day)}
                                onCheckedChange={() => handleDayToggle(day)}
                                disabled={isSubmitting}
                              />
                              <Label
                                htmlFor={day}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                              >
                                {day}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Communication Preferences */}
                    <div>
                      <Label>Communication Preferences</Label>
                      <p className="text-sm text-gray-500 mb-3">How would you like us to contact you?</p>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="emailEnabled"
                            checked={formData.emailEnabled}
                            onCheckedChange={(checked) => handleInputChange('emailEnabled', checked)}
                            disabled={isSubmitting}
                          />
                          <Label htmlFor="emailEnabled">
                            Email notifications
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="smsEnabled"
                            checked={formData.smsEnabled}
                            onCheckedChange={(checked) => handleInputChange('smsEnabled', checked)}
                            disabled={isSubmitting}
                          />
                          <Label htmlFor="smsEnabled">
                            SMS/Text messages
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="phoneEnabled"
                            checked={formData.phoneEnabled}
                            onCheckedChange={(checked) => handleInputChange('phoneEnabled', checked)}
                            disabled={isSubmitting}
                          />
                          <Label htmlFor="phoneEnabled">
                            Phone calls
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="newsletterEnabled"
                            checked={formData.newsletterEnabled}
                            onCheckedChange={(checked) => handleInputChange('newsletterEnabled', checked)}
                            disabled={isSubmitting}
                          />
                          <Label htmlFor="newsletterEnabled">
                            Newsletter updates
                          </Label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1 || isSubmitting}
                >
                  Previous
                </Button>

                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={isSubmitting}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Complete Profile'
                    )}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Why we need this information:</strong> Your information helps us serve you better and ensures
            your safety during events. We use this data to match you with appropriate volunteer opportunities and
            keep you informed about activities that interest you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfilePage;