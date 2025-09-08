import OnboardingFlow from '@/components/onboarding/OnboardingFlow';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Complete Your Profile - Labora',
  description: 'Complete your profile to get started with Labora',
};

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
