// ML-based price prediction using TensorFlow.js regression model
import * as tf from '@tensorflow/tfjs';

// Category encoding for the model
const CATEGORY_ENCODING: Record<string, number> = {
  'electronics': 0,
  'tools': 1,
  'appliances': 2,
  'furniture': 3,
  'sports': 4,
  'clothing': 5,
  'vehicles': 6,
  'other': 7
};

// Condition encoding
const CONDITION_ENCODING: Record<string, number> = {
  'new': 5,
  'like_new': 4,
  'good': 3,
  'fair': 2,
  'poor': 1
};

// Training data for the regression model
const TRAINING_DATA = {
  // Features: [category, condition, seasonalFactor, marketDemand, productValue]
  inputs: [
    [0, 5, 1.0, 1.3, 1000], // electronics, new
    [0, 4, 1.0, 1.3, 800],  // electronics, like_new
    [0, 3, 1.0, 1.3, 600],  // electronics, good
    [1, 5, 1.0, 1.1, 500],  // tools, new
    [1, 4, 1.0, 1.1, 400],  // tools, like_new
    [2, 5, 1.0, 1.0, 1200], // appliances, new
    [2, 3, 1.0, 1.0, 800],  // appliances, good
    [3, 5, 1.0, 0.9, 2000], // furniture, new
    [3, 3, 1.0, 0.9, 1200], // furniture, good
    [4, 5, 1.15, 1.2, 300], // sports, new, summer
    [4, 4, 1.15, 1.2, 250], // sports, like_new, summer
    [5, 5, 1.0, 0.8, 100],  // clothing, new
    [6, 5, 1.0, 1.4, 5000], // vehicles, new
    [6, 4, 1.0, 1.4, 4000], // vehicles, like_new
    [7, 3, 1.0, 1.0, 200],  // other, good
  ],
  // Outputs: daily rental prices
  outputs: [
    18, 15, 12, 12, 10, 24, 16, 28, 18, 15, 12, 8, 70, 56, 10
  ]
};

// Global model variable
let priceModel: tf.LayersModel | null = null;

// Get seasonal factor
const getSeasonalFactor = (): number => {
  const month = new Date().getMonth() + 1;
  if ([6, 7, 8].includes(month)) return 1.15; // Summer
  if ([11, 12].includes(month)) return 1.1;  // Holiday season
  return 1.0;
};

// Get market demand factor
const getMarketDemand = (category: string): number => {
  const demandMap: Record<string, number> = {
    'electronics': 1.3,
    'tools': 1.1,
    'appliances': 1.0,
    'furniture': 0.9,
    'sports': 1.2,
    'clothing': 0.8,
    'vehicles': 1.4,
    'other': 1.0
  };
  return demandMap[category.toLowerCase()] || 1.0;
};

interface PriceSuggestionParams {
  category: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  location?: {
    lat: number;
    lng: number;
  };
  honorScore?: number;
  marketData?: {
    avgDailyRate?: number;
    demandFactor?: number;
    nearbyListings?: number;
    distanceToRenter?: number;
  };
}

/**
 * Create and train the regression model
 */
const createPriceModel = async (): Promise<tf.LayersModel> => {
  // Create a sequential model
  const model = tf.sequential({
    layers: [
      // Input layer: 5 features (category, condition, seasonal, demand, productValue)
      tf.layers.dense({ inputShape: [5], units: 16, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 8, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.1 }),
      tf.layers.dense({ units: 1, activation: 'linear' }) // Output: price
    ]
  });

  // Compile the model
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'meanSquaredError',
    metrics: ['mae']
  });

  return model;
};

/**
 * Train the model with the training data
 */
const trainModel = async (model: tf.LayersModel): Promise<void> => {
  // Convert training data to tensors
  const xs = tf.tensor2d(TRAINING_DATA.inputs);
  const ys = tf.tensor2d(TRAINING_DATA.outputs, [TRAINING_DATA.outputs.length, 1]);

  // Train the model
  await model.fit(xs, ys, {
    epochs: 100,
    batchSize: 8,
    validationSplit: 0.2,
    shuffle: true,
    verbose: 0
  });

  // Clean up tensors
  xs.dispose();
  ys.dispose();
};

/**
 * Initialize the ML model (call this once when the app starts)
 */
export const initializePriceModel = async (): Promise<void> => {
  if (!priceModel) {
    priceModel = await createPriceModel();
    await trainModel(priceModel);
    console.log('Price prediction model initialized and trained');
  }
};

/**
 * Get a suggested daily rental price using the trained regression model with Labora Smart Pricing
 */
export const getSuggestedPrice = async (params: PriceSuggestionParams): Promise<{
  suggestedPrice: number;
  priceRange: { min: number; max: number };
  factors: {
    basePrice: number;
    honorScoreAdjustment: number;
    distanceAdjustment: number;
    demandAdjustment: number;
    competitionAdjustment: number;
  };
  confidence: number;
}> => {
  const { category, condition, location, honorScore, marketData } = params;
  
  // Initialize model if not already done
  if (!priceModel) {
    await initializePriceModel();
  }

  // Encode categorical features
  const categoryEncoded = CATEGORY_ENCODING[category.toLowerCase()] ?? CATEGORY_ENCODING.other;
  const conditionEncoded = CONDITION_ENCODING[condition] ?? CONDITION_ENCODING.fair;
  const seasonalFactor = getSeasonalFactor();
  const marketDemand = marketData?.demandFactor || getMarketDemand(category);
  
  // Estimate product value if not provided (fallback)
  const productValue = marketData?.avgDailyRate ? marketData.avgDailyRate * 50 : 1000;

  // Prepare input features
  const inputFeatures = [
    categoryEncoded,
    conditionEncoded,
    seasonalFactor,
    marketDemand,
    productValue
  ];

  // Make prediction
  const prediction = tf.tidy(() => {
    const input = tf.tensor2d([inputFeatures]);
    return priceModel!.predict(input) as tf.Tensor;
  });

  // Get the predicted price
  const predictedPrice = await prediction.data();
  prediction.dispose();

  let basePrice = Math.max(1, Math.round(predictedPrice[0]));

  // Labora Smart Pricing Adjustments
  const factors = {
    basePrice,
    honorScoreAdjustment: 0,
    distanceAdjustment: 0,
    demandAdjustment: 0,
    competitionAdjustment: 0
  };

  // Honor Score Adjustment (higher score = premium pricing)
  if (honorScore) {
    if (honorScore >= 90) {
      factors.honorScoreAdjustment = basePrice * 0.1; // 10% premium for Platinum
    } else if (honorScore >= 80) {
      factors.honorScoreAdjustment = basePrice * 0.05; // 5% premium for Gold
    } else if (honorScore < 50) {
      factors.honorScoreAdjustment = -basePrice * 0.1; // 10% discount for low scores
    }
  }

  // Distance Adjustment (closer = higher price)
  if (marketData?.distanceToRenter) {
    const distance = marketData.distanceToRenter;
    if (distance <= 1) {
      factors.distanceAdjustment = basePrice * 0.15; // 15% premium for <1km
    } else if (distance <= 5) {
      factors.distanceAdjustment = basePrice * 0.05; // 5% premium for <5km
    } else if (distance > 20) {
      factors.distanceAdjustment = -basePrice * 0.1; // 10% discount for >20km
    }
  }

  // Competition Adjustment (fewer nearby listings = higher price)
  if (marketData?.nearbyListings !== undefined) {
    const nearby = marketData.nearbyListings;
    if (nearby === 0) {
      factors.demandAdjustment = basePrice * 0.2; // 20% premium for no competition
    } else if (nearby <= 2) {
      factors.demandAdjustment = basePrice * 0.1; // 10% premium for low competition
    } else if (nearby >= 10) {
      factors.competitionAdjustment = -basePrice * 0.15; // 15% discount for high competition
    }
  }

  // Market Data Blending
  if (marketData?.avgDailyRate) {
    const marketPrice = marketData.avgDailyRate;
    const mlPrice = basePrice + 
      factors.honorScoreAdjustment + 
      factors.distanceAdjustment + 
      factors.demandAdjustment + 
      factors.competitionAdjustment;
    
    // Blend ML prediction with market data (70% ML, 30% market)
    basePrice = Math.round((mlPrice * 0.7) + (marketPrice * 0.3));
  }

  const totalAdjustment = factors.honorScoreAdjustment + 
    factors.distanceAdjustment + 
    factors.demandAdjustment + 
    factors.competitionAdjustment;

  const suggestedPrice = Math.max(1, Math.round(basePrice + totalAdjustment));

  // Calculate confidence based on available data
  let confidence = 75; // Base confidence
  if (marketData?.avgDailyRate) confidence += 15;
  if (honorScore) confidence += 5;
  if (marketData?.nearbyListings !== undefined) confidence += 5;

  // Price range (±20% of suggested price)
  const priceRange = {
    min: Math.max(1, Math.round(suggestedPrice * 0.8)),
    max: Math.round(suggestedPrice * 1.2)
  };

  return {
    suggestedPrice,
    priceRange,
    factors,
    confidence: Math.min(confidence, 95)
  };
};

/**
 * Get market insights for a product category
 */
export const getMarketInsights = (category: string) => {
  const normalizedCategory = category.toLowerCase();
  const demand = getMarketDemand(normalizedCategory);
  
  // Calculate base price using a simple average from training data
  const categoryCode = CATEGORY_ENCODING[normalizedCategory] ?? CATEGORY_ENCODING.other;
  const categoryPrices = TRAINING_DATA.inputs
    .map((input, index) => input[0] === categoryCode ? TRAINING_DATA.outputs[index] : null)
    .filter(price => price !== null) as number[];
  
  const basePrice = categoryPrices.length > 0 
    ? Math.round(categoryPrices.reduce((sum, price) => sum + price, 0) / categoryPrices.length)
    : 15;
  
  return {
    basePrice,
    demandLevel: getDemandLevel(demand),
    seasonalFactor: getSeasonalFactor(),
    bestTimeToRent: getBestRentalTime(normalizedCategory)
  };
};

// Helper function to convert demand factor to human-readable level
const getDemandLevel = (factor: number): string => {
  if (factor > 1.2) return 'High';
  if (factor > 0.9) return 'Medium';
  return 'Low';
};

// Get best time to rent based on category
const getBestRentalTime = (category: string): string => {
  switch (category) {
    case 'sports':
      return 'Weekends and holidays';
    case 'tools':
    case 'appliances':
      return 'Weekdays';
    case 'vehicles':
      return 'Summer months and holidays';
    default:
      return 'Any time';
  }
};
