import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';

export interface BookingRequest {
  id?: string;
  productId: string;
  productName: string;
  productImage: string;
  renterId: string;
  renterName: string;
  renterEmail: string;
  lenderId: string;
  lenderName: string;
  lenderEmail: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  dailyRate: number;
  insuranceFee: number;
  platformFee: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryOption: 'pickup' | 'delivery';
  deliveryAddress?: string;
  specialRequests?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'payment_pending' | 'confirmed' | 'completed';
  paymentStatus: 'pending' | 'escrowed' | 'released' | 'refunded';
  escrowTransactionId?: string;
  insuranceTerms: {
    coverage: number;
    deductible: number;
    terms: string[];
  };
  deliveryTerms: {
    estimatedDelivery?: string;
    deliveryInstructions?: string;
    pickupLocation?: string;
  };
  createdAt: any;
  updatedAt: any;
  responseDeadline: any;
}

export interface NotificationData {
  id?: string;
  userId: string;
  type: 'booking_request' | 'booking_accepted' | 'booking_rejected' | 'payment_required' | 'booking_confirmed';
  title: string;
  message: string;
  bookingId: string;
  isRead: boolean;
  createdAt: any;
}

const BOOKINGS_COLLECTION = 'bookings';
const NOTIFICATIONS_COLLECTION = 'notifications';

/**
 * Create a new booking request
 */
export const createBookingRequest = async (bookingData: Omit<BookingRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'paymentStatus' | 'responseDeadline'>): Promise<string> => {
  try {
    // Set response deadline (48 hours from now)
    const responseDeadline = new Date();
    responseDeadline.setHours(responseDeadline.getHours() + 48);

    const bookingRef = await addDoc(collection(db, BOOKINGS_COLLECTION), {
      ...bookingData,
      status: 'pending',
      paymentStatus: 'pending',
      responseDeadline: responseDeadline,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Create notification for lender
    await createNotification({
      userId: bookingData.lenderId,
      type: 'booking_request',
      title: 'New Booking Request',
      message: `${bookingData.renterName} wants to rent your ${bookingData.productName}`,
      bookingId: bookingRef.id,
      isRead: false
    });

    return bookingRef.id;
  } catch (error) {
    console.error('Error creating booking request:', error);
    throw new Error('Failed to create booking request');
  }
};

/**
 * Update booking status (accept/reject)
 */
export const updateBookingStatus = async (
  bookingId: string, 
  status: 'accepted' | 'rejected', 
  lenderNotes?: string
): Promise<void> => {
  try {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    
    // Get booking data to create notification
    const bookingDoc = await getDoc(bookingRef);
    if (!bookingDoc.exists()) {
      throw new Error('Booking not found');
    }
    
    const bookingData = bookingDoc.data() as BookingRequest;

    // Update booking status
    await updateDoc(bookingRef, {
      status: status,
      lenderNotes: lenderNotes,
      updatedAt: serverTimestamp(),
    });

    // Create notification for renter
    const notificationType = status === 'accepted' ? 'booking_accepted' : 'booking_rejected';
    const notificationTitle = status === 'accepted' ? 'Booking Accepted!' : 'Booking Declined';
    const notificationMessage = status === 'accepted' 
      ? `${bookingData.lenderName} accepted your request for ${bookingData.productName}. Please complete payment.`
      : `${bookingData.lenderName} declined your request for ${bookingData.productName}.`;

    await createNotification({
      userId: bookingData.renterId,
      type: notificationType,
      title: notificationTitle,
      message: notificationMessage,
      bookingId: bookingId,
      isRead: false
    });

    // If accepted, create payment notification
    if (status === 'accepted') {
      await updateDoc(bookingRef, {
        status: 'payment_pending'
      });
    }

  } catch (error) {
    console.error('Error updating booking status:', error);
    throw new Error('Failed to update booking status');
  }
};

/**
 * Process payment and move to escrow
 */
export const processPaymentEscrow = async (bookingId: string, paymentData: any): Promise<void> => {
  try {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    
    // Get booking data
    const bookingDoc = await getDoc(bookingRef);
    if (!bookingDoc.exists()) {
      throw new Error('Booking not found');
    }
    
    const bookingData = bookingDoc.data() as BookingRequest;

    // Simulate escrow transaction (in real app, integrate with payment processor)
    const escrowTransactionId = `escrow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Update booking with payment info
    await updateDoc(bookingRef, {
      status: 'confirmed',
      paymentStatus: 'escrowed',
      escrowTransactionId: escrowTransactionId,
      paymentData: paymentData,
      updatedAt: serverTimestamp(),
    });

    // Notify both parties
    await Promise.all([
      createNotification({
        userId: bookingData.renterId,
        type: 'booking_confirmed',
        title: 'Booking Confirmed!',
        message: `Payment secured. Your rental of ${bookingData.productName} is confirmed.`,
        bookingId: bookingId,
        isRead: false
      }),
      createNotification({
        userId: bookingData.lenderId,
        type: 'booking_confirmed',
        title: 'Booking Confirmed!',
        message: `Payment received for ${bookingData.productName}. Prepare for delivery/pickup.`,
        bookingId: bookingId,
        isRead: false
      })
    ]);

  } catch (error) {
    console.error('Error processing payment escrow:', error);
    throw new Error('Failed to process payment');
  }
};

/**
 * Get bookings for a user (as renter or lender)
 */
export const getUserBookings = async (userId: string, role: 'renter' | 'lender'): Promise<BookingRequest[]> => {
  try {
    const field = role === 'renter' ? 'renterId' : 'lenderId';
    const q = query(
      collection(db, BOOKINGS_COLLECTION),
      where(field, '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as BookingRequest[];
  } catch (error) {
    console.error('Error getting user bookings:', error);
    throw new Error('Failed to get bookings');
  }
};

/**
 * Get a specific booking by ID
 */
export const getBookingById = async (bookingId: string): Promise<BookingRequest | null> => {
  try {
    const bookingDoc = await getDoc(doc(db, BOOKINGS_COLLECTION, bookingId));
    if (!bookingDoc.exists()) return null;
    
    return {
      id: bookingDoc.id,
      ...bookingDoc.data(),
    } as BookingRequest;
  } catch (error) {
    console.error('Error getting booking:', error);
    throw new Error('Failed to get booking');
  }
};

/**
 * Create a notification
 */
export const createNotification = async (notificationData: Omit<NotificationData, 'id' | 'createdAt'>): Promise<string> => {
  try {
    const notificationRef = await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
      ...notificationData,
      createdAt: serverTimestamp(),
    });
    return notificationRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw new Error('Failed to create notification');
  }
};

/**
 * Get notifications for a user
 */
export const getUserNotifications = async (userId: string): Promise<NotificationData[]> => {
  try {
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as NotificationData[];
  } catch (error) {
    console.error('Error getting notifications:', error);
    throw new Error('Failed to get notifications');
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
    await updateDoc(notificationRef, {
      isRead: true,
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw new Error('Failed to mark notification as read');
  }
};

/**
 * Subscribe to real-time notifications
 */
export const subscribeToNotifications = (userId: string, callback: (notifications: NotificationData[]) => void) => {
  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where('userId', '==', userId),
    where('isRead', '==', false),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (querySnapshot) => {
    const notifications = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as NotificationData[];
    callback(notifications);
  });
};

/**
 * Calculate booking pricing
 */
export const calculateBookingPrice = (
  dailyRate: number,
  totalDays: number,
  insuranceFee: number = 15,
  deliveryOption: 'pickup' | 'delivery' = 'pickup'
) => {
  const baseAmount = dailyRate * totalDays;
  const totalInsurance = insuranceFee * totalDays;
  const platformFeeRate = 0.1; // 10% platform fee
  const platformFee = Math.round(baseAmount * platformFeeRate);
  const deliveryFee = deliveryOption === 'delivery' ? 50 : 0;
  
  const subtotal = baseAmount + totalInsurance + platformFee + deliveryFee;
  const gst = Math.round(subtotal * 0.18); // 18% GST
  const totalAmount = subtotal + gst;

  return {
    baseAmount,
    insuranceFee: totalInsurance,
    platformFee,
    deliveryFee,
    gst,
    subtotal,
    totalAmount
  };
};
