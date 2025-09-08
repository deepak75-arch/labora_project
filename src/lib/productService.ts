import { db, storage } from './firebase';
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
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { Product } from './firebase';

const PRODUCTS_COLLECTION = 'products';

/**
 * Add a new product
 */
export const addProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'rentalCount'>): Promise<string> => {
  try {
    const productRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      ...productData,
      status: 'published',
      rentalCount: 0,
      rating: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return productRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw new Error('Failed to add product');
  }
};

/**
 * Upload product images/videos to Firebase Storage (updated for Add Product page)
 */
export const uploadProductImages = async (files: File[], type: 'images' | 'videos' = 'images'): Promise<string[]> => {
  try {
    const uploadPromises = files.map(async (file) => {
      const fileId = uuidv4();
      const storageRef = ref(storage, `products/${type}/${fileId}`);
      const snapshot = await uploadBytes(storageRef, file);
      return getDownloadURL(snapshot.ref);
    });

    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error(`Error uploading ${type}:`, error);
    throw new Error(`Failed to upload product ${type}`);
  }
};

/**
 * Save a new product (for Add Product page)
 */
export const saveProduct = async (productData: any): Promise<string> => {
  try {
    const productRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      name: productData.name,
      category: productData.category,
      description: productData.description,
      condition: productData.condition,
      originalPrice: productData.originalPrice,
      dailyRate: productData.finalPrice,
      suggestedPrice: productData.suggestedPrice,
      imageUrls: productData.imageUrls || [],
      videoUrls: productData.videoUrls || [],
      ownerId: productData.ownerId,
      ownerName: productData.ownerName,
      ownerEmail: productData.ownerEmail,
      conditionAnalysis: productData.conditionAnalysis,
      marketInsights: productData.marketInsights,
      status: 'active',
      isAvailable: true,
      rentalCount: 0,
      rating: 0,
      reviews: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return productRef.id;
  } catch (error) {
    console.error('Error saving product:', error);
    throw new Error('Failed to save product');
  }
};

/**
 * Update a product
 */
export const updateProduct = async (
  productId: string, 
  updates: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> => {
  try {
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    await updateDoc(productRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    throw new Error('Failed to update product');
  }
};

/**
 * Get a product by ID
 */
export const getProductById = async (productId: string): Promise<Product | null> => {
  try {
    const productDoc = await getDoc(doc(db, PRODUCTS_COLLECTION, productId));
    if (!productDoc.exists()) return null;
    
    return {
      id: productDoc.id,
      ...productDoc.data(),
    } as Product;
  } catch (error) {
    console.error('Error getting product:', error);
    throw new Error('Failed to get product');
  }
};

/**
 * Get products by owner ID
 */
export const getProductsByOwner = async (ownerId: string): Promise<Product[]> => {
  try {
    const q = query(
      collection(db, PRODUCTS_COLLECTION),
      where('ownerId', '==', ownerId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
  } catch (error) {
    console.error('Error getting products by owner:', error);
    throw new Error('Failed to get products');
  }
};

/**
 * Toggle product availability
 */
export const toggleProductAvailability = async (productId: string, isAvailable: boolean): Promise<void> => {
  try {
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    await updateDoc(productRef, {
      isAvailable,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error toggling product availability:', error);
    throw new Error('Failed to update product availability');
  }
};
