'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  analyzeVideoForDamage, 
  compareVideoAnalyses, 
  getCurrentLocation,
  saveDeliveryVerification,
  VideoAnalysisResult,
  ComparisonResult 
} from '@/lib/deliveryVerificationService';
import { getBookingById, BookingRequest } from '@/lib/bookingService';
import { toast } from 'sonner';

export default function DeliveryVerificationPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;
  
  const [booking, setBooking] = useState<BookingRequest | null>(null);
  const [stage, setStage] = useState<'pickup' | 'delivery'>('pickup');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [pickupVideo, setPickupVideo] = useState<File | null>(null);
  const [deliveryVideo, setDeliveryVideo] = useState<File | null>(null);
  const [pickupAnalysis, setPickupAnalysis] = useState<VideoAnalysisResult | null>(null);
  const [deliveryAnalysis, setDeliveryAnalysis] = useState<VideoAnalysisResult | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [location, setLocation] = useState<any>(null);
  const [notes, setNotes] = useState('');
  
  const pickupVideoRef = useRef<HTMLInputElement>(null);
  const deliveryVideoRef = useRef<HTMLInputElement>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    fetchBooking();
    getLocation();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const bookingData = await getBookingById(bookingId);
      if (!bookingData) {
        toast.error('Booking not found');
        router.push('/dashboard');
        return;
      }
      setBooking(bookingData);
    } catch (error) {
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async () => {
    try {
      const currentLocation = await getCurrentLocation();
      setLocation(currentLocation);
    } catch (error) {
      console.error('Failed to get location:', error);
    }
  };

  const handleVideoUpload = async (file: File, stage: 'pickup' | 'delivery') => {
    if (stage === 'pickup') {
      setPickupVideo(file);
    } else {
      setDeliveryVideo(file);
    }

    // Show video preview
    if (videoPreviewRef.current) {
      videoPreviewRef.current.src = URL.createObjectURL(file);
    }

    // Analyze video
    setAnalyzing(true);
    try {
      const analysis = await analyzeVideoForDamage(file);
      
      if (stage === 'pickup') {
        setPickupAnalysis(analysis);
        toast.success('Pickup video analyzed successfully');
      } else {
        setDeliveryAnalysis(analysis);
        toast.success('Delivery video analyzed successfully');
        
        // If both videos are analyzed, compare them
        if (pickupAnalysis) {
          const comparison = compareVideoAnalyses(pickupAnalysis, analysis);
          setComparisonResult(comparison);
        }
      }
    } catch (error) {
      toast.error('Failed to analyze video');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!pickupVideo || !deliveryVideo || !pickupAnalysis || !deliveryAnalysis || !comparisonResult) {
      toast.error('Please upload and analyze both videos');
      return;
    }

    setUploading(true);
    try {
      await saveDeliveryVerification(
        bookingId,
        pickupVideo,
        deliveryVideo,
        pickupAnalysis,
        deliveryAnalysis,
        comparisonResult,
        location,
        notes
      );
      
      toast.success('Delivery verification completed successfully');
      router.push('/dashboard');
    } catch (error) {
      console.error('Verification submission error:', error);
      toast.error('Failed to submit verification');
    } finally {
      setUploading(false);
    }
  };

  const getDamageIcon = (type: string) => {
    switch (type) {
      case 'scratch': return 'gesture';
      case 'dent': return 'radio_button_unchecked';
      case 'crack': return 'call_split';
      case 'discoloration': return 'palette';
      default: return 'warning';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return 'text-red-600 bg-red-100';
      case 'moderate': return 'text-orange-600 bg-orange-100';
      case 'minor': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading delivery details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-gray-800"
            >
              <span className="material-icons mr-1">arrow_back</span>
              Back
            </button>
          </div>
          
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="material-icons text-blue-600 text-2xl">local_shipping</span>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Delivery Verification</h1>
              <p className="text-gray-600 mt-1">{booking?.productName}</p>
              <p className="text-sm text-gray-500 mt-1">Booking ID: {bookingId}</p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center mt-6 space-x-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNum ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {stepNum}
                </div>
                <span className={`ml-2 text-sm ${step >= stepNum ? 'text-blue-500' : 'text-gray-500'}`}>
                  {stepNum === 1 ? 'Pickup Video' : stepNum === 2 ? 'Delivery Video' : 'Verification'}
                </span>
                {stepNum < 3 && <div className="w-12 h-0.5 bg-gray-200 ml-4" />}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Step 1: Pickup Video */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Record Pickup Condition</h2>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <span className="material-icons text-blue-600 mr-2 mt-0.5">info</span>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Instructions:</p>
                    <ul className="space-y-1">
                      <li>• Record a 360° video of the item before pickup</li>
                      <li>• Focus on all surfaces, edges, and potential damage areas</li>
                      <li>• Ensure good lighting and steady recording</li>
                      <li>• Video should be 30-60 seconds long</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Video Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Pickup Video *
                  </label>
                  <div 
                    onClick={() => pickupVideoRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                  >
                    <span className="material-icons text-4xl text-gray-400 mb-2">videocam</span>
                    <p className="text-gray-600">Click to upload pickup video</p>
                    <p className="text-sm text-gray-400 mt-1">MP4, MOV up to 100MB</p>
                  </div>
                  <input
                    ref={pickupVideoRef}
                    type="file"
                    accept="video/*"
                    onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0], 'pickup')}
                    className="hidden"
                  />
                </div>

                {/* Video Preview */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video Preview
                  </label>
                  <video
                    ref={videoPreviewRef}
                    controls
                    className="w-full h-48 bg-gray-100 rounded-lg"
                    style={{ display: pickupVideo ? 'block' : 'none' }}
                  />
                  {!pickupVideo && (
                    <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-gray-400">No video uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Analysis Results */}
              {analyzing && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                    <span className="text-blue-700">Analyzing video for damage detection...</span>
                  </div>
                </div>
              )}

              {pickupAnalysis && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-3">Pickup Analysis Complete</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Condition:</span>
                      <div className="font-medium capitalize">{pickupAnalysis.overallCondition}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Confidence:</span>
                      <div className="font-medium">{pickupAnalysis.confidence}%</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Damages Found:</span>
                      <div className="font-medium">{pickupAnalysis.detectedDamages.length}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Video Quality:</span>
                      <div className="font-medium">{pickupAnalysis.avgQuality.toFixed(0)}%</div>
                    </div>
                  </div>
                  
                  {pickupAnalysis.detectedDamages.length > 0 && (
                    <div className="mt-4">
                      <h5 className="font-medium text-gray-800 mb-2">Detected Issues:</h5>
                      <div className="space-y-2">
                        {pickupAnalysis.detectedDamages.slice(0, 3).map((damage, index) => (
                          <div key={index} className="flex items-center text-sm">
                            <span className="material-icons text-orange-500 text-sm mr-2">
                              {getDamageIcon(damage.type)}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium mr-2 ${getSeverityColor(damage.severity)}`}>
                              {damage.severity}
                            </span>
                            <span className="text-gray-700">{damage.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <Button 
                onClick={() => setStep(2)}
                disabled={!pickupVideo || !pickupAnalysis}
                className="px-8 py-2"
              >
                Next: Record Delivery
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Delivery Video */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Record Delivery Condition</h2>
              
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <span className="material-icons text-orange-600 mr-2 mt-0.5">warning</span>
                  <div className="text-sm text-orange-800">
                    <p className="font-medium mb-1">Critical Step:</p>
                    <ul className="space-y-1">
                      <li>• Record the item in the same way as pickup video</li>
                      <li>• AI will compare both videos for damage detection</li>
                      <li>• Any new damage will be automatically flagged</li>
                      <li>• This protects both the delivery agent and customer</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Video Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Delivery Video *
                  </label>
                  <div 
                    onClick={() => deliveryVideoRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                  >
                    <span className="material-icons text-4xl text-gray-400 mb-2">videocam</span>
                    <p className="text-gray-600">Click to upload delivery video</p>
                    <p className="text-sm text-gray-400 mt-1">MP4, MOV up to 100MB</p>
                  </div>
                  <input
                    ref={deliveryVideoRef}
                    type="file"
                    accept="video/*"
                    onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0], 'delivery')}
                    className="hidden"
                  />
                </div>

                {/* Video Preview */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video Preview
                  </label>
                  <video
                    controls
                    className="w-full h-48 bg-gray-100 rounded-lg"
                    style={{ display: deliveryVideo ? 'block' : 'none' }}
                    src={deliveryVideo ? URL.createObjectURL(deliveryVideo) : ''}
                  />
                  {!deliveryVideo && (
                    <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-gray-400">No video uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Analysis Results */}
              {analyzing && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                    <span className="text-blue-700">Analyzing delivery video and comparing with pickup...</span>
                  </div>
                </div>
              )}

              {deliveryAnalysis && comparisonResult && (
                <div className="mt-6 space-y-4">
                  {/* Delivery Analysis */}
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-3">Delivery Analysis Complete</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Condition:</span>
                        <div className="font-medium capitalize">{deliveryAnalysis.overallCondition}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Confidence:</span>
                        <div className="font-medium">{deliveryAnalysis.confidence}%</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Damages Found:</span>
                        <div className="font-medium">{deliveryAnalysis.detectedDamages.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Video Quality:</span>
                        <div className="font-medium">{deliveryAnalysis.avgQuality.toFixed(0)}%</div>
                      </div>
                    </div>
                  </div>

                  {/* Comparison Results */}
                  <div className={`p-4 rounded-lg ${
                    comparisonResult.hasMismatch 
                      ? comparisonResult.riskLevel === 'high' ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'
                      : 'bg-green-50 border border-green-200'
                  }`}>
                    <div className="flex items-center mb-3">
                      <span className={`material-icons mr-2 ${
                        comparisonResult.hasMismatch 
                          ? comparisonResult.riskLevel === 'high' ? 'text-red-600' : 'text-yellow-600'
                          : 'text-green-600'
                      }`}>
                        {comparisonResult.hasMismatch ? 'warning' : 'check_circle'}
                      </span>
                      <h4 className={`font-medium ${
                        comparisonResult.hasMismatch 
                          ? comparisonResult.riskLevel === 'high' ? 'text-red-800' : 'text-yellow-800'
                          : 'text-green-800'
                      }`}>
                        {comparisonResult.hasMismatch ? 'Potential Damage Detected' : 'No New Damage Detected'}
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-gray-600">Risk Level:</span>
                        <div className={`font-medium capitalize ${
                          comparisonResult.riskLevel === 'high' ? 'text-red-600' : 
                          comparisonResult.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {comparisonResult.riskLevel}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">New Damages:</span>
                        <div className="font-medium">{comparisonResult.newDamages.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Confidence:</span>
                        <div className="font-medium">{comparisonResult.comparisonConfidence}%</div>
                      </div>
                    </div>

                    {comparisonResult.newDamages.length > 0 && (
                      <div className="mb-4">
                        <h5 className="font-medium text-gray-800 mb-2">New Issues Detected:</h5>
                        <div className="space-y-2">
                          {comparisonResult.newDamages.map((damage, index) => (
                            <div key={index} className="flex items-center text-sm">
                              <span className="material-icons text-red-500 text-sm mr-2">
                                {getDamageIcon(damage.type)}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs font-medium mr-2 ${getSeverityColor(damage.severity)}`}>
                                {damage.severity}
                              </span>
                              <span className="text-gray-700">{damage.description}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {comparisonResult.recommendations.length > 0 && (
                      <div>
                        <h5 className="font-medium text-gray-800 mb-2">Recommendations:</h5>
                        <ul className="space-y-1 text-sm text-gray-700">
                          {comparisonResult.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start">
                              <span className="material-icons text-blue-500 text-sm mr-2 mt-0.5">arrow_right</span>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add any additional observations or notes about the delivery..."
                />
              </div>
            </div>

            <div className="flex justify-between">
              <Button 
                onClick={() => setStep(1)}
                variant="outline"
                className="px-8 py-2"
              >
                Back
              </Button>
              <Button 
                onClick={() => setStep(3)}
                disabled={!deliveryVideo || !deliveryAnalysis}
                className="px-8 py-2"
              >
                Next: Complete Verification
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Final Verification */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Complete Verification</h2>
              
              {/* Summary */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Verification Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Pickup Condition</h4>
                    <div className="text-sm space-y-1">
                      <p>Overall: <span className="font-medium capitalize">{pickupAnalysis?.overallCondition}</span></p>
                      <p>Damages: <span className="font-medium">{pickupAnalysis?.detectedDamages.length || 0}</span></p>
                      <p>Confidence: <span className="font-medium">{pickupAnalysis?.confidence}%</span></p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Delivery Condition</h4>
                    <div className="text-sm space-y-1">
                      <p>Overall: <span className="font-medium capitalize">{deliveryAnalysis?.overallCondition}</span></p>
                      <p>Damages: <span className="font-medium">{deliveryAnalysis?.detectedDamages.length || 0}</span></p>
                      <p>Confidence: <span className="font-medium">{deliveryAnalysis?.confidence}%</span></p>
                    </div>
                  </div>
                </div>
                
                {comparisonResult && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-700 mb-2">Comparison Result</h4>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      comparisonResult.hasMismatch 
                        ? comparisonResult.riskLevel === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      <span className="material-icons text-sm mr-1">
                        {comparisonResult.hasMismatch ? 'warning' : 'check_circle'}
                      </span>
                      {comparisonResult.hasMismatch ? `${comparisonResult.newDamages.length} New Issues` : 'No New Damage'}
                    </div>
                  </div>
                )}
              </div>

              {/* Location Info */}
              {location && (
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-blue-800 mb-2">Verification Location</h4>
                  <p className="text-sm text-blue-700">{location.address}</p>
                  <p className="text-xs text-blue-600 mt-1">
                    Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </p>
                </div>
              )}

              <div className="text-center">
                <p className="text-gray-600 mb-6">
                  By completing this verification, you confirm that the videos accurately represent 
                  the condition of the item at pickup and delivery.
                </p>
                
                <Button
                  onClick={handleSubmit}
                  disabled={uploading}
                  className="px-8 py-3 text-lg"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting Verification...
                    </>
                  ) : (
                    'Complete Verification'
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
