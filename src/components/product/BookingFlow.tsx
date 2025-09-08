'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
  FiCreditCard,
  FiShield,
  FiTruck,
  FiCalendar,
  FiUser,
  FiPhone,
  FiMapPin
} from 'react-icons/fi';

interface BookingFlowProps {
  product: any;
  selectedDates: { start: Date | null; end: Date | null };
  deliveryOption: 'pickup' | 'delivery';
  onClose: () => void;
}

interface BookingData {
  renterDetails: {
    name: string;
    phone: string;
    email: string;
    address?: string;
  };
  paymentMethod: 'card' | 'upi' | 'netbanking';
  agreesToTerms: boolean;
  honorScore: number;
}

interface BookingValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export default function BookingFlow({ product, selectedDates, deliveryOption, onClose }: BookingFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingData, setBookingData] = useState<BookingData>({
    renterDetails: {
      name: '',
      phone: '',
      email: '',
      address: ''
    },
    paymentMethod: 'upi',
    agreesToTerms: false,
    honorScore: 85 // Mock user honor score
  });
  const [validation, setValidation] = useState<BookingValidation>({
    isValid: false,
    errors: [],
    warnings: []
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Calculate pricing
  const rentalDays = selectedDates.start && selectedDates.end ? 
    Math.ceil((selectedDates.end.getTime() - selectedDates.start.getTime()) / (1000 * 3600 * 24)) + 1 : 0;
  const baseTotal = product.basePrice * rentalDays;
  const insuranceFee = Math.max(5, Math.ceil(product.basePrice * 0.5)) * rentalDays;
  const deliveryFee = deliveryOption === 'delivery' ? 35 : 0;
  const platformFee = Math.ceil(baseTotal * 0.10);
  const gst = Math.ceil((platformFee + insuranceFee) * 0.18);
  const totalAmount = baseTotal + insuranceFee + deliveryFee + platformFee + gst;

  useEffect(() => {
    validateBooking();
  }, [bookingData, currentStep]);

  const validateBooking = () => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Step 1 validation - Renter details
    if (currentStep >= 1) {
      if (!bookingData.renterDetails.name.trim()) {
        errors.push('Name is required');
      }
      if (!bookingData.renterDetails.phone.trim()) {
        errors.push('Phone number is required');
      } else if (!/^\d{10}$/.test(bookingData.renterDetails.phone.replace(/\D/g, ''))) {
        errors.push('Please enter a valid 10-digit phone number');
      }
      if (!bookingData.renterDetails.email.trim()) {
        errors.push('Email is required');
      } else if (!/\S+@\S+\.\S+/.test(bookingData.renterDetails.email)) {
        errors.push('Please enter a valid email address');
      }
      if (deliveryOption === 'delivery' && !bookingData.renterDetails.address?.trim()) {
        errors.push('Delivery address is required');
      }
    }

    // Honor score validation
    if (bookingData.honorScore < 50) {
      warnings.push('Low honor score may require additional security deposit');
    } else if (bookingData.honorScore < 30) {
      errors.push('Honor score too low for rental. Please contact support.');
    }

    // Step 2 validation - Payment
    if (currentStep >= 2) {
      if (!bookingData.agreesToTerms) {
        errors.push('You must agree to the terms and conditions');
      }
    }

    setValidation({
      isValid: errors.length === 0,
      errors,
      warnings
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setBookingData(prev => ({
      ...prev,
      renterDetails: {
        ...prev.renterDetails,
        [field]: value
      }
    }));
  };

  const handleNextStep = () => {
    if (validation.isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const processPayment = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock payment success
      const paymentSuccess = Math.random() > 0.1; // 90% success rate
      
      if (paymentSuccess) {
        // Create booking record
        const bookingRecord = {
          booking_id: `BK${Date.now()}`,
          product_id: product.product_id,
          renter_id: 'current_user_id',
          owner_id: product.owner.id,
          start_date: selectedDates.start?.toISOString(),
          end_date: selectedDates.end?.toISOString(),
          total_amount: totalAmount,
          delivery_option: deliveryOption,
          status: 'confirmed',
          created_at: new Date().toISOString()
        };
        
        console.log('Booking created:', bookingRecord);
        setBookingConfirmed(true);
        setCurrentStep(3);
      } else {
        throw new Error('Payment failed. Please try again.');
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    { number: 1, title: 'Renter Details', icon: FiUser },
    { number: 2, title: 'Payment', icon: FiCreditCard },
    { number: 3, title: 'Confirmation', icon: FiCheckCircle }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Complete Your Booking</h2>
            <p className="text-sm text-gray-600 mt-1">{product.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiX className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
                  currentStep >= step.number 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-gray-300 text-gray-500'
                }`}>
                  {currentStep > step.number ? (
                    <FiCheckCircle className="h-5 w-5" />
                  ) : (
                    <step.icon className="h-4 w-4" />
                  )}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  currentStep >= step.number ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.number ? 'bg-blue-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* Step 1: Renter Details */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Details</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={bookingData.renterDetails.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter your full name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={bookingData.renterDetails.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={bookingData.renterDetails.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter your email address"
                      />
                    </div>
                    
                    {deliveryOption === 'delivery' && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delivery Address *
                        </label>
                        <textarea
                          value={bookingData.renterDetails.address}
                          onChange={(e) => handleInputChange('address', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter your complete delivery address"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Honor Score Display */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FiShield className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-blue-900">Your Honor Score</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-blue-600">{bookingData.honorScore}/100</div>
                    <div className="text-sm text-blue-700">
                      {bookingData.honorScore >= 90 ? 'Excellent' :
                       bookingData.honorScore >= 75 ? 'Good' :
                       bookingData.honorScore >= 60 ? 'Fair' : 'Poor'} standing
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Payment */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Booking Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Booking Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Rental Period:</span>
                      <span>{selectedDates.start?.toLocaleDateString()} - {selectedDates.end?.toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span>{rentalDays} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery:</span>
                      <span>{deliveryOption === 'delivery' ? 'Labora Delivery' : 'Self Pickup'}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg border-t border-gray-300 pt-2 mt-2">
                      <span>Total Amount:</span>
                      <span>₹{totalAmount}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Methods */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Payment Method</h3>
                  <div className="space-y-3">
                    {[
                      { id: 'upi', label: 'UPI (Google Pay, PhonePe, Paytm)', icon: '📱' },
                      { id: 'card', label: 'Credit/Debit Card', icon: '💳' },
                      { id: 'netbanking', label: 'Net Banking', icon: '🏦' }
                    ].map((method) => (
                      <label key={method.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={bookingData.paymentMethod === method.id}
                          onChange={(e) => setBookingData(prev => ({ ...prev, paymentMethod: e.target.value as any }))}
                          className="text-blue-600"
                        />
                        <span className="text-xl">{method.icon}</span>
                        <span>{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Terms and Conditions */}
                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookingData.agreesToTerms}
                      onChange={(e) => setBookingData(prev => ({ ...prev, agreesToTerms: e.target.checked }))}
                      className="mt-1 text-blue-600"
                    />
                    <span className="text-sm text-gray-700">
                      I agree to the <a href="#" className="text-blue-600 hover:underline">Terms & Conditions</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>. I understand the rental terms and insurance coverage.
                    </span>
                  </label>
                </div>
              </motion.div>
            )}

            {/* Step 3: Confirmation */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center space-y-6"
              >
                {bookingConfirmed ? (
                  <>
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                      <FiCheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Booking Confirmed!</h3>
                      <p className="text-gray-600">Your rental has been successfully booked. You'll receive confirmation details via email and SMS.</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 text-left">
                      <h4 className="font-semibold text-green-900 mb-2">Next Steps:</h4>
                      <ul className="text-sm text-green-800 space-y-1">
                        <li>• Check your email for booking confirmation</li>
                        <li>• {deliveryOption === 'delivery' ? 'Delivery partner will contact you' : 'Owner will contact you for pickup'}</li>
                        <li>• Keep your ID ready for verification</li>
                        <li>• Download the Labora app for updates</li>
                      </ul>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                      <FiCreditCard className="h-10 w-10 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h3>
                      <p className="text-gray-600">Please wait while we process your payment...</p>
                    </div>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Validation Errors */}
          {validation.errors.length > 0 && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <FiAlertTriangle className="h-5 w-5 text-red-600" />
                <span className="font-medium text-red-900">Please fix the following issues:</span>
              </div>
              <ul className="text-sm text-red-800 space-y-1">
                {validation.errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Validation Warnings */}
          {validation.warnings.length > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <FiAlertTriangle className="h-5 w-5 text-yellow-600" />
                <span className="font-medium text-yellow-900">Please note:</span>
              </div>
              <ul className="text-sm text-yellow-800 space-y-1">
                {validation.warnings.map((warning, index) => (
                  <li key={index}>• {warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        {!bookingConfirmed && (
          <div className="flex items-center justify-between p-6 border-t border-gray-200">
            <button
              onClick={currentStep === 1 ? onClose : handlePrevStep}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
            >
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </button>
            
            <div className="flex items-center gap-3">
              {currentStep === 2 && (
                <div className="text-right">
                  <div className="text-sm text-gray-600">Total Amount</div>
                  <div className="text-lg font-bold text-gray-900">₹{totalAmount}</div>
                </div>
              )}
              
              <button
                onClick={currentStep === 2 ? processPayment : handleNextStep}
                disabled={!validation.isValid || isProcessing}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
              >
                {isProcessing ? 'Processing...' : 
                 currentStep === 2 ? 'Pay Now' : 'Next'}
              </button>
            </div>
          </div>
        )}

        {bookingConfirmed && (
          <div className="p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Close
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
