// Automated Fine and Claim Resolution System
// Handles damage detection, fine calculation, and automatic payouts

import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, increment } from 'firebase/firestore';
import { updateHonorScoreOnRentalComplete, updateHonorScoreOnReview } from './honorScoreService';
import { fileInsuranceClaim, processInsurancePayout, type InsurancePolicy } from './microInsuranceService';
import { type ComparisonResult, type DamageRegion } from './conditionAnalyzer';

export interface FineResolution {
  id: string;
  bookingId: string;
  productId: string;
  renterId: string;
  lenderId: string;
  
  // Damage Assessment
  damageAssessment: {
    comparisonResult: ComparisonResult;
    aiConfidence: number;
    damageRegions: DamageRegion[];
    totalDamageScore: number;
  };
  
  // Fine Calculation
  fineCalculation: {
    baseFine: number;
    severityMultiplier: number;
    honorScoreAdjustment: number;
    insuranceCoverage: number;
    finalFineAmount: number;
    renterPays: number;
    lenderReceives: number;
    platformFee: number;
  };
  
  // Resolution Status
  status: 'pending' | 'auto_approved' | 'manual_review' | 'resolved' | 'disputed';
  autoApproved: boolean;
  resolvedAt?: Date;
  
  // Payment Information
  paymentStatus: 'pending' | 'processed' | 'failed' | 'refunded';
  transactionIds: string[];
  
  // Dispute Information
  dispute?: {
    initiatedBy: 'renter' | 'lender';
    reason: string;
    evidence: string[];
    adminReview: boolean;
    resolution?: string;
  };
}

// Fine calculation constants
const FINE_CALCULATION = {
  BASE_RATES: {
    scratch: { minor: 50, moderate: 200, severe: 500 },
    dent: { minor: 100, moderate: 400, severe: 800 },
    crack: { minor: 150, moderate: 500, severe: 1000 },
    discoloration: { minor: 30, moderate: 150, severe: 300 },
    wear: { minor: 25, moderate: 100, severe: 200 },
    stain: { minor: 20, moderate: 75, severe: 150 }
  },
  PLATFORM_FEE_RATE: 0.15, // 15% of fine goes to platform
  AUTO_APPROVAL_THRESHOLD: 500, // Auto-approve fines under ₹500
  HONOR_SCORE_ADJUSTMENTS: {
    PLATINUM: -0.2, // 20% discount for high honor score
    GOLD: -0.1, // 10% discount
    SILVER: 0, // No adjustment
    BRONZE: 0.1, // 10% penalty
    RESTRICTED: 0.25 // 25% penalty
  }
};

/**
 * Process damage assessment and calculate fines automatically
 */
export const processAutomatedFineResolution = async (
  bookingId: string,
  productId: string,
  renterId: string,
  lenderId: string,
  comparisonResult: ComparisonResult,
  aiConfidence: number,
  renterHonorScore: number,
  productValue: number,
  insurancePolicy?: InsurancePolicy
): Promise<FineResolution> => {
  
  // Calculate base fine from damages
  const baseFine = calculateBaseFine(comparisonResult.newDamages);
  
  // Apply severity multiplier based on change score
  const severityMultiplier = calculateSeverityMultiplier(comparisonResult.changeScore);
  
  // Apply honor score adjustment
  const honorScoreAdjustment = calculateHonorScoreAdjustment(renterHonorScore, baseFine);
  
  // Calculate insurance coverage
  const insuranceCoverage = insurancePolicy 
    ? Math.min(baseFine * severityMultiplier, insurancePolicy.coverageAmount)
    : 0;
  
  // Calculate final amounts
  const grossFine = baseFine * severityMultiplier + honorScoreAdjustment;
  const finalFineAmount = Math.max(0, grossFine - insuranceCoverage);
  const platformFee = finalFineAmount * FINE_CALCULATION.PLATFORM_FEE_RATE;
  const lenderReceives = finalFineAmount - platformFee;
  const renterPays = finalFineAmount;
  
  // Determine if auto-approval is possible
  const autoApproved = shouldAutoApprove(
    finalFineAmount,
    aiConfidence,
    comparisonResult.riskLevel,
    comparisonResult.newDamages.length
  );
  
  const fineResolution: FineResolution = {
    id: `fine_${bookingId}_${Date.now()}`,
    bookingId,
    productId,
    renterId,
    lenderId,
    damageAssessment: {
      comparisonResult,
      aiConfidence,
      damageRegions: comparisonResult.newDamages,
      totalDamageScore: comparisonResult.changeScore
    },
    fineCalculation: {
      baseFine,
      severityMultiplier,
      honorScoreAdjustment,
      insuranceCoverage,
      finalFineAmount,
      renterPays,
      lenderReceives,
      platformFee
    },
    status: autoApproved ? 'auto_approved' : 'manual_review',
    autoApproved,
    paymentStatus: 'pending',
    transactionIds: []
  };
  
  // Save fine resolution
  await setDoc(doc(db, 'fineResolutions', fineResolution.id), fineResolution);
  
  // If auto-approved, process immediately
  if (autoApproved) {
    await processAutomaticResolution(fineResolution);
  }
  
  return fineResolution;
};

/**
 * Process automatic resolution for approved fines
 */
const processAutomaticResolution = async (fineResolution: FineResolution): Promise<void> => {
  try {
    // Update honor scores
    const damageLevel = getDamageLevel(fineResolution.damageAssessment.totalDamageScore);
    await updateHonorScoreOnRentalComplete(
      fineResolution.renterId,
      fineResolution.bookingId,
      true, // On time (assuming)
      false, // Not early
      damageLevel
    );
    
    // File insurance claim if applicable
    if (fineResolution.fineCalculation.insuranceCoverage > 0) {
      // This would integrate with insurance service
      console.log('Filing insurance claim for', fineResolution.fineCalculation.insuranceCoverage);
    }
    
    // Process payment (in real implementation, integrate with payment gateway)
    const paymentSuccess = await processPayment(
      fineResolution.renterId,
      fineResolution.lenderId,
      fineResolution.fineCalculation.renterPays,
      fineResolution.fineCalculation.lenderReceives,
      fineResolution.fineCalculation.platformFee
    );
    
    if (paymentSuccess) {
      // Update resolution status
      await updateDoc(doc(db, 'fineResolutions', fineResolution.id), {
        status: 'resolved',
        paymentStatus: 'processed',
        resolvedAt: new Date()
      });
      
      // Update booking status
      await updateDoc(doc(db, 'bookings', fineResolution.bookingId), {
        status: 'completed_with_damage',
        fineResolutionId: fineResolution.id,
        finalAmount: fineResolution.fineCalculation.renterPays
      });
    }
    
  } catch (error) {
    console.error('Error processing automatic resolution:', error);
    
    // Mark for manual review on error
    await updateDoc(doc(db, 'fineResolutions', fineResolution.id), {
      status: 'manual_review',
      paymentStatus: 'failed'
    });
  }
};

/**
 * Calculate base fine from damage regions
 */
const calculateBaseFine = (damages: DamageRegion[]): number => {
  let totalFine = 0;
  
  damages.forEach(damage => {
    const baseRate = FINE_CALCULATION.BASE_RATES[damage.type]?.[damage.severity] || 0;
    const confidenceAdjustment = damage.confidence / 100;
    totalFine += baseRate * confidenceAdjustment;
  });
  
  return Math.round(totalFine);
};

/**
 * Calculate severity multiplier based on overall change score
 */
const calculateSeverityMultiplier = (changeScore: number): number => {
  if (changeScore >= 50) return 2.0; // Severe damage
  if (changeScore >= 30) return 1.5; // Major damage
  if (changeScore >= 15) return 1.2; // Moderate damage
  return 1.0; // Minor damage
};

/**
 * Calculate honor score adjustment
 */
const calculateHonorScoreAdjustment = (honorScore: number, baseFine: number): number => {
  let adjustmentRate = 0;
  
  if (honorScore >= 90) {
    adjustmentRate = FINE_CALCULATION.HONOR_SCORE_ADJUSTMENTS.PLATINUM;
  } else if (honorScore >= 80) {
    adjustmentRate = FINE_CALCULATION.HONOR_SCORE_ADJUSTMENTS.GOLD;
  } else if (honorScore >= 70) {
    adjustmentRate = FINE_CALCULATION.HONOR_SCORE_ADJUSTMENTS.SILVER;
  } else if (honorScore >= 50) {
    adjustmentRate = FINE_CALCULATION.HONOR_SCORE_ADJUSTMENTS.BRONZE;
  } else {
    adjustmentRate = FINE_CALCULATION.HONOR_SCORE_ADJUSTMENTS.RESTRICTED;
  }
  
  return Math.round(baseFine * adjustmentRate);
};

/**
 * Determine if fine should be auto-approved
 */
const shouldAutoApprove = (
  fineAmount: number,
  aiConfidence: number,
  riskLevel: string,
  damageCount: number
): boolean => {
  // Auto-approve if:
  // 1. Fine is under threshold
  // 2. AI confidence is high
  // 3. Risk level is low or medium
  // 4. Limited number of damages
  
  return (
    fineAmount <= FINE_CALCULATION.AUTO_APPROVAL_THRESHOLD &&
    aiConfidence >= 85 &&
    (riskLevel === 'low' || riskLevel === 'medium') &&
    damageCount <= 3
  );
};

/**
 * Get damage level for honor score updates
 */
const getDamageLevel = (changeScore: number): 'none' | 'minor' | 'major' | 'severe' => {
  if (changeScore >= 40) return 'severe';
  if (changeScore >= 25) return 'major';
  if (changeScore >= 10) return 'minor';
  return 'none';
};

/**
 * Process payment (mock implementation)
 */
const processPayment = async (
  renterId: string,
  lenderId: string,
  renterAmount: number,
  lenderAmount: number,
  platformFee: number
): Promise<boolean> => {
  // In real implementation, integrate with payment gateway
  // For now, simulate successful payment
  
  try {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Log payment details
    console.log('Processing payment:', {
      renterId,
      lenderId,
      renterAmount,
      lenderAmount,
      platformFee
    });
    
    return true;
  } catch (error) {
    console.error('Payment processing failed:', error);
    return false;
  }
};

/**
 * Initiate dispute on fine resolution
 */
export const initiateDisputeOnFine = async (
  fineResolutionId: string,
  initiatedBy: 'renter' | 'lender',
  reason: string,
  evidence: string[]
): Promise<void> => {
  const fineRef = doc(db, 'fineResolutions', fineResolutionId);
  
  await updateDoc(fineRef, {
    status: 'disputed',
    dispute: {
      initiatedBy,
      reason,
      evidence,
      adminReview: true
    }
  });
};

/**
 * Resolve dispute by admin
 */
export const resolveDisputeByAdmin = async (
  fineResolutionId: string,
  resolution: string,
  adjustedFineAmount?: number
): Promise<void> => {
  const fineRef = doc(db, 'fineResolutions', fineResolutionId);
  const fineDoc = await getDoc(fineRef);
  
  if (!fineDoc.exists()) return;
  
  const fineResolution = fineDoc.data() as FineResolution;
  
  // If fine amount is adjusted, recalculate
  if (adjustedFineAmount !== undefined) {
    const platformFee = adjustedFineAmount * FINE_CALCULATION.PLATFORM_FEE_RATE;
    const lenderReceives = adjustedFineAmount - platformFee;
    
    await updateDoc(fineRef, {
      'fineCalculation.finalFineAmount': adjustedFineAmount,
      'fineCalculation.renterPays': adjustedFineAmount,
      'fineCalculation.lenderReceives': lenderReceives,
      'fineCalculation.platformFee': platformFee,
      status: 'resolved',
      'dispute.resolution': resolution,
      resolvedAt: new Date()
    });
  } else {
    await updateDoc(fineRef, {
      status: 'resolved',
      'dispute.resolution': resolution,
      resolvedAt: new Date()
    });
  }
};

/**
 * Get fine resolution by ID
 */
export const getFineResolution = async (fineResolutionId: string): Promise<FineResolution | null> => {
  const fineDoc = await getDoc(doc(db, 'fineResolutions', fineResolutionId));
  return fineDoc.exists() ? fineDoc.data() as FineResolution : null;
};

/**
 * Get fine resolutions for a booking
 */
export const getFineResolutionsForBooking = async (bookingId: string): Promise<FineResolution[]> => {
  const q = query(
    collection(db, 'fineResolutions'),
    where('bookingId', '==', bookingId)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as FineResolution);
};

/**
 * Get fine resolution statistics
 */
export const getFineResolutionStats = async (): Promise<{
  totalResolutions: number;
  autoApprovedRate: number;
  averageFineAmount: number;
  disputeRate: number;
  totalRevenue: number;
}> => {
  const resolutionsSnapshot = await getDocs(collection(db, 'fineResolutions'));
  const resolutions = resolutionsSnapshot.docs.map(doc => doc.data() as FineResolution);
  
  const totalResolutions = resolutions.length;
  const autoApproved = resolutions.filter(r => r.autoApproved).length;
  const disputed = resolutions.filter(r => r.status === 'disputed').length;
  
  const autoApprovedRate = totalResolutions > 0 ? (autoApproved / totalResolutions) * 100 : 0;
  const disputeRate = totalResolutions > 0 ? (disputed / totalResolutions) * 100 : 0;
  
  const totalFines = resolutions.reduce((sum, r) => sum + r.fineCalculation.finalFineAmount, 0);
  const averageFineAmount = totalResolutions > 0 ? totalFines / totalResolutions : 0;
  
  const totalRevenue = resolutions.reduce((sum, r) => sum + r.fineCalculation.platformFee, 0);
  
  return {
    totalResolutions,
    autoApprovedRate,
    averageFineAmount,
    disputeRate,
    totalRevenue
  };
};
