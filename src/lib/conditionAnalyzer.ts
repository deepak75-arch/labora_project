// AI-powered condition analysis using computer vision techniques
// This service analyzes product images to determine condition and detect issues
// Enhanced with baseline condition fingerprinting for Labora's damage detection system

interface ConditionAnalysis {
  suggestedCondition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  confidence: number;
  issues: string[];
  qualityScore: number;
  recommendations: string[];
  baselineFingerprint?: ConditionFingerprint;
}

interface ConditionFingerprint {
  id: string;
  productId: string;
  timestamp: Date;
  imageHash: string;
  damageMap: DamageRegion[];
  qualityMetrics: ImageMetrics;
  aiVersion: string;
}

interface DamageRegion {
  id: string;
  type: 'scratch' | 'dent' | 'crack' | 'discoloration' | 'wear' | 'stain';
  severity: 'minor' | 'moderate' | 'severe';
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
  description: string;
}

interface ComparisonResult {
  overallChange: 'improved' | 'same' | 'deteriorated';
  newDamages: DamageRegion[];
  resolvedDamages: DamageRegion[];
  changeScore: number; // 0-100, higher = more damage
  riskLevel: 'low' | 'medium' | 'high';
  estimatedCost: number;
}

interface ImageMetrics {
  brightness: number;
  contrast: number;
  sharpness: number;
  colorfulness: number;
  scratches: number;
  wear: number;
}

/**
 * Analyze image condition using computer vision techniques
 * This is a simplified implementation that would typically use OpenCV.js
 * For production, you'd want to integrate with actual CV libraries
 */
export const analyzeImageCondition = async (imageFile: File): Promise<ConditionAnalysis> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      
      // Get image data for analysis
      const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
      if (!imageData) {
        resolve(getDefaultAnalysis());
        return;
      }
      
      // Perform various image analysis techniques
      const metrics = analyzeImageMetrics(imageData);
      const analysis = determineConditionFromMetrics(metrics);
      
      resolve(analysis);
    };
    
    img.onerror = () => {
      resolve(getDefaultAnalysis());
    };
    
    img.src = URL.createObjectURL(imageFile);
  });
};

/**
 * Analyze various image quality metrics
 */
const analyzeImageMetrics = (imageData: ImageData): ImageMetrics => {
  const { data, width, height } = imageData;
  const pixels = data.length / 4;
  
  let totalBrightness = 0;
  let totalContrast = 0;
  let colorVariance = 0;
  let edgeCount = 0;
  
  // Analyze each pixel
  for (let i = 0; i < pixels; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    
    // Calculate brightness (luminance)
    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    totalBrightness += brightness;
    
    // Calculate color variance for colorfulness
    const avg = (r + g + b) / 3;
    colorVariance += Math.abs(r - avg) + Math.abs(g - avg) + Math.abs(b - avg);
  }
  
  // Edge detection for sharpness (simplified Sobel operator)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      
      // Get surrounding pixels for edge detection
      const current = data[idx] + data[idx + 1] + data[idx + 2];
      const right = data[idx + 4] + data[idx + 5] + data[idx + 6];
      const bottom = data[idx + width * 4] + data[idx + width * 4 + 1] + data[idx + width * 4 + 2];
      
      const edgeStrength = Math.abs(current - right) + Math.abs(current - bottom);
      if (edgeStrength > 100) edgeCount++;
    }
  }
  
  // Calculate final metrics
  const avgBrightness = totalBrightness / pixels;
  const brightness = avgBrightness / 255;
  const contrast = calculateContrast(data, avgBrightness);
  const sharpness = edgeCount / (width * height);
  const colorfulness = colorVariance / (pixels * 3);
  
  // Detect wear and scratches based on image patterns
  const scratches = detectScratches(imageData);
  const wear = detectWear(imageData, brightness, contrast);
  
  return {
    brightness,
    contrast,
    sharpness,
    colorfulness: colorfulness / 255,
    scratches,
    wear
  };
};

/**
 * Calculate image contrast
 */
const calculateContrast = (data: Uint8ClampedArray, avgBrightness: number): number => {
  let variance = 0;
  const pixels = data.length / 4;
  
  for (let i = 0; i < pixels; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    variance += Math.pow(brightness - avgBrightness, 2);
  }
  
  return Math.sqrt(variance / pixels) / 255;
};

/**
 * Detect scratches in the image
 */
const detectScratches = (imageData: ImageData): number => {
  const { data, width, height } = imageData;
  let scratchCount = 0;
  
  // Look for thin dark lines (potential scratches)
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const idx = (y * width + x) * 4;
      const current = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      // Check if current pixel is significantly darker than surroundings
      let surroundingBrightness = 0;
      let count = 0;
      
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === 0 && dy === 0) continue;
          const sIdx = ((y + dy) * width + (x + dx)) * 4;
          surroundingBrightness += (data[sIdx] + data[sIdx + 1] + data[sIdx + 2]) / 3;
          count++;
        }
      }
      
      const avgSurrounding = surroundingBrightness / count;
      if (current < avgSurrounding - 30) {
        scratchCount++;
      }
    }
  }
  
  return Math.min(scratchCount / (width * height), 1);
};

/**
 * Detect general wear patterns
 */
const detectWear = (imageData: ImageData, brightness: number, contrast: number): number => {
  // Low contrast and uneven brightness often indicate wear
  let wearScore = 0;
  
  // Poor contrast indicates wear
  if (contrast < 0.3) wearScore += 0.3;
  
  // Very low or very high brightness can indicate wear/fading
  if (brightness < 0.3 || brightness > 0.8) wearScore += 0.2;
  
  // Additional wear detection could be added here
  // (texture analysis, color fading, etc.)
  
  return Math.min(wearScore, 1);
};

/**
 * Determine product condition based on analyzed metrics
 */
const determineConditionFromMetrics = (metrics: ImageMetrics): ConditionAnalysis => {
  const { brightness, contrast, sharpness, colorfulness, scratches, wear } = metrics;
  
  // Calculate overall quality score
  const qualityScore = (
    brightness * 0.2 +
    contrast * 0.25 +
    sharpness * 0.25 +
    colorfulness * 0.15 +
    (1 - scratches) * 0.1 +
    (1 - wear) * 0.05
  );
  
  let condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  let confidence: number;
  const issues: string[] = [];
  const recommendations: string[] = [];
  
  // Determine condition based on quality metrics
  if (qualityScore >= 0.9 && scratches < 0.05 && wear < 0.1) {
    condition = 'new';
    confidence = 95;
  } else if (qualityScore >= 0.8 && scratches < 0.1 && wear < 0.2) {
    condition = 'like_new';
    confidence = 90;
  } else if (qualityScore >= 0.6 && scratches < 0.2 && wear < 0.4) {
    condition = 'good';
    confidence = 85;
  } else if (qualityScore >= 0.4) {
    condition = 'fair';
    confidence = 80;
  } else {
    condition = 'poor';
    confidence = 75;
  }
  
  // Identify specific issues
  if (scratches > 0.1) {
    issues.push('visible scratches');
    recommendations.push('Clean the item and take photos in better lighting');
  }
  
  if (wear > 0.3) {
    issues.push('signs of wear');
    recommendations.push('Highlight any functional aspects that work well');
  }
  
  if (contrast < 0.2) {
    issues.push('poor image quality');
    recommendations.push('Take photos in better lighting conditions');
  }
  
  if (sharpness < 0.1) {
    issues.push('blurry image');
    recommendations.push('Use a stable surface or tripod for clearer photos');
  }
  
  if (brightness < 0.3) {
    issues.push('image too dark');
    recommendations.push('Take photos in brighter lighting or near a window');
  }
  
  if (brightness > 0.8) {
    issues.push('image overexposed');
    recommendations.push('Reduce lighting or move away from direct light sources');
  }
  
  // Adjust confidence based on image quality
  if (contrast < 0.2 || sharpness < 0.1) {
    confidence = Math.max(confidence - 15, 60);
    recommendations.push('Retake photos for more accurate condition assessment');
  }
  
  return {
    suggestedCondition: condition,
    confidence,
    issues,
    qualityScore: Math.round(qualityScore * 100),
    recommendations
  };
};

/**
 * Default analysis for error cases
 */
const getDefaultAnalysis = (): ConditionAnalysis => ({
  suggestedCondition: 'good',
  confidence: 70,
  issues: ['Unable to analyze image'],
  qualityScore: 70,
  recommendations: ['Please try uploading a clearer image']
});

/**
 * Create baseline condition fingerprint for a product
 */
export const createBaselineFingerprint = async (
  productId: string,
  imageFile: File
): Promise<ConditionFingerprint> => {
  const analysis = await analyzeImageCondition(imageFile);
  const imageHash = await generateImageHash(imageFile);
  const damageMap = await detectDamageRegions(imageFile);
  
  return {
    id: `baseline_${productId}_${Date.now()}`,
    productId,
    timestamp: new Date(),
    imageHash,
    damageMap,
    qualityMetrics: analyzeImageMetrics(await getImageData(imageFile)),
    aiVersion: '1.0.0'
  };
};

/**
 * Compare current condition against baseline fingerprint
 */
export const compareWithBaseline = async (
  baselineFingerprint: ConditionFingerprint,
  currentImageFile: File
): Promise<ComparisonResult> => {
  const currentDamageMap = await detectDamageRegions(currentImageFile);
  const currentMetrics = analyzeImageMetrics(await getImageData(currentImageFile));
  
  // Find new damages (present in current but not in baseline)
  const newDamages = currentDamageMap.filter(currentDamage => 
    !baselineFingerprint.damageMap.some(baseDamage => 
      areDamagesSimilar(currentDamage, baseDamage)
    )
  );
  
  // Find resolved damages (present in baseline but not in current)
  const resolvedDamages = baselineFingerprint.damageMap.filter(baseDamage =>
    !currentDamageMap.some(currentDamage =>
      areDamagesSimilar(baseDamage, currentDamage)
    )
  );
  
  // Calculate change score
  const changeScore = calculateChangeScore(
    baselineFingerprint.qualityMetrics,
    currentMetrics,
    newDamages,
    resolvedDamages
  );
  
  // Determine overall change
  let overallChange: 'improved' | 'same' | 'deteriorated';
  if (changeScore > 15) {
    overallChange = 'deteriorated';
  } else if (changeScore < -5) {
    overallChange = 'improved';
  } else {
    overallChange = 'same';
  }
  
  // Calculate risk level and estimated cost
  const riskLevel = changeScore > 30 ? 'high' : changeScore > 10 ? 'medium' : 'low';
  const estimatedCost = estimateDamageCost(newDamages);
  
  return {
    overallChange,
    newDamages,
    resolvedDamages,
    changeScore,
    riskLevel,
    estimatedCost
  };
};

/**
 * Detect damage regions in an image
 */
const detectDamageRegions = async (imageFile: File): Promise<DamageRegion[]> => {
  const imageData = await getImageData(imageFile);
  const damages: DamageRegion[] = [];
  
  // Detect scratches (dark lines)
  const scratches = detectScratchRegions(imageData);
  damages.push(...scratches);
  
  // Detect discoloration (color variance)
  const discolorations = detectDiscolorationRegions(imageData);
  damages.push(...discolorations);
  
  // Detect wear patterns
  const wearRegions = detectWearRegions(imageData);
  damages.push(...wearRegions);
  
  return damages;
};

/**
 * Detect scratch regions using edge detection
 */
const detectScratchRegions = (imageData: ImageData): DamageRegion[] => {
  const { data, width, height } = imageData;
  const scratches: DamageRegion[] = [];
  
  // Simplified scratch detection - look for dark linear patterns
  for (let y = 5; y < height - 5; y += 10) {
    for (let x = 5; x < width - 5; x += 10) {
      const region = analyzeRegion(data, x, y, 20, 20, width);
      
      if (region.hasScratch) {
        scratches.push({
          id: `scratch_${x}_${y}`,
          type: 'scratch',
          severity: region.severity,
          coordinates: { x, y, width: 20, height: 20 },
          confidence: region.confidence,
          description: `Scratch detected at (${x}, ${y})`
        });
      }
    }
  }
  
  return scratches;
};

/**
 * Detect discoloration regions
 */
const detectDiscolorationRegions = (imageData: ImageData): DamageRegion[] => {
  const { data, width, height } = imageData;
  const discolorations: DamageRegion[] = [];
  
  // Look for areas with unusual color variance
  for (let y = 10; y < height - 10; y += 20) {
    for (let x = 10; x < width - 10; x += 20) {
      const colorVariance = calculateRegionColorVariance(data, x, y, 30, 30, width);
      
      if (colorVariance > 0.3) {
        discolorations.push({
          id: `discolor_${x}_${y}`,
          type: 'discoloration',
          severity: colorVariance > 0.6 ? 'severe' : colorVariance > 0.4 ? 'moderate' : 'minor',
          coordinates: { x, y, width: 30, height: 30 },
          confidence: Math.min(colorVariance * 100, 95),
          description: `Discoloration detected at (${x}, ${y})`
        });
      }
    }
  }
  
  return discolorations;
};

/**
 * Detect wear regions
 */
const detectWearRegions = (imageData: ImageData): DamageRegion[] => {
  const { data, width, height } = imageData;
  const wearRegions: DamageRegion[] = [];
  
  // Look for areas with low contrast (indicating wear)
  for (let y = 15; y < height - 15; y += 25) {
    for (let x = 15; x < width - 15; x += 25) {
      const contrast = calculateRegionContrast(data, x, y, 40, 40, width);
      
      if (contrast < 0.15) {
        wearRegions.push({
          id: `wear_${x}_${y}`,
          type: 'wear',
          severity: contrast < 0.05 ? 'severe' : contrast < 0.1 ? 'moderate' : 'minor',
          coordinates: { x, y, width: 40, height: 40 },
          confidence: (0.15 - contrast) * 500,
          description: `Wear pattern detected at (${x}, ${y})`
        });
      }
    }
  }
  
  return wearRegions;
};

/**
 * Helper functions for image analysis
 */
const getImageData = async (imageFile: File): Promise<ImageData> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
      resolve(imageData!);
    };
    
    img.src = URL.createObjectURL(imageFile);
  });
};

const generateImageHash = async (imageFile: File): Promise<string> => {
  // Simple hash based on file content
  const buffer = await imageFile.arrayBuffer();
  const hashArray = Array.from(new Uint8Array(buffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
};

const analyzeRegion = (
  data: Uint8ClampedArray,
  x: number,
  y: number,
  w: number,
  h: number,
  imageWidth: number
): { hasScratch: boolean; severity: 'minor' | 'moderate' | 'severe'; confidence: number } => {
  let darkPixels = 0;
  let totalPixels = 0;
  
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = ((y + dy) * imageWidth + (x + dx)) * 4;
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      if (brightness < 80) darkPixels++;
      totalPixels++;
    }
  }
  
  const darkRatio = darkPixels / totalPixels;
  const hasScratch = darkRatio > 0.3;
  const severity = darkRatio > 0.6 ? 'severe' : darkRatio > 0.45 ? 'moderate' : 'minor';
  const confidence = Math.min(darkRatio * 150, 95);
  
  return { hasScratch, severity, confidence };
};

const calculateRegionColorVariance = (
  data: Uint8ClampedArray,
  x: number,
  y: number,
  w: number,
  h: number,
  imageWidth: number
): number => {
  let rSum = 0, gSum = 0, bSum = 0;
  let pixels = 0;
  
  // Calculate average color
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = ((y + dy) * imageWidth + (x + dx)) * 4;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      pixels++;
    }
  }
  
  const avgR = rSum / pixels;
  const avgG = gSum / pixels;
  const avgB = bSum / pixels;
  
  // Calculate variance
  let variance = 0;
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = ((y + dy) * imageWidth + (x + dx)) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      
      variance += Math.pow(r - avgR, 2) + Math.pow(g - avgG, 2) + Math.pow(b - avgB, 2);
    }
  }
  
  return Math.sqrt(variance / (pixels * 3)) / 255;
};

const calculateRegionContrast = (
  data: Uint8ClampedArray,
  x: number,
  y: number,
  w: number,
  h: number,
  imageWidth: number
): number => {
  let min = 255, max = 0;
  
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = ((y + dy) * imageWidth + (x + dx)) * 4;
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      min = Math.min(min, brightness);
      max = Math.max(max, brightness);
    }
  }
  
  return (max - min) / 255;
};

const areDamagesSimilar = (damage1: DamageRegion, damage2: DamageRegion): boolean => {
  const distance = Math.sqrt(
    Math.pow(damage1.coordinates.x - damage2.coordinates.x, 2) +
    Math.pow(damage1.coordinates.y - damage2.coordinates.y, 2)
  );
  
  return distance < 50 && damage1.type === damage2.type;
};

const calculateChangeScore = (
  baselineMetrics: ImageMetrics,
  currentMetrics: ImageMetrics,
  newDamages: DamageRegion[],
  resolvedDamages: DamageRegion[]
): number => {
  let score = 0;
  
  // Quality degradation
  score += (baselineMetrics.scratches - currentMetrics.scratches) * 20;
  score += (baselineMetrics.wear - currentMetrics.wear) * 15;
  
  // New damages
  newDamages.forEach(damage => {
    const severityMultiplier = damage.severity === 'severe' ? 3 : damage.severity === 'moderate' ? 2 : 1;
    score += 10 * severityMultiplier;
  });
  
  // Resolved damages (negative score - improvement)
  resolvedDamages.forEach(damage => {
    const severityMultiplier = damage.severity === 'severe' ? 3 : damage.severity === 'moderate' ? 2 : 1;
    score -= 5 * severityMultiplier;
  });
  
  return Math.round(score);
};

const estimateDamageCost = (damages: DamageRegion[]): number => {
  let totalCost = 0;
  
  damages.forEach(damage => {
    let baseCost = 0;
    
    switch (damage.type) {
      case 'scratch':
        baseCost = damage.severity === 'severe' ? 500 : damage.severity === 'moderate' ? 200 : 50;
        break;
      case 'dent':
        baseCost = damage.severity === 'severe' ? 800 : damage.severity === 'moderate' ? 400 : 100;
        break;
      case 'crack':
        baseCost = damage.severity === 'severe' ? 1000 : damage.severity === 'moderate' ? 500 : 150;
        break;
      case 'discoloration':
        baseCost = damage.severity === 'severe' ? 300 : damage.severity === 'moderate' ? 150 : 30;
        break;
      case 'wear':
        baseCost = damage.severity === 'severe' ? 200 : damage.severity === 'moderate' ? 100 : 25;
        break;
      case 'stain':
        baseCost = damage.severity === 'severe' ? 150 : damage.severity === 'moderate' ? 75 : 20;
        break;
    }
    
    totalCost += baseCost * (damage.confidence / 100);
  });
  
  return Math.round(totalCost);
};

/**
 * Batch analyze multiple images and return consolidated results
 */
export const analyzeBatchImages = async (imageFiles: File[]): Promise<ConditionAnalysis> => {
  if (imageFiles.length === 0) {
    return getDefaultAnalysis();
  }
  
  const analyses = await Promise.all(
    imageFiles.map(file => analyzeImageCondition(file))
  );
  
  // Consolidate results from multiple images
  const avgConfidence = analyses.reduce((sum, a) => sum + a.confidence, 0) / analyses.length;
  const avgQuality = analyses.reduce((sum, a) => sum + a.qualityScore, 0) / analyses.length;
  
  // Use the most conservative condition assessment
  const conditions = analyses.map(a => a.suggestedCondition);
  const conditionPriority = { 'poor': 0, 'fair': 1, 'good': 2, 'like_new': 3, 'new': 4 };
  const finalCondition = conditions.reduce((worst, current) => 
    conditionPriority[current] < conditionPriority[worst] ? current : worst
  );
  
  // Combine all issues and recommendations
  const allIssues = [...new Set(analyses.flatMap(a => a.issues))];
  const allRecommendations = [...new Set(analyses.flatMap(a => a.recommendations))];
  
  return {
    suggestedCondition: finalCondition,
    confidence: Math.round(avgConfidence),
    issues: allIssues,
    qualityScore: Math.round(avgQuality),
    recommendations: allRecommendations
  };
};

// Export new interfaces for use in other modules
export type { ConditionFingerprint, DamageRegion, ComparisonResult };
