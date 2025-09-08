'use client';

import * as React from 'react';
import { useState, useRef, FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PhotoIcon, 
  VideoCameraIcon,
  XMarkIcon,
  SparklesIcon,
  CurrencyRupeeIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { analyzeImageCondition } from '@/lib/conditionAnalyzer';
import { getSuggestedPrice } from '@/lib/mlService';
import { saveProduct, uploadProductImages } from '@/lib/productService';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';

interface ProductData {
  name: string;
  category: string;
  description: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  originalPrice: number;
  dailyRate: number;
  images: File[];
  videos: File[];
}

interface ConditionAnalysis {
  suggestedCondition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  confidence: number;
  issues: string[];
  recommendations: string[];
  qualityScore: number;
  baselineFingerprint?: any; // Optional field from conditionAnalyzer.ts
}

interface PricingData {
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
  basePrice?: number;
  honorScoreAdjustment?: number;
  distanceAdjustment?: number;
  demandAdjustment?: number;
  competitionAdjustment?: number;
  min?: number;
  max?: number;
}

const CATEGORIES = [
  'Electronics',
  'Tools & Equipment',
  'Appliances',
  'Furniture',
  'Sports & Fitness',
  'Outdoor & Camping',
  'Photography',
  'Party & Events',
  'Home & Garden',
  'Vehicles',
  'Other'
];

const CONDITIONS = [
  { value: 'new', label: 'New', description: 'Brand new, never used' },
  { value: 'like_new', label: 'Like New', description: 'Barely used, excellent condition' },
  { value: 'good', label: 'Good', description: 'Used but well maintained' },
  { value: 'fair', label: 'Fair', description: 'Shows wear but fully functional' },
  { value: 'poor', label: 'Poor', description: 'Heavy wear, may need repairs' }
];

const AddProductPage: FC = () => {
  const router = useRouter();
  const { currentUser: user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [conditionAnalysis, setConditionAnalysis] = useState<ConditionAnalysis>({
    suggestedCondition: 'good',
    confidence: 0,
    issues: [],
    recommendations: [],
    qualityScore: 0
  } as ConditionAnalysis);
  const [pricingData, setPricingData] = useState<PricingData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [productData, setProductData] = useState<ProductData>({
    name: '',
    category: '',
    description: '',
    condition: 'good',
    originalPrice: 0,
    dailyRate: 0,
    images: [],
    videos: []
  });

  const handleFileUpload = async (files: FileList | null, type: 'images' | 'videos') => {
    if (!files) return;

    const newFiles = Array.from(files);
    
    // Validate file sizes
    const maxImageSize = 5 * 1024 * 1024; // 5MB
    const maxVideoSize = 50 * 1024 * 1024; // 50MB
    
    const validFiles = newFiles.filter(file => {
      if (type === 'images') {
        return file.type.startsWith('image/') && file.size <= maxImageSize;
      } else {
        return file.type.startsWith('video/') && file.size <= maxVideoSize;
      }
    });

    setProductData(prev => ({
      ...prev,
      [type]: [...prev[type], ...validFiles]
    }));

    // Analyze first image for condition if it's an image upload
    if (type === 'images' && validFiles.length > 0) {
      setIsLoading(true);
      try {
        const analysis = await analyzeImageCondition(validFiles[0]);
        setConditionAnalysis(analysis);
        
        // Auto-suggest condition based on analysis
        if (analysis.confidence > 0.7) {
          setProductData(prev => ({
            ...prev,
            condition: analysis.suggestedCondition
          }));
        }
      } catch (error) {
        console.error('Error analyzing image:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const removeFile = (index: number, type: 'images' | 'videos') => {
    setProductData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const handleGetPriceSuggestion = async () => {
    if (!productData.category || !productData.condition) return;

    setIsLoading(true);
    try {
      const pricing = await getSuggestedPrice({
        category: productData.category.toLowerCase(),
        condition: productData.condition
      });
      setPricingData(pricing);
      setProductData(prev => ({
        ...prev,
        dailyRate: pricing.suggestedPrice
      }));
    } catch (error) {
      console.error('Error getting price suggestion:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    
    setIsLoading(true);

    try {
      // Upload media files first
      const mediaUrls = await uploadProductImages([...productData.images, ...productData.videos]);
      
      // Get current user data
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      
      // Save product data to Firestore
      const productId = await saveProduct({
        ...productData,
        // Assuming uploadProductImages maintains the order of files
        imageUrls: mediaUrls.slice(0, productData.images.length),
        videoUrls: mediaUrls.slice(productData.images.length),
        ownerId: user.uid,
        ownerName: userData?.displayName || 'Anonymous',
        ownerPhoto: userData?.photoURL || '',
        conditionAnalysis,
        pricingData,
        createdAt: new Date(),
        isAvailable: true,
        status: 'active',
        views: 0,
        bookings: [],
        rating: 0,
        totalRatings: 0
      });

      // Update user's products array
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        products: arrayUnion(productId)
      });

      router.push(`/dashboard/my-products?success=product-added&id=${productId}`);
    } catch (error) {
      console.error('Error saving product:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsLoading(false);
    }
  };

  const canProceedToStep2 = productData.images.length > 0 && 
    productData.name.trim() !== '' && 
    productData.category.trim() !== '' && 
    productData.description.trim() !== '';
  const canProceedToStep3 = canProceedToStep2 && productData.originalPrice > 0 && productData.dailyRate > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Product</h1>
          <p className="text-gray-600">List your item for rent in just a few easy steps</p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex justify-between items-center">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex flex-col items-center">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-semibold ${
                  currentStep > step ? 'bg-green-500' : currentStep === step ? 'bg-blue-600' : 'bg-gray-300'
                }`}>
                  {step}
                </div>
                <div className={`h-1 w-full mt-2 ${
                  currentStep > step ? 'bg-green-500' : currentStep === step ? 'bg-blue-300' : 'bg-gray-200'
                }`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Photos & Details</span>
            <span>Pricing</span>
            <span>Review</span>
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Product Details Section */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6 transition-all duration-200 hover:shadow-md">
                  <h3 className="text-lg font-semibold mb-4">Media Upload</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Photos (Max 5MB each)
                    </label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition-colors"
                    >
                      <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Click to upload photos</p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e.target.files, 'images')}
                      className="hidden"
                    />
                  </div>

                  {/* Video Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Videos (Max 50MB each)
                    </label>
                    <div
                      onClick={() => videoInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition-colors"
                    >
                      <VideoCameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Click to upload videos</p>
                    </div>
                    <input
                      ref={videoInputRef}
                      type="file"
                      multiple
                      accept="video/*"
                      onChange={(e) => handleFileUpload(e.target.files, 'videos')}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* File Previews */}
                {(productData.images.length > 0 || productData.videos.length > 0) && (
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Uploaded Files</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {productData.images.map((file, index) => (
                        <div key={`image-${index}`} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <button
                            onClick={() => removeFile(index, 'images')}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      {productData.videos.map((file, index) => (
                        <div key={`video-${index}`} className="relative">
                          <div className="w-full h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                            <VideoCameraIcon className="h-8 w-8 text-gray-500" />
                          </div>
                          <button
                            onClick={() => removeFile(index, 'videos')}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Condition Analysis */}
              {conditionAnalysis && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-50 rounded-lg p-6 border border-blue-200"
                >
                  <div className="flex items-center mb-3">
                    <SparklesIcon className="h-6 w-6 text-blue-600 mr-2" />
                    <h4 className="text-lg font-semibold text-blue-900">AI Condition Analysis</h4>
                  </div>
                  <div className="space-y-2">
                    <p className="text-blue-800">
                      <strong>Detected Condition:</strong> {conditionAnalysis.suggestedCondition}
                    </p>
                    <p className="text-blue-800">
                      <strong>Confidence:</strong> {(conditionAnalysis.confidence * 100).toFixed(1)}%
                    </p>
                    {conditionAnalysis.issues.length > 0 && (
                      <div>
                        <strong className="text-blue-800">Issues Found:</strong>
                        <ul className="list-disc list-inside text-blue-700 ml-4">
                          {conditionAnalysis.issues.map((issue, index) => (
                            <li key={index}>{issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              </div>

              {/* Product Details Form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Product Details</h2>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="product-name" className="block text-sm font-medium text-gray-700">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="product-name"
                        type="text"
                        value={productData.name}
                        onChange={(e) => setProductData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 placeholder-gray-400 transition-all duration-200 hover:border-gray-300"
                        placeholder="Enter product name"
                        required
                        aria-required="true"
                      />
                      {productData.name && (
                        <button 
                          type="button"
                          onClick={() => setProductData(prev => ({ ...prev, name: '' }))}
                          className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                          aria-label="Clear product name"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                    {!productData.name && (
                      <p className="mt-1 text-sm text-red-600">Product name is required</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="product-category" className="block text-sm font-medium text-gray-700">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={productData.category}
                        onChange={(e) => setProductData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-4 py-3 appearance-none bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 cursor-pointer transition-all duration-200 hover:border-gray-300"
                      >
                        <option value="">Select a category</option>
                        {CATEGORIES.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description *
                    <span className="ml-2 text-xs text-gray-500 font-normal">
                      {productData.description.length}/500
                    </span>
                  </label>
                  <div className="relative">
                    <textarea
                      value={productData.description}
                      onChange={(e) => {
                        if (e.target.value.length <= 500) {
                          setProductData(prev => ({ ...prev, description: e.target.value }))
                        }
                      }}
                      rows={4}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 placeholder-gray-400 resize-none transition-all duration-200 hover:border-gray-300"
                      placeholder="Describe your item, its features, and any important details..."
                    />
                    <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {productData.description.length}/500
                      </span>
                      {productData.description && (
                        <button 
                          onClick={() => setProductData(prev => ({ ...prev, description: '' }))}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          type="button"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Condition *
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {CONDITIONS.map(condition => (
                      <label
                        key={condition.value}
                        className={`cursor-pointer border-2 rounded-xl p-3 transition-all duration-200 flex flex-col ${
                          productData.condition === condition.value
                            ? 'border-blue-500 bg-blue-50 shadow-sm'
                            : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="condition"
                          value={condition.value}
                          checked={productData.condition === condition.value}
                          onChange={(e) => setProductData(prev => ({ ...prev, condition: e.target.value as any }))}
                          className="sr-only"
                        />
                        <div className="font-medium text-gray-900">{condition.label}</div>
                        <div className="text-sm text-gray-600">{condition.description}</div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Original Purchase Price (₹)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500">₹</span>
                        </div>
                        <input
                          type="number"
                          value={productData.originalPrice || ''}
                          onChange={(e) => setProductData(prev => ({ 
                            ...prev, 
                            originalPrice: Math.max(0, Number(e.target.value))
                          }))}
                          className="w-full pl-8 pr-12 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="50,000"
                          min="0"
                        />
                        {productData.originalPrice > 0 && (
                          <button 
                            onClick={() => setProductData(prev => ({ ...prev, originalPrice: 0 }))}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-end">
                <button
                  onClick={() => setCurrentStep(2)}
                  disabled={!canProceedToStep2}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  Next: Pricing
                  <ArrowRightIcon className="h-5 w-5 ml-2" />
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* AI Price Suggestion */}
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Smart Pricing</h3>
                  <button
                    onClick={handleGetPriceSuggestion}
                    disabled={isLoading || !productData.category || !productData.condition}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                  >
                    <SparklesIcon className="h-5 w-5 mr-2" />
                    {isLoading ? 'Analyzing...' : 'Get AI Suggestion'}
                  </button>
                </div>

                {pricingData && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-50 rounded-lg p-4 border border-green-200"
                  >
                    <div className="flex items-center mb-3">
                      <CurrencyRupeeIcon className="h-6 w-6 text-green-600 mr-2" />
                      <h4 className="text-lg font-semibold text-green-900">AI Price Recommendation</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">₹{pricingData.suggestedPrice}</div>
                        <div className="text-sm text-green-700">Suggested Price</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600">
                          ₹{pricingData.priceRange.min} - ₹{pricingData.priceRange.max}
                        </div>
                        <div className="text-sm text-green-700">Price Range</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600">{pricingData.confidence}%</div>
                        <div className="text-sm text-green-700">Confidence</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Rental Rate (₹) *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500">₹</span>
                    </div>
                    <input
                      type="number"
                      value={productData.dailyRate || ''}
                      onChange={(e) => setProductData(prev => ({ ...prev, dailyRate: Number(e.target.value) }))}
                      className="w-full pl-8 pr-12 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      placeholder="500"
                      min="1"
                    />
                    {productData.dailyRate > 0 && (
                      <button 
                        onClick={() => setProductData(prev => ({ ...prev, dailyRate: 0 }))}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Set your daily rental rate. Consider the original price, condition, and market demand.
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 flex items-center"
                >
                  <ArrowLeftIcon className="h-5 w-5 mr-2" />
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  disabled={!canProceedToStep3}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  Next: Review
                  <ArrowRightIcon className="h-5 w-5 ml-2" />
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Review Summary */}
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Review Your Listing</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Product Details</h4>
                    <dl className="space-y-2 text-sm">
                      <div>
                        <dt className="text-gray-600">Name:</dt>
                        <dd className="font-medium">{productData.name}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-600">Category:</dt>
                        <dd className="font-medium">{productData.category}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-600">Condition:</dt>
                        <dd className="font-medium capitalize">{productData.condition.replace('_', ' ')}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-600">Original Price:</dt>
                        <dd className="font-medium">₹{productData.originalPrice.toLocaleString()}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-600">Daily Rate:</dt>
                        <dd className="font-medium text-green-600">₹{productData.dailyRate}</dd>
                      </div>
                    </dl>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Media Files</h4>
                    <div className="text-sm space-y-1">
                      <p>{productData.images.length} photo(s) uploaded</p>
                      <p>{productData.videos.length} video(s) uploaded</p>
                    </div>
                    
                    {productData.images.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {productData.images.slice(0, 3).map((file, index) => (
                          <img
                            key={index}
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-16 object-cover rounded"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-700 text-sm">{productData.description}</p>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="bg-gray-50 rounded-lg p-6 border">
                <h4 className="font-medium text-gray-900 mb-3">Terms & Conditions</h4>
                <div className="text-sm text-gray-700 space-y-2">
                  <p>• Your item will be covered by our comprehensive insurance policy</p>
                  <p>• Platform fee of 10% applies to all successful rentals</p>
                  <p>• You can modify or pause your listing anytime</p>
                  <p>• Payments are processed securely through our escrow system</p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 flex items-center"
                >
                  <ArrowLeftIcon className="h-5 w-5 mr-2" />
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="bg-green-600 text-white px-8 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Publishing...
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon className="h-5 w-5 mr-2" />
                      Publish Listing
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AddProductPage;
