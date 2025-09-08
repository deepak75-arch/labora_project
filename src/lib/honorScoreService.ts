// Honor Score System - Core trust mechanism for Labora platform
// Similar to credit score but for rental trustworthiness

import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';

export interface HonorScoreData {
  userId: string;
  currentScore: number;
  initialScore: number;
  totalRentals: number;
  successfulRentals: number;
  damageIncidents: number;
  lateReturns: number;
  earlyReturns: number;
  positiveReviews: number;
  negativeReviews: number;
  averageRating: number;
  lastUpdated: Date;
  scoreHistory: HonorScoreEvent[];
}

export interface HonorScoreEvent {
  date: Date;
  eventType: 'rental_completed' | 'damage_caused' | 'late_return' | 'early_return' | 'positive_review' | 'negative_review' | 'dispute_resolved';
  scoreChange: number;
  description: string;
  relatedBookingId?: string;
}

// Honor Score calculation weights
const SCORE_WEIGHTS = {
  RENTAL_COMPLETED: +2,
  DAMAGE_MINOR: -5,
  DAMAGE_MAJOR: -15,
  DAMAGE_SEVERE: -25,
  LATE_RETURN_1DAY: -3,
  LATE_RETURN_WEEK: -10,
  EARLY_RETURN: +1,
  POSITIVE_REVIEW: +3,
  NEGATIVE_REVIEW: -8,
  DISPUTE_WON: +5,
  DISPUTE_LOST: -10,
  FAIR_PRICING: +1,
  OVERPRICING: -2
};

/**
 * Initialize Honor Score for new user
 */
export const initializeHonorScore = async (userId: string): Promise<void> => {
  const honorScoreRef = doc(db, 'honorScores', userId);
  
  const initialData: HonorScoreData = {
    userId,
    currentScore: 100, // Everyone starts with neutral 100
    initialScore: 100,
    totalRentals: 0,
    successfulRentals: 0,
    damageIncidents: 0,
    lateReturns: 0,
    earlyReturns: 0,
    positiveReviews: 0,
    negativeReviews: 0,
    averageRating: 0,
    lastUpdated: new Date(),
    scoreHistory: [{
      date: new Date(),
      eventType: 'rental_completed',
      scoreChange: 0,
      description: 'Account created - Honor Score initialized'
    }]
  };

  await setDoc(honorScoreRef, initialData);
};

/**
 * Get user's current Honor Score data
 */
export const getHonorScore = async (userId: string): Promise<HonorScoreData | null> => {
  const honorScoreRef = doc(db, 'honorScores', userId);
  const docSnap = await getDoc(honorScoreRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as HonorScoreData;
  }
  
  // Initialize if doesn't exist
  await initializeHonorScore(userId);
  return await getHonorScore(userId);
};

/**
 * Update Honor Score based on rental completion
 */
export const updateHonorScoreOnRentalComplete = async (
  userId: string, 
  bookingId: string,
  wasOnTime: boolean,
  wasEarly: boolean,
  damageLevel: 'none' | 'minor' | 'major' | 'severe' = 'none'
): Promise<void> => {
  const honorScoreRef = doc(db, 'honorScores', userId);
  
  let scoreChange = SCORE_WEIGHTS.RENTAL_COMPLETED;
  let description = 'Rental completed successfully';
  
  // Apply damage penalties
  if (damageLevel === 'minor') {
    scoreChange += SCORE_WEIGHTS.DAMAGE_MINOR;
    description += ' with minor damage';
  } else if (damageLevel === 'major') {
    scoreChange += SCORE_WEIGHTS.DAMAGE_MAJOR;
    description += ' with major damage';
  } else if (damageLevel === 'severe') {
    scoreChange += SCORE_WEIGHTS.DAMAGE_SEVERE;
    description += ' with severe damage';
  }
  
  // Apply timing bonuses/penalties
  if (wasEarly) {
    scoreChange += SCORE_WEIGHTS.EARLY_RETURN;
    description += ' (returned early)';
  } else if (!wasOnTime) {
    scoreChange += SCORE_WEIGHTS.LATE_RETURN_1DAY;
    description += ' (returned late)';
  }
  
  const event: HonorScoreEvent = {
    date: new Date(),
    eventType: 'rental_completed',
    scoreChange,
    description,
    relatedBookingId: bookingId
  };
  
  await updateDoc(honorScoreRef, {
    currentScore: increment(scoreChange),
    totalRentals: increment(1),
    successfulRentals: increment(damageLevel === 'none' ? 1 : 0),
    damageIncidents: increment(damageLevel !== 'none' ? 1 : 0),
    lateReturns: increment(!wasOnTime && !wasEarly ? 1 : 0),
    earlyReturns: increment(wasEarly ? 1 : 0),
    lastUpdated: new Date(),
    scoreHistory: [...(await getHonorScore(userId))?.scoreHistory || [], event]
  });
};

/**
 * Update Honor Score based on review received
 */
export const updateHonorScoreOnReview = async (
  userId: string,
  rating: number,
  bookingId: string
): Promise<void> => {
  const honorScoreRef = doc(db, 'honorScores', userId);
  const currentData = await getHonorScore(userId);
  
  if (!currentData) return;
  
  const isPositive = rating >= 4;
  const scoreChange = isPositive ? SCORE_WEIGHTS.POSITIVE_REVIEW : SCORE_WEIGHTS.NEGATIVE_REVIEW;
  
  // Calculate new average rating
  const totalReviews = currentData.positiveReviews + currentData.negativeReviews;
  const newAverageRating = totalReviews === 0 
    ? rating 
    : (currentData.averageRating * totalReviews + rating) / (totalReviews + 1);
  
  const event: HonorScoreEvent = {
    date: new Date(),
    eventType: isPositive ? 'positive_review' : 'negative_review',
    scoreChange,
    description: `Received ${rating}-star review`,
    relatedBookingId: bookingId
  };
  
  await updateDoc(honorScoreRef, {
    currentScore: increment(scoreChange),
    positiveReviews: increment(isPositive ? 1 : 0),
    negativeReviews: increment(isPositive ? 0 : 1),
    averageRating: newAverageRating,
    lastUpdated: new Date(),
    scoreHistory: [...currentData.scoreHistory, event]
  });
};

/**
 * Get Honor Score tier and benefits
 */
export const getHonorScoreTier = (score: number): {
  tier: string;
  color: string;
  benefits: string[];
  depositMultiplier: number;
  priorityListing: boolean;
} => {
  if (score >= 90) {
    return {
      tier: 'Platinum',
      color: 'text-purple-600',
      benefits: [
        'Lowest security deposits (50% reduction)',
        'Priority listing visibility',
        'Instant booking approval',
        'Premium customer support'
      ],
      depositMultiplier: 0.5,
      priorityListing: true
    };
  } else if (score >= 80) {
    return {
      tier: 'Gold',
      color: 'text-yellow-600',
      benefits: [
        'Reduced security deposits (25% reduction)',
        'Enhanced listing visibility',
        'Fast booking approval'
      ],
      depositMultiplier: 0.75,
      priorityListing: true
    };
  } else if (score >= 70) {
    return {
      tier: 'Silver',
      color: 'text-gray-600',
      benefits: [
        'Standard security deposits',
        'Regular listing visibility'
      ],
      depositMultiplier: 1.0,
      priorityListing: false
    };
  } else if (score >= 50) {
    return {
      tier: 'Bronze',
      color: 'text-orange-600',
      benefits: [
        'Higher security deposits (25% increase)',
        'Limited listing visibility'
      ],
      depositMultiplier: 1.25,
      priorityListing: false
    };
  } else {
    return {
      tier: 'Restricted',
      color: 'text-red-600',
      benefits: [
        'Maximum security deposits (50% increase)',
        'Manual approval required',
        'Limited platform access'
      ],
      depositMultiplier: 1.5,
      priorityListing: false
    };
  }
};

/**
 * Calculate dynamic security deposit based on Honor Score
 */
export const calculateSecurityDeposit = (
  baseAmount: number, 
  honorScore: number
): number => {
  const tier = getHonorScoreTier(honorScore);
  return Math.round(baseAmount * tier.depositMultiplier);
};

/**
 * Check if user can perform action based on Honor Score
 */
export const canPerformAction = (
  honorScore: number, 
  action: 'rent' | 'lend' | 'instant_book'
): boolean => {
  switch (action) {
    case 'rent':
      return honorScore >= 30; // Minimum score to rent
    case 'lend':
      return honorScore >= 40; // Minimum score to lend
    case 'instant_book':
      return honorScore >= 80; // High score for instant booking
    default:
      return true;
  }
};

/**
 * Get Honor Score insights and recommendations
 */
export const getHonorScoreInsights = (data: HonorScoreData): {
  insights: string[];
  recommendations: string[];
  nextTierRequirement?: string;
} => {
  const insights: string[] = [];
  const recommendations: string[] = [];
  let nextTierRequirement: string | undefined;
  
  const successRate = data.totalRentals > 0 
    ? (data.successfulRentals / data.totalRentals) * 100 
    : 0;
  
  insights.push(`${data.totalRentals} total rentals completed`);
  insights.push(`${successRate.toFixed(1)}% success rate`);
  
  if (data.averageRating > 0) {
    insights.push(`${data.averageRating.toFixed(1)}/5 average rating`);
  }
  
  // Recommendations based on current performance
  if (data.damageIncidents > data.totalRentals * 0.1) {
    recommendations.push('Be more careful with rented items to avoid damage penalties');
  }
  
  if (data.lateReturns > data.totalRentals * 0.2) {
    recommendations.push('Return items on time to maintain good standing');
  }
  
  if (data.averageRating < 4.0 && data.averageRating > 0) {
    recommendations.push('Focus on providing excellent service to improve ratings');
  }
  
  // Next tier requirements
  const currentTier = getHonorScoreTier(data.currentScore);
  if (data.currentScore < 90) {
    const nextScore = data.currentScore < 50 ? 50 : 
                     data.currentScore < 70 ? 70 : 
                     data.currentScore < 80 ? 80 : 90;
    const pointsNeeded = nextScore - data.currentScore;
    nextTierRequirement = `${pointsNeeded} points needed for next tier`;
  }
  
  return { insights, recommendations, nextTierRequirement };
};
