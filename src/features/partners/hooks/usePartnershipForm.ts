/**
 * React Hook for Partnership Application Form
 * Handles partnership application submission and form state
 */

import {
  useMutation,
  type UseMutationOptions
} from '@tanstack/react-query';
import { partnerRepository } from '../data/repo.current';
import type { PartnerFormData } from '../types';
import { RepositoryError } from '../data/repo.interface';
import { useState } from 'react';
import { useToast } from '@/shared/hooks/use-toast';

export function usePartnershipForm() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<PartnerFormData>>({
    name: '',
    description: '',
    website: '',
    partnerType: undefined,
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    notes: '',
    isActive: false,
  });

  const submitMutation = useMutation({
    mutationFn: (data: PartnerFormData) =>
      partnerRepository.submitPartnershipApplication(data),
    onSuccess: (result) => {
      toast({
        title: "Application Submitted!",
        description: result.message,
      });
      resetForm();
      setIsOpen(false);
    },
    onError: (error: RepositoryError) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit partnership application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      website: '',
      partnerType: undefined,
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      notes: '',
      isActive: false,
    });
  };

  const updateField = <K extends keyof PartnerFormData>(
    field: K,
    value: PartnerFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const submitForm = () => {
    // Basic validation
    if (!formData.name || !formData.contactEmail || !formData.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields: Organization Name, Description, and Contact Email.",
        variant: "destructive",
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    submitMutation.mutate(formData as PartnerFormData);
  };

  return {
    isOpen,
    setIsOpen,
    formData,
    updateField,
    submitForm,
    resetForm,
    isSubmitting: submitMutation.isPending,
    error: submitMutation.error,
  };
}

export function useSubmitPartnershipApplication(
  options?: UseMutationOptions<
    { success: boolean; message: string },
    RepositoryError,
    PartnerFormData
  >
) {
  return useMutation({
    mutationFn: (data: PartnerFormData) =>
      partnerRepository.submitPartnershipApplication(data),
    ...options
  });
}