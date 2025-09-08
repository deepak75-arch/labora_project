'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  getBookingById, 
  updateBookingStatus, 
  processPaymentEscrow,
  BookingRequest 
} from '@/lib/bookingService';
import { toast } from 'sonner';

export default function BookingDetailsPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const params = useParams();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<BookingRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [lenderNotes, setLenderNotes] = useState('');

  useEffect(() => {
    if (!currentUser) {
      router.push('/signin');
      return;
    }
    fetchBooking();
  }, [currentUser, bookingId]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const bookingData = await getBookingById(bookingId);
      if (!bookingData) {
        toast.error('Booking not found');
        router.push('/dashboard');
        return;
      }
      
      // Check if user has access to this booking
      if (bookingData.renterId !== currentUser?.uid && bookingData.lenderId !== currentUser?.uid) {
        toast.error('Access denied');
        router.push('/dashboard');
        return;
      }
      
      setBooking(bookingData);
    } catch (error) {
      console.error('Error fetching booking:', error);
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async () => {
    if (!booking) return;
    
    setActionLoading(true);
    try {
      await updateBookingStatus(booking.id!, 'accepted', lenderNotes);
      toast.success('Booking request accepted!');
      fetchBooking(); // Refresh booking data
    } catch (error) {
      console.error('Error accepting booking:', error);
      toast.error('Failed to accept booking');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectBooking = async () => {
    if (!booking) return;
    
    setActionLoading(true);
    try {
      await updateBookingStatus(booking.id!, 'rejected', lenderNotes);
      toast.success('Booking request declined');
      fetchBooking(); // Refresh booking data
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error('Failed to decline booking');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!booking) return;
    
    setProcessing(true);
    try {
      // Simulate payment processing
      const paymentData = {
        method: 'wallet',
        amount: booking.totalAmount,
        currency: 'INR',
        timestamp: new Date().toISOString()
      };
      
      await processPaymentEscrow(booking.id!, paymentData);
      toast.success('Payment processed successfully! Funds held in escrow.');
      setShowPaymentModal(false);
      fetchBooking(); // Refresh booking data
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'accepted': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'payment_pending': return 'text-orange-600 bg-orange-100';
      case 'confirmed': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending Approval';
      case 'accepted': return 'Accepted';
      case 'rejected': return 'Declined';
      case 'payment_pending': return 'Payment Required';
      case 'confirmed': return 'Confirmed';
      case 'completed': return 'Completed';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isLender = booking && currentUser?.uid === booking.lenderId;
  const isRenter = booking && currentUser?.uid === booking.renterId;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Booking Not Found</h2>
          <p className="text-gray-600">The requested booking could not be found.</p>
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
          
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <img
                src={booking.productImage || '/placeholder-image.jpg'}
                alt={booking.productName}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{booking.productName}</h1>
                <p className="text-gray-600 mt-1">
                  {isLender ? `Request from ${booking.renterName}` : `Request to ${booking.lenderName}`}
                </p>
                <p className="text-lg font-semibold text-blue-600 mt-2">₹{booking.totalAmount}</p>
              </div>
            </div>
            
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
              {getStatusText(booking.status)}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Booking Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Booking Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Rental Period</h3>
                  <div className="space-y-1">
                    <p className="font-medium">{formatDate(booking.startDate)}</p>
                    <p className="text-gray-600">to</p>
                    <p className="font-medium">{formatDate(booking.endDate)}</p>
                    <p className="text-sm text-gray-500">({booking.totalDays} days)</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Delivery Method</h3>
                  <p className="font-medium capitalize">{booking.deliveryOption.replace('_', ' ')}</p>
                  {booking.deliveryAddress && (
                    <p className="text-sm text-gray-600 mt-1">{booking.deliveryAddress}</p>
                  )}
                </div>
              </div>

              {booking.specialRequests && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Special Requests</h3>
                  <p className="text-gray-700">{booking.specialRequests}</p>
                </div>
              )}
            </motion.div>

            {/* Price Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Price Breakdown</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Price ({booking.totalDays} days)</span>
                  <span className="font-medium">₹{booking.dailyRate * booking.totalDays}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Insurance Fee</span>
                  <span className="font-medium">₹{booking.insuranceFee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform Fee</span>
                  <span className="font-medium">₹{booking.platformFee}</span>
                </div>
                {booking.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium">₹{booking.deliveryFee}</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-blue-600">₹{booking.totalAmount}</span>
                </div>
              </div>
            </motion.div>

            {/* Insurance & Delivery Terms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Terms & Coverage</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-3">Insurance Coverage</h3>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <span className="material-icons text-green-600 mr-2">shield</span>
                      <span className="font-medium text-green-800">₹{booking.insuranceTerms.coverage.toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-green-700">Deductible: ₹{booking.insuranceTerms.deductible.toLocaleString()}</p>
                    <ul className="mt-3 space-y-1 text-sm text-green-700">
                      {booking.insuranceTerms.terms.map((term, index) => (
                        <li key={index} className="flex items-center">
                          <span className="material-icons text-xs mr-1">check</span>
                          {term}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-3">Delivery Information</h3>
                  <div className="bg-blue-50 rounded-lg p-4">
                    {booking.deliveryOption === 'delivery' ? (
                      <div className="space-y-2 text-sm text-blue-700">
                        <div className="flex items-center">
                          <span className="material-icons text-blue-600 mr-2">local_shipping</span>
                          <span className="font-medium">Labora Delivery</span>
                        </div>
                        <p><strong>Estimated:</strong> {booking.deliveryTerms.estimatedDelivery}</p>
                        <p><strong>Instructions:</strong> {booking.deliveryTerms.deliveryInstructions}</p>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sm text-blue-700">
                        <div className="flex items-center">
                          <span className="material-icons text-blue-600 mr-2">location_on</span>
                          <span className="font-medium">Self Pickup</span>
                        </div>
                        <p><strong>Location:</strong> {booking.deliveryTerms.pickupLocation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar - Actions */}
          <div className="space-y-6">
            {/* Action Buttons */}
            {booking.status === 'pending' && isLender && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Respond to Request</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes (Optional)
                    </label>
                    <textarea
                      value={lenderNotes}
                      onChange={(e) => setLenderNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Add any notes or conditions..."
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      onClick={handleRejectBooking}
                      variant="outline"
                      className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                    >
                      Decline Request
                    </Button>
                    <Button
                      onClick={handleAcceptBooking}
                      className="flex-1"
                    >
                      Accept Request
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Delivery Verification */}
            {booking.status === 'confirmed' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Delivery Verification</h2>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <span className="material-icons text-blue-600 mr-2 mt-0.5">info</span>
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">AI-Powered Damage Detection</p>
                      <p>Our delivery agents use advanced video analysis to ensure your item is delivered in perfect condition.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <span className="material-icons text-gray-600 mr-2">videocam</span>
                      <span className="text-sm font-medium">Pickup Verification</span>
                    </div>
                    <span className="text-xs text-gray-500">Pending</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <span className="material-icons text-gray-600 mr-2">local_shipping</span>
                      <span className="text-sm font-medium">Delivery Verification</span>
                    </div>
                    <span className="text-xs text-gray-500">Pending</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => router.push(`/delivery-verification/${booking.id}`)}
                    className="w-full"
                    variant="outline"
                  >
                    <span className="material-icons mr-2">play_arrow</span>
                    Start Delivery Verification
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Renter Payment Action */}
            {isRenter && booking.status === 'payment_pending' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Required</h3>
                <p className="text-gray-600 mb-4">
                  Your booking request has been accepted! Complete payment to confirm your rental.
                </p>
                
                <Button
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full"
                >
                  Pay ₹{booking.totalAmount}
                </Button>
              </motion.div>
            )}

            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact</h3>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">
                    {isLender ? 'Renter' : 'Owner'}
                  </p>
                  <p className="font-medium">
                    {isLender ? booking.renterName : booking.lenderName}
                  </p>
                  <p className="text-sm text-gray-600">
                    {isLender ? booking.renterEmail : booking.lenderEmail}
                  </p>
                </div>
                
                <Button variant="outline" className="w-full">
                  <span className="material-icons mr-2 text-sm">message</span>
                  Send Message
                </Button>
              </div>
            </motion.div>

            {/* Status Timeline */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Timeline</h3>
              
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  <span className="text-gray-600">Request sent</span>
                </div>
                
                {booking.status !== 'pending' && (
                  <div className="flex items-center text-sm">
                    <div className={`w-2 h-2 rounded-full mr-3 ${
                      booking.status === 'rejected' ? 'bg-red-500' : 'bg-green-500'
                    }`}></div>
                    <span className="text-gray-600">
                      {booking.status === 'rejected' ? 'Request declined' : 'Request accepted'}
                    </span>
                  </div>
                )}
                
                {booking.status === 'confirmed' && (
                  <div className="flex items-center text-sm">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                    <span className="text-gray-600">Payment confirmed</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">Complete Payment</h3>
            
            <div className="mb-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Amount</span>
                  <span className="text-xl font-bold text-blue-600">₹{booking.totalAmount}</span>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <span className="material-icons text-blue-600 mr-2 mt-0.5">info</span>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Secure Escrow Payment</p>
                    <p>Your payment will be held securely until the rental is completed. The owner will receive payment after successful return of the item.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button
                onClick={() => setShowPaymentModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handlePayment}
                disabled={processing}
                className="w-full"
              >
                {processing ? 'Processing Payment...' : `Pay ₹${booking.totalAmount.toLocaleString()}`}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
