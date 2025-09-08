'use client';
import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiVideo, FiUpload, FiCheck, FiX, FiAlertTriangle, FiEye, FiShield } from 'react-icons/fi';

interface VerificationPageProps {
  params: {
    bookingId: string;
  };
}

interface VerificationData {
  bookingId: string;
  productName: string;
  stage: 'before_rental' | 'after_rental';
  userType: 'lender' | 'renter' | 'delivery_agent';
  existingMedia?: {
    images: string[];
    videos: string[];
    timestamp: string;
    uploader: string;
  };
}

interface AIAnalysisResult {
  status: 'no_damage' | 'damage_detected' | 'processing' | 'error';
  confidence: number;
  damages?: Array<{
    type: 'scratch' | 'crack' | 'dent' | 'missing_part' | 'discoloration';
    severity: 'minor' | 'moderate' | 'major';
    location: string;
    confidence: number;
  }>;
  comparison?: {
    beforeImage: string;
    afterImage: string;
    differences: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
      type: string;
    }>;
  };
}

export default function VerificationPage({ params }: VerificationPageProps) {
  const [verification, setVerification] = useState<VerificationData>({
    bookingId: params.bookingId,
    productName: "Apple 20W USB-C Power Adapter",
    stage: 'before_rental',
    userType: 'lender'
  });
  
  const [capturedMedia, setCapturedMedia] = useState<{
    images: string[];
    videos: string[];
  }>({ images: [], videos: [] });
  
  const [isRecording, setIsRecording] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState<'capture' | 'review' | 'analysis' | 'result'>('capture');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: true 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedMedia(prev => ({
          ...prev,
          images: [...prev.images, imageData]
        }));
      }
    }
  }, []);

  const startVideoRecording = useCallback(() => {
    if (streamRef.current) {
      const mediaRecorder = new MediaRecorder(streamRef.current);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        setCapturedMedia(prev => ({
          ...prev,
          videos: [...prev.videos, videoUrl]
        }));
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    }
  }, []);

  const stopVideoRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const analyzeWithAI = async () => {
    setIsAnalyzing(true);
    setStep('analysis');
    
    // Simulate AI analysis with OpenCV + YOLOv8
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock AI analysis result
    const mockResult: AIAnalysisResult = {
      status: Math.random() > 0.3 ? 'no_damage' : 'damage_detected',
      confidence: 0.92,
      damages: Math.random() > 0.3 ? undefined : [
        {
          type: 'scratch',
          severity: 'minor',
          location: 'Top surface, near USB-C port',
          confidence: 0.87
        }
      ],
      comparison: {
        beforeImage: '/api/placeholder/300/300',
        afterImage: capturedMedia.images[0] || '/api/placeholder/300/300',
        differences: Math.random() > 0.3 ? [] : [
          { x: 120, y: 80, width: 30, height: 15, type: 'scratch' }
        ]
      }
    };
    
    setAiAnalysis(mockResult);
    setIsAnalyzing(false);
    setStep('result');
  };

  const getStageTitle = () => {
    switch (verification.stage) {
      case 'before_rental':
        return verification.userType === 'lender' ? 'Pre-Rental Condition Documentation' : 'Pickup Verification';
      case 'after_rental':
        return verification.userType === 'renter' ? 'Return Condition Documentation' : 'Drop-off Verification';
      default:
        return 'Damage Verification';
    }
  };

  const getUserTypeLabel = () => {
    switch (verification.userType) {
      case 'lender': return 'Product Owner';
      case 'renter': return 'Renter';
      case 'delivery_agent': return 'Delivery Agent';
      default: return 'User';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{getStageTitle()}</h1>
          <p className="text-gray-600">
            Booking ID: <span className="font-mono font-medium">{verification.bookingId}</span>
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Product: {verification.productName} • Role: {getUserTypeLabel()}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {['Capture', 'Review', 'AI Analysis', 'Result'].map((stepName, index) => {
              const stepKey = ['capture', 'review', 'analysis', 'result'][index];
              const isActive = step === stepKey;
              const isCompleted = ['capture', 'review', 'analysis', 'result'].indexOf(step) > index;
              
              return (
                <div key={stepName} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                    isCompleted ? 'bg-green-500 text-white' : 
                    isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {isCompleted ? <FiCheck className="h-5 w-5" /> : index + 1}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {stepName}
                  </span>
                  {index < 3 && <div className="w-8 h-0.5 bg-gray-300 mx-4" />}
                </div>
              );
            })}
          </div>
        </div>

        {step === 'capture' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Camera View */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiCamera className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Document Product Condition</h3>
              </div>
              
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden mb-4 relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  onLoadedMetadata={startCamera}
                />
                <canvas ref={canvasRef} className="hidden" />
                
                {/* Camera Controls */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                  <button
                    onClick={capturePhoto}
                    className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors"
                  >
                    <FiCamera className="h-6 w-6 text-gray-700" />
                  </button>
                  
                  <button
                    onClick={isRecording ? stopVideoRecording : startVideoRecording}
                    className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                      isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <FiVideo className={`h-6 w-6 ${isRecording ? 'text-white' : 'text-gray-700'}`} />
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FiEye className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">Capture Guidelines</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Take multiple photos from different angles</li>
                      <li>• Record a 360° video showing all surfaces</li>
                      <li>• Ensure good lighting and focus</li>
                      <li>• Highlight any existing damage or wear</li>
                      <li>• Include serial numbers and identifying marks</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Captured Media Preview */}
            {(capturedMedia.images.length > 0 || capturedMedia.videos.length > 0) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Captured Media</h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {capturedMedia.images.map((image, index) => (
                    <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img src={image} alt={`Capture ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                  
                  {capturedMedia.videos.map((video, index) => (
                    <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
                      <video src={video} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <FiVideo className="h-8 w-8 text-white drop-shadow-lg" />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setStep('review')}
                  disabled={capturedMedia.images.length === 0 && capturedMedia.videos.length === 0}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Review Captured Media
                </button>
              </div>
            )}
          </motion.div>
        )}

        {step === 'review' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Documentation</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Photos ({capturedMedia.images.length})</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {capturedMedia.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Photo ${index + 1}`}
                        className="aspect-square object-cover rounded-lg border border-gray-200"
                      />
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Videos ({capturedMedia.videos.length})</h4>
                  <div className="space-y-2">
                    {capturedMedia.videos.map((video, index) => (
                      <video
                        key={index}
                        src={video}
                        controls
                        className="w-full rounded-lg border border-gray-200"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep('capture')}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Capture More
                </button>
                <button
                  onClick={analyzeWithAI}
                  className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Start AI Analysis
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'analysis' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Analysis in Progress</h3>
              <p className="text-gray-600 mb-4">
                Our AI system is comparing images using OpenCV and YOLOv8 for damage detection...
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Processing images...</span>
                  <span>92%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'result' && aiAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Analysis Result */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-center mb-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  aiAnalysis.status === 'no_damage' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {aiAnalysis.status === 'no_damage' ? (
                    <FiCheck className="h-8 w-8 text-green-600" />
                  ) : (
                    <FiAlertTriangle className="h-8 w-8 text-red-600" />
                  )}
                </div>
                
                <h3 className={`text-2xl font-bold mb-2 ${
                  aiAnalysis.status === 'no_damage' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {aiAnalysis.status === 'no_damage' ? 'No Damage Detected ✅' : 'Damage Detected ❌'}
                </h3>
                
                <p className="text-gray-600">
                  AI Confidence: {(aiAnalysis.confidence * 100).toFixed(1)}%
                </p>
              </div>

              {aiAnalysis.damages && aiAnalysis.damages.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-red-900 mb-3">Detected Issues:</h4>
                  <div className="space-y-2">
                    {aiAnalysis.damages.map((damage, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <FiAlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                        <div className="text-sm">
                          <div className="font-medium text-red-900">
                            {damage.type.replace('_', ' ').toUpperCase()} - {damage.severity.toUpperCase()}
                          </div>
                          <div className="text-red-700">
                            Location: {damage.location}
                          </div>
                          <div className="text-red-600">
                            Confidence: {(damage.confidence * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Image Comparison */}
              {aiAnalysis.comparison && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">Before vs After Comparison</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Before Rental</p>
                      <img
                        src={aiAnalysis.comparison.beforeImage}
                        alt="Before"
                        className="w-full aspect-square object-cover rounded-lg border border-gray-200"
                      />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">After Rental</p>
                      <div className="relative">
                        <img
                          src={aiAnalysis.comparison.afterImage}
                          alt="After"
                          className="w-full aspect-square object-cover rounded-lg border border-gray-200"
                        />
                        {aiAnalysis.comparison.differences.map((diff, index) => (
                          <div
                            key={index}
                            className="absolute border-2 border-red-500 bg-red-500 bg-opacity-20"
                            style={{
                              left: `${(diff.x / 300) * 100}%`,
                              top: `${(diff.y / 300) * 100}%`,
                              width: `${(diff.width / 300) * 100}%`,
                              height: `${(diff.height / 300) * 100}%`
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button className="flex-1 border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Dispute Result
                </button>
                <button className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  Confirm & Submit
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
