// Rental Extension Service - Smart pricing recalculation for extended rentals
// Allows renters to extend their rental period with just a click

import { db } from './firebase';
import { doc, getDoc, updateDoc, collection, addDoc } from 'firebase/firestore';
import { getSuggestedPrice } from './mlService';
import { calculateInsurance } from './microInsuranceService';
import { getHonorScore } from './honorScoreService';

export interface RentalExtension {
  id: string;
  bookingId: string;
  originalEndDate: Date;
  newEndDate: Date;
  extensionDays: number;
  
  // Pricing
  originalDailyRate: number;
  newDailyRate: number;
  extensionCost: number;
  discountApplied: number;
  insuranceCost: number;
  platformFee: number;
  totalCost: number;
  
  // Status
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  requestedAt: Date;
  approvedAt?: Date;
  
  // Smart pricing factors
  pricingFactors: {
    volumeDiscount: number;
    loyaltyDiscount: number;
    demandAdjustment: number;
    seasonalAdjustment: number;
  };
}

export interface ExtensionRequest {
  bookingId: string;
  requestedDays: number;
  maxBudget?: number;
  autoApprove?: boolean;
}

// Extension pricing constants
const EXTENSION_PRICING = {
  VOLUME_DISCOUNTS: {
    7: 0.05,   // 5% discount for 7+ day extensions
    14: 0.10,  // 10% discount for 14+ day extensions
    30: 0.15   // 15% discount for 30+ day extensions
  },
  LOYALTY_DISCOUNTS: {
    PLATINUM: 0.15, // 15% discount for Platinum honor score
    GOLD: 0.10,     // 10% discount for Gold
    SILVER: 0.05,   // 5% discount for Silver
    BRONZE: 0,      // No discount
    RESTRICTED: 0   // No discount
  },
  PLATFORM_FEE_RATE: 0.10, // 10% platform fee on extensions
  MAX_EXTENSION_DAYS: 90,   // Maximum extension period
  AUTO_APPROVE_THRESHOLD: 1000 // Auto-approve extensions under ₹1000
};

/**
 * Calculate extension pricing with smart recalculation
 */
export const calculateExtensionPricing = async (
  bookingId: string,
  extensionDays: number
): Promise<{
  originalDailyRate: number;
  newDailyRate: number;
  extensionCost: number;
  discountApplied: number;
  insuranceCost: number;
  platformFee: number;
  totalCost: number;
  pricingFactors: {
    volumeDiscount: number;
    loyaltyDiscount: number;
    demandAdjustment: number;
    seasonalAdjustment: number;
  };
}> => {
  // Get booking details
  const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
  if (!bookingDoc.exists()) {
    throw new Error('Booking not found');
  }
  
  const booking = bookingDoc.data();
  const originalDailyRate = booking.dailyRate;
  const productId = booking.productId;
  const renterId = booking.renterId;
  const productValue = booking.productValue || 1000;
  
  // Get renter's honor score
  const honorScoreData = await getHonorScore(renterId);
  const honorScore = honorScoreData?.currentScore || 100;
  
  // Get smart pricing for current market conditions
  const smartPricing = await getSuggestedPrice({
    category: booking.category || 'other',
    condition: booking.condition || 'good',
    honorScore,
    marketData: {
      avgDailyRate: originalDailyRate,
      demandFactor: 1.0,
      nearbyListings: 5,
      distanceToRenter: 2
    }
  });
  
  let newDailyRate = smartPricing.suggestedPrice;
  
  // Apply volume discount based on extension length
  const volumeDiscount = calculateVolumeDiscount(extensionDays);
  
  // Apply loyalty discount based on honor score
  const loyaltyDiscount = calculateLoyaltyDiscount(honorScore);
  
  // Apply demand and seasonal adjustments from smart pricing
  const demandAdjustment = smartPricing.factors.demandAdjustment / originalDailyRate;
  const seasonalAdjustment = 0; // Could be enhanced with seasonal factors
  
  // Calculate total discount
  const totalDiscountRate = volumeDiscount + loyaltyDiscount;
  const discountedRate = newDailyRate * (1 - totalDiscountRate);
  
  // Calculate costs
  const extensionCost = Math.round(discountedRate * extensionDays);
  const discountApplied = Math.round((newDailyRate - discountedRate) * extensionDays);
  
  // Calculate insurance for extension period
  const insurance = calculateInsurance(
    productValue,
    discountedRate,
    extensionDays,
    honorScore
  );
  const insuranceCost = insurance.premiumAmount;
  
  // Calculate platform fee
  const platformFee = Math.round(extensionCost * EXTENSION_PRICING.PLATFORM_FEE_RATE);
  
  // Total cost
  const totalCost = extensionCost + insuranceCost + platformFee;
  
  return {
    originalDailyRate,
    newDailyRate: Math.round(discountedRate),
    extensionCost,
    discountApplied,
    insuranceCost,
    platformFee,
    totalCost,
    pricingFactors: {
      volumeDiscount,
      loyaltyDiscount,
      demandAdjustment,
      seasonalAdjustment
    }
  };
};

/**
 * Request rental extension
 */
export const requestRentalExtension = async (
  extensionRequest: ExtensionRequest
): Promise<RentalExtension> => {
  const { bookingId, requestedDays, maxBudget, autoApprove } = extensionRequest;
  
  // Validate extension request
  if (requestedDays <= 0 || requestedDays > EXTENSION_PRICING.MAX_EXTENSION_DAYS) {
    throw new Error(`Extension days must be between 1 and ${EXTENSION_PRICING.MAX_EXTENSION_DAYS}`);
  }
  
  // Get booking details
  const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
  if (!bookingDoc.exists()) {
    throw new Error('Booking not found');
  }
  
  const booking = bookingDoc.data();
  const originalEndDate = booking.endDate.toDate();
  const newEndDate = new Date(originalEndDate);
  newEndDate.setDate(newEndDate.getDate() + requestedDays);
  
  // Calculate pricing
  const pricing = await calculateExtensionPricing(bookingId, requestedDays);
  
  // Check budget constraint
  if (maxBudget && pricing.totalCost > maxBudget) {
    throw new Error(`Extension cost (₹${pricing.totalCost}) exceeds maximum budget (₹${maxBudget})`);
  }
  
  // Determine if auto-approval is possible
  const shouldAutoApprove = autoApprove && 
    pricing.totalCost <= EXTENSION_PRICING.AUTO_APPROVE_THRESHOLD;
  
  const extension: RentalExtension = {
    id: `ext_${bookingId}_${Date.now()}`,
    bookingId,
    originalEndDate,
    newEndDate,
    extensionDays: requestedDays,
    ...pricing,
    status: shouldAutoApprove ? 'approved' : 'pending',
    requestedAt: new Date(),
    approvedAt: shouldAutoApprove ? new Date() : undefined
  };
  
  // Save extension request
  await addDoc(collection(db, 'rentalExtensions'), extension);
  
  // If auto-approved, update booking immediately
  if (shouldAutoApprove) {
    await processExtensionApproval(extension.id);
  }
  
  return extension;
};

/**
 * Process extension approval
 */
export const processExtensionApproval = async (extensionId: string): Promise<void> => {
  const extensionDoc = await getDoc(doc(db, 'rentalExtensions', extensionId));
  if (!extensionDoc.exists()) {
    throw new Error('Extension not found');
  }
  
  const extension = extensionDoc.data() as RentalExtension;
  
  // Update booking with new end date and additional cost
  const bookingRef = doc(db, 'bookings', extension.bookingId);
  await updateDoc(bookingRef, {
    endDate: extension.newEndDate,
    totalAmount: extension.totalCost, // Add to existing amount in real implementation
    extensionId: extension.id,
    status: 'extended'
  });
  
  // Update extension status
  await updateDoc(doc(db, 'rentalExtensions', extensionId), {
    status: 'approved',
    approvedAt: new Date()
  });
  
  // Create insurance policy for extension period
  // This would integrate with the micro-insurance service
  console.log('Creating insurance policy for extension:', extension.insuranceCost);
};

/**
 * Reject extension request
 */
export const rejectExtensionRequest = async (
  extensionId: string,
  reason: string
): Promise<void> => {
  await updateDoc(doc(db, 'rentalExtensions', extensionId), {
    status: 'rejected',
    rejectionReason: reason
  });
};

/**
 * Get extension suggestions for a booking
 */
export const getExtensionSuggestions = async (
  bookingId: string
): Promise<{
  recommended: { days: number; cost: number; savings: number }[];
  maxExtension: number;
  currentEndDate: Date;
}> => {
  const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
  if (!bookingDoc.exists()) {
    throw new Error('Booking not found');
  }
  
  const booking = bookingDoc.data();
  const currentEndDate = booking.endDate.toDate();
  
  // Calculate pricing for different extension periods
  const suggestions = [];
  const extensionOptions = [3, 7, 14, 30];
  
  for (const days of extensionOptions) {
    const pricing = await calculateExtensionPricing(bookingId, days);
    const regularCost = pricing.originalDailyRate * days;
    const savings = regularCost - pricing.extensionCost;
    
    suggestions.push({
      days,
      cost: pricing.totalCost,
      savings
    });
  }
  
  return {
    recommended: suggestions,
    maxExtension: EXTENSION_PRICING.MAX_EXTENSION_DAYS,
    currentEndDate
  };
};

/**
 * Calculate volume discount based on extension length
 */
const calculateVolumeDiscount = (days: number): number => {
  if (days >= 30) return EXTENSION_PRICING.VOLUME_DISCOUNTS[30];
  if (days >= 14) return EXTENSION_PRICING.VOLUME_DISCOUNTS[14];
  if (days >= 7) return EXTENSION_PRICING.VOLUME_DISCOUNTS[7];
  return 0;
};

/**
 * Calculate loyalty discount based on honor score
 */
const calculateLoyaltyDiscount = (honorScore: number): number => {
  if (honorScore >= 90) return EXTENSION_PRICING.LOYALTY_DISCOUNTS.PLATINUM;
  if (honorScore >= 80) return EXTENSION_PRICING.LOYALTY_DISCOUNTS.GOLD;
  if (honorScore >= 70) return EXTENSION_PRICING.LOYALTY_DISCOUNTS.SILVER;
  if (honorScore >= 50) return EXTENSION_PRICING.LOYALTY_DISCOUNTS.BRONZE;
  return EXTENSION_PRICING.LOYALTY_DISCOUNTS.RESTRICTED;
};

/**
 * Get rental extensions for a booking
 */
export const getRentalExtensions = async (bookingId: string): Promise<RentalExtension[]> => {
  const extensionsSnapshot = await getDoc(doc(db, 'rentalExtensions', bookingId));
  return extensionsSnapshot.exists() ? [extensionsSnapshot.data() as RentalExtension] : [];
};

/**
 * Get extension statistics
 */
export const getExtensionStats = async (): Promise<{
  totalExtensions: number;
  averageExtensionDays: number;
  averageExtensionValue: number;
  autoApprovalRate: number;
  totalRevenue: number;
}> => {
  // In a real implementation, this would query the extensions collection
  // For now, return mock statistics
  return {
    totalExtensions: 0,
    averageExtensionDays: 0,
    averageExtensionValue: 0,
    autoApprovalRate: 0,
    totalRevenue: 0
  };
};
