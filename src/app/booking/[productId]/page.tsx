'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { createBookingRequest, calculateBookingPrice } from '@/lib/bookingService';
import { getProductById } from '@/lib/productService';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  dailyRate: number;
  imageUrls: string[];
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  condition: string;
  location?: {
    address: string;
    city: string;
  };
}

interface BookingFormData {
  startDate: string;
  endDate: string;
  deliveryOption: 'pickup' | 'delivery';
  deliveryAddress: string;
  specialRequests: string;
}

export default function BookingRequestPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const params = useParams();
  const productId = params.productId as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState<BookingFormData>({
    startDate: '',
    endDate: '',
    deliveryOption: 'pickup',
    deliveryAddress: '',
    specialRequests: ''
  });

  const [pricing, setPricing] = useState<any>(null);

  useEffect(() => {
    if (!currentUser) {
      router.push('/signin');
      return;
    }

    fetchProduct();
  }, [currentUser, productId]);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      calculatePricing();
    }
  }, [formData.startDate, formData.endDate, formData.deliveryOption]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const productData = await getProductById(productId);
      if (!productData) {
        toast.error('Product not found');
        router.push('/dashboard');
        return;
      }
      setProduct(productData as unknown as Product);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const calculatePricing = () => {
    if (!product || !formData.startDate || !formData.endDate) return;

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (totalDays <= 0) {
      setPricing(null);
      return;
    }

    const pricingData = calculateBookingPrice(
      product.dailyRate,
      totalDays,
      15, // Insurance fee per day
      formData.deliveryOption
    );

    setPricing({
      ...pricingData,
      totalDays
    });
  };

  const handleSubmit = async () => {
    if (!currentUser || !product || !pricing) {
      toast.error('Missing required information');
      return;
    }

    if (product.ownerId === currentUser.uid) {
      toast.error('You cannot book your own product');
      return;
    }

    setSubmitting(true);
    try {
      const bookingData = {
        productId: product.id,
        productName: product.name,
        productImage: product.imageUrls[0] || '',
        renterId: currentUser.uid,
        renterName: currentUser.displayName || 'Anonymous',
        renterEmail: currentUser.email || '',
        lenderId: product.ownerId,
        lenderName: product.ownerName,
        lenderEmail: product.ownerEmail,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalDays: pricing.totalDays,
        dailyRate: product.dailyRate,
        insuranceFee: pricing.insuranceFee,
        platformFee: pricing.platformFee,
        deliveryFee: pricing.deliveryFee,
        totalAmount: pricing.totalAmount,
        deliveryOption: formData.deliveryOption,
        deliveryAddress: formData.deliveryOption === 'delivery' ? formData.deliveryAddress : undefined,
        specialRequests: formData.specialRequests || undefined,
        insuranceTerms: {
          coverage: 250000,
          deductible: 5000,
          terms: [
            'Theft protection up to product value',
            'Accidental damage coverage',
            'Water damage protection',
            '24/7 support hotline'
          ]
        },
        deliveryTerms: {
          estimatedDelivery: formData.deliveryOption === 'delivery' ? '2-4 hours' : undefined,
          deliveryInstructions: formData.deliveryOption === 'delivery' ? 'Contact renter 30 minutes before delivery' : undefined,
          pickupLocation: formData.deliveryOption === 'pickup' ? product.location?.address || 'Owner location' : undefined
        }
      };

      const bookingId = await createBookingRequest(bookingData);
      toast.success('Booking request sent successfully!');
      router.push(`/bookings/${bookingId}`);
    } catch (error) {
      console.error('Error creating booking request:', error);
      toast.error('Failed to send booking request');
    } finally {
      setSubmitting(false);
    }
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMinEndDate = () => {
    if (!formData.startDate) return getTomorrowDate();
    const startDate = new Date(formData.startDate);
    startDate.setDate(startDate.getDate() + 1);
    return startDate.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Product Not Found</h2>
          <p className="text-gray-600">The requested product could not be found.</p>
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
            <img
              src={product.imageUrls[0] || '/placeholder-image.jpg'}
              alt={product.name}
              className="w-24 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
              <p className="text-gray-600 mt-1">{product.category} • {product.condition}</p>
              <p className="text-2xl font-bold text-blue-600 mt-2">₹{product.dailyRate}/day</p>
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
                  {stepNum === 1 ? 'Dates & Delivery' : stepNum === 2 ? 'Review & Terms' : 'Confirmation'}
                </span>
                {stepNum < 3 && <div className="w-12 h-0.5 bg-gray-200 ml-4" />}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Step 1: Dates & Delivery */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Dates & Delivery</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    min={getTomorrowDate()}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    min={getMinEndDate()}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Delivery Options */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Delivery Option *
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, deliveryOption: 'pickup' }))}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      formData.deliveryOption === 'pickup'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Self Pickup</h3>
                        <p className="text-sm text-gray-500 mt-1">Pick up from owner's location</p>
                      </div>
                      <div className="text-green-600 font-semibold">FREE</div>
                    </div>
                  </div>

                  <div
                    onClick={() => setFormData(prev => ({ ...prev, deliveryOption: 'delivery' }))}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      formData.deliveryOption === 'delivery'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Labora Delivery</h3>
                        <p className="text-sm text-gray-500 mt-1">Delivered to your location</p>
                      </div>
                      <div className="text-blue-600 font-semibold">₹50</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              {formData.deliveryOption === 'delivery' && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Address *
                  </label>
                  <textarea
                    value={formData.deliveryAddress}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your complete delivery address..."
                  />
                </div>
              )}

              {/* Special Requests */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests (Optional)
                </label>
                <textarea
                  value={formData.specialRequests}
                  onChange={(e) => setFormData(prev => ({ ...prev, specialRequests: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Any special instructions or requirements..."
                />
              </div>
            </div>

            {/* Price Preview */}
            {pricing && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base Price ({pricing.totalDays} days)</span>
                    <span className="font-medium">₹{pricing.baseAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Insurance Fee</span>
                    <span className="font-medium">₹{pricing.insuranceFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Platform Fee</span>
                    <span className="font-medium">₹{pricing.platformFee}</span>
                  </div>
                  {pricing.deliveryFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery Fee</span>
                      <span className="font-medium">₹{pricing.deliveryFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">GST (18%)</span>
                    <span className="font-medium">₹{pricing.gst}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-lg font-bold">
                    <span>Total Amount</span>
                    <span className="text-blue-600">₹{pricing.totalAmount}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button 
                onClick={() => setStep(2)}
                disabled={!formData.startDate || !formData.endDate || (formData.deliveryOption === 'delivery' && !formData.deliveryAddress)}
                className="px-8 py-2"
              >
                Next: Review Terms
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Review & Terms */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Insurance & Delivery Terms</h2>
              
              {/* Insurance Terms */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Insurance Coverage</h3>
                <div className="bg-green-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center mb-2">
                    <span className="material-icons text-green-600 mr-2">shield</span>
                    <span className="font-medium text-green-800">Coverage up to ₹2,50,000</span>
                  </div>
                  <p className="text-sm text-green-700">Deductible: ₹5,000</p>
                </div>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <span className="material-icons text-green-500 text-sm mr-2">check_circle</span>
                    Theft protection up to product value
                  </li>
                  <li className="flex items-center">
                    <span className="material-icons text-green-500 text-sm mr-2">check_circle</span>
                    Accidental damage coverage
                  </li>
                  <li className="flex items-center">
                    <span className="material-icons text-green-500 text-sm mr-2">check_circle</span>
                    Water damage protection
                  </li>
                  <li className="flex items-center">
                    <span className="material-icons text-green-500 text-sm mr-2">check_circle</span>
                    24/7 support hotline
                  </li>
                </ul>
              </div>

              {/* Delivery Terms */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">Delivery Information</h3>
                <div className="bg-blue-50 rounded-lg p-4">
                  {formData.deliveryOption === 'delivery' ? (
                    <div>
                      <div className="flex items-center mb-2">
                        <span className="material-icons text-blue-600 mr-2">local_shipping</span>
                        <span className="font-medium text-blue-800">Labora Delivery Service</span>
                      </div>
                      <div className="text-sm text-blue-700 space-y-1">
                        <p><strong>Estimated Delivery:</strong> 2-4 hours</p>
                        <p><strong>Delivery Address:</strong> {formData.deliveryAddress}</p>
                        <p><strong>Instructions:</strong> Our delivery partner will contact you 30 minutes before delivery</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center mb-2">
                        <span className="material-icons text-blue-600 mr-2">location_on</span>
                        <span className="font-medium text-blue-800">Self Pickup</span>
                      </div>
                      <div className="text-sm text-blue-700 space-y-1">
                        <p><strong>Pickup Location:</strong> {product.location?.address || 'Owner will provide location details'}</p>
                        <p><strong>Instructions:</strong> Coordinate pickup time with the owner after booking confirmation</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-gray-600">Product:</p>
                  <p className="font-medium">{product.name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Owner:</p>
                  <p className="font-medium">{product.ownerName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Rental Period:</p>
                  <p className="font-medium">{formData.startDate} to {formData.endDate}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Days:</p>
                  <p className="font-medium">{pricing?.totalDays} days</p>
                </div>
                <div>
                  <p className="text-gray-600">Delivery Method:</p>
                  <p className="font-medium">{formData.deliveryOption === 'delivery' ? 'Labora Delivery' : 'Self Pickup'}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Amount:</p>
                  <p className="font-bold text-blue-600 text-lg">₹{pricing?.totalAmount}</p>
                </div>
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
                className="px-8 py-2"
              >
                Continue to Confirmation
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Confirm Booking Request</h2>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <span className="material-icons text-yellow-600 mr-2 mt-0.5">info</span>
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Important Information:</p>
                    <ul className="space-y-1">
                      <li>• Your booking request will be sent to the owner for approval</li>
                      <li>• The owner has 48 hours to respond to your request</li>
                      <li>• Payment will only be processed after the owner accepts your request</li>
                      <li>• You will receive notifications about the status of your request</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-gray-600 mb-6">
                  By submitting this request, you agree to our terms of service and rental policies.
                </p>
                
                <div className="flex gap-4 justify-center">
                  <Button 
                    onClick={() => setStep(2)}
                    variant="outline"
                    className="px-8 py-2"
                  >
                    Back
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-8 py-2"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending Request...
                      </>
                    ) : (
                      'Send Booking Request'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
