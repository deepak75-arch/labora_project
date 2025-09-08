import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import { 
  getFirestore, 
  Firestore, 
  enableIndexedDbPersistence,
  enableMultiTabIndexedDbPersistence,
  initializeFirestore,
  CACHE_SIZE_UNLIMITED,
  persistentLocalCache,
  persistentMultipleTabManager,
  enableNetwork,
  disableNetwork
} from 'firebase/firestore';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';

// Firebase configuration with fallback values
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBTWoZ4O9KKUpvQucMfdowu-eWuW25BMhk",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "labora-74c0f.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "labora-74c0f",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "labora-74c0f.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "666986199914",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:666986199914:web:5fa98312ea054326d44313"
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

const isClient = typeof window !== 'undefined';

const initializeFirebase = () => {
  try {
    // Initialize Firebase app
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    
    // Initialize Auth
    auth = getAuth(app);
    
    // Initialize Firestore with persistence settings
    if (isClient) {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
          cacheSizeBytes: CACHE_SIZE_UNLIMITED
        })
      });
    } else {
      db = getFirestore(app);
    }
    
    // Initialize Storage
    storage = getStorage(app);
    
    // Enable offline persistence for Firestore
    if (isClient) {
      enableIndexedDbPersistence(db, {
        forceOwnership: true
      }).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn(
            'Multiple tabs open, persistence can only be enabled in one tab at a time.'
          );
        } else if (err.code === 'unimplemented') {
          console.warn(
            'The current browser does not support all of the features required to enable persistence.'
          );
        }
      });
    }
    
    // Handle connection state changes
    if (isClient) {
      const handleOnline = () => {
        console.log('Network is back online');
        enableNetwork(db).catch(console.error);
      };
      
      const handleOffline = () => {
        console.log('Network is offline');
      };
      
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      
      // Cleanup
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  } catch (error) {
    console.error('Firebase initialization error:', error);
    if (!isClient) {
      throw new Error('Failed to initialize Firebase services');
    }
    // On client side, we don't want to crash the app
    // Instead, we'll try to reconnect automatically
    setTimeout(initializeFirebase, 5000);
  }
};

// Initialize Firebase
initializeFirebase();

// Helper functions for network management
export const reconnectFirebase = async () => {
  try {
    await enableNetwork(db);
    console.log('Firebase reconnected successfully');
  } catch (error) {
    console.error('Failed to reconnect Firebase:', error);
  }
};

export const disconnectFirebase = async () => {
  try {
    await disableNetwork(db);
    console.log('Firebase disconnected');
  } catch (error) {
    console.error('Failed to disconnect Firebase:', error);
  }
};

export { app, auth, db, storage };

// Types for our Firestore data
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  roles: {
    isLender: boolean;
    isRenter: boolean;
    isAdmin?: boolean;
  };
  honorScore: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id?: string;
  name: string;
  description: string;
  category: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  dailyRate: number;
  insuranceFee: number;
  images: string[];
  ownerId: string;
  isAvailable: boolean;
  location: {
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  features?: string[];
  rules?: string[];
  availability?: {
    startDate?: Date;
    endDate?: Date;
    unavailableDates?: Date[];
  };
  status: 'draft' | 'published' | 'rented' | 'unavailable';
}

export interface Rental {
  id?: string;
  productId: string;
  renterId: string;
  startDate: Date;
  endDate: Date;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  damageStatus?: {
    preRentalImages: string[];
    postRentalImages: string[];
    damageDetected: boolean;
    damageDescription?: string;
    damageCost?: number;
  };
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'partially_refunded';
  createdAt: Date;
  updatedAt: Date;
}
