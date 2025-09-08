'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon, 
  InformationCircleIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ArrowsRightLeftIcon
} from '@heroicons/react/24/outline';
import { getSuggestedPrice, getMarketInsights } from '@/lib/mlService';
import { calculateInsuranceFee, getInsuranceRecommendation, isInsuranceMandatory } from '@/lib/insuranceService';
import { toggleProductAvailability } from '@/lib/productService';

interface SmartPricingWidgetProps {
  category: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  productValue: number;
  currentPrice?: number;
  productId?: string;
  isAvailable?: boolean;
  onPriceChange?: (price: number) => void;
  onInsuranceChange?: (insurance: any) => void;
  onAvailabilityChange?: (available: boolean) => void;
}

export default function SmartPricingWidget({
  category,
  condition,
  productValue,
  currentPrice,
  productId,
  isAvailable = true,
  onPriceChange,
  onInsuranceChange,
  onAvailabilityChange
}: SmartPricingWidgetProps) {
  const [suggestedPrice, setSuggestedPrice] = useState<number>(0);
  const [marketInsights, setMarketInsights] = useState<any>(null);
  const [insuranceData, setInsuranceData] = useState<any>(null);
  const [showInsights, setShowInsights] = useState(false);
  const [rentalDays, setRentalDays] = useState(7);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  useEffect(() => {
    const fetchPriceData = async () => {
      if (category && condition && productValue > 0) {
        try {
          // Get ML price suggestion (now async)
          const priceData = await getSuggestedPrice({ category, condition });
          setSuggestedPrice(priceData.suggestedPrice);
          
          // Get market insights
          const insights = getMarketInsights(category);
          setMarketInsights(insights);
          
          // Calculate insurance
          const insurance = calculateInsuranceFee({
            category,
            dailyRate: currentPrice || priceData.suggestedPrice,
            productValue,
            rentalDays
          });
          setInsuranceData(insurance);
          
          onInsuranceChange?.(insurance);
        } catch (error) {
          console.error('Error fetching ML price prediction:', error);
          // Fallback to a default price if ML fails
          setSuggestedPrice(15);
        }
      }
    };

    fetchPriceData();
  }, [category, condition, productValue, currentPrice, rentalDays]);

  const handleUseSuggestedPrice = () => {
    onPriceChange?.(suggestedPrice);
  };

  const handleAvailabilityToggle = async () => {
    if (!productId) return;
    
    setIsUpdatingAvailability(true);
    try {
      await toggleProductAvailability(productId, !isAvailable);
      onAvailabilityChange?.(!isAvailable);
    } catch (error) {
      console.error('Failed to update availability:', error);
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  const insuranceRecommendation = getInsuranceRecommendation(category, productValue, rentalDays);
  const isMandatory = isInsuranceMandatory(category, productValue);

  return (
    <div className="space-y-6">
      {/* Smart Pricing Section */}
      <motion.div 
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <SparklesIcon className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Smart Pricing Suggestion</h3>
          </div>
          <button
            onClick={() => setShowInsights(!showInsights)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
          >
            <ChartBarIcon className="h-4 w-4" />
            Market Insights
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <div className="text-sm text-gray-600 mb-1">AI Suggested Price</div>
            <div className="text-3xl font-bold text-blue-600">₹{suggestedPrice}</div>
            <div className="text-sm text-gray-500 mt-1">per day</div>
            <button
              onClick={handleUseSuggestedPrice}
              className="mt-3 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Use This Price
            </button>
          </div>

          {marketInsights && (
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <div className="text-sm text-gray-600 mb-2">Market Analysis</div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Demand:</span>
                  <span className={`text-sm font-medium ${
                    marketInsights.demandLevel === 'High' ? 'text-green-600' :
                    marketInsights.demandLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {marketInsights.demandLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Best Time:</span>
                  <span className="text-sm text-gray-900">{marketInsights.bestTimeToRent}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Seasonal Factor:</span>
                  <span className="text-sm text-gray-900">{(marketInsights.seasonalFactor * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {showInsights && marketInsights && (
          <motion.div 
            className="mt-4 bg-white rounded-lg p-4 border border-blue-100"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
          >
            <h4 className="font-medium text-gray-900 mb-2">Pricing Insights</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Base price for {category}: ₹{marketInsights.basePrice}/day</p>
              <p>• Current market demand is {marketInsights.demandLevel.toLowerCase()}</p>
              <p>• {marketInsights.bestTimeToRent} are typically the best times for rentals</p>
              <p>• Seasonal adjustment: {((marketInsights.seasonalFactor - 1) * 100).toFixed(1)}%</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Auto-Insurance Section */}
      <motion.div 
        className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheckIcon className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Auto-Insurance Protection</h3>
          {isMandatory && (
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
              Required
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-green-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-600">Rental Duration</span>
              <select
                value={rentalDays}
                onChange={(e) => setRentalDays(Number(e.target.value))}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value={1}>1 day</option>
                <option value={3}>3 days</option>
                <option value={7}>1 week</option>
                <option value={14}>2 weeks</option>
                <option value={30}>1 month</option>
              </select>
            </div>
            
            {insuranceData && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Daily Insurance:</span>
                  <span className="text-sm font-medium text-gray-900">₹{insuranceData.dailyInsuranceFee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Insurance:</span>
                  <span className="text-lg font-bold text-green-600">₹{insuranceData.totalInsuranceFee}</span>
                </div>
                {insuranceData.savings && (
                  <div className="flex justify-between text-green-600">
                    <span className="text-sm">Duration Savings:</span>
                    <span className="text-sm font-medium">-₹{insuranceData.savings}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {insuranceData && (
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <div className="text-sm text-gray-600 mb-2">Coverage Details</div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Damage:</span>
                  <span className="text-sm text-gray-900">₹{insuranceData.coverage.damageProtection.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Theft:</span>
                  <span className="text-sm text-gray-900">₹{insuranceData.coverage.theftProtection.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Liability:</span>
                  <span className="text-sm text-gray-900">₹{insuranceData.coverage.liabilityProtection.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 bg-white rounded-lg p-4 border border-green-100">
          <div className="flex items-start gap-2">
            <InformationCircleIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-600">
              <strong>Recommendation:</strong> {insuranceRecommendation}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Availability Toggle Section */}
      {productId && (
        <motion.div 
          className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowsRightLeftIcon className="h-6 w-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Item Availability</h3>
            </div>
            
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium ${isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                {isAvailable ? 'Available for Rent' : 'Currently Unavailable'}
              </span>
              <button
                onClick={handleAvailabilityToggle}
                disabled={isUpdatingAvailability}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                  isAvailable ? 'bg-green-600' : 'bg-gray-200'
                } ${isUpdatingAvailability ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isAvailable ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            {isAvailable ? (
              <p>Your item is currently available for rent. Toggle off to temporarily make it unavailable.</p>
            ) : (
              <p>Your item is currently unavailable for rent. Toggle on to make it available again.</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
