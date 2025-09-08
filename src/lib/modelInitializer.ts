// Model initialization utility
import { initializePriceModel } from './mlService';

let isInitialized = false;

/**
 * Initialize all ML models when the app starts
 */
export const initializeModels = async (): Promise<void> => {
  if (isInitialized) return;
  
  try {
    console.log('Initializing ML models...');
    await initializePriceModel();
    isInitialized = true;
    console.log('All ML models initialized successfully');
  } catch (error) {
    console.error('Failed to initialize ML models:', error);
    // Continue without ML models - the app should still work with fallbacks
  }
};

/**
 * Check if models are initialized
 */
export const areModelsInitialized = (): boolean => {
  return isInitialized;
};
