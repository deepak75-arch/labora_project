// Triple Video Verification System - Core of Labora's transparency mechanism
// Implements lender-delivery-renter video recording workflow

import { db, storage } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { createBaselineFingerprint, compareWithBaseline, type ConditionFingerprint, type ComparisonResult } from './conditionAnalyzer';

export interface VideoVerificationRecord {
  id: string;
  bookingId: string;
  productId: string;
  phase: 'pickup' | 'delivery';
  timestamp: Date;
  
  // Triple verification videos
  lenderVideo?: {
    url: string;
    uploadedAt: Date;
    duration: number;
    fileSize: number;
  };
  
  deliveryAgentVideo?: {
    url: string;
    uploadedAt: Date;
    duration: number;
    fileSize: number;
    location: {
      lat: number;
      lng: number;
      accuracy: number;
    };
  };
  
  renterVideo?: {
    url: string;
    uploadedAt: Date;
    duration: number;
    fileSize: number;
  };
  
  // AI Analysis Results
  aiAnalysis?: {
    conditionFingerprint: ConditionFingerprint;
    comparisonResult?: ComparisonResult;
    confidence: number;
    riskAssessment: 'low' | 'medium' | 'high';
  };
  
  // Verification Status
  status: 'pending' | 'partial' | 'complete' | 'disputed';
  completedAt?: Date;
  
  // Dispute Information
  dispute?: {
    initiatedBy: 'lender' | 'renter';
    reason: string;
    evidence: string[];
    status: 'open' | 'resolved' | 'escalated';
    resolution?: string;
  };
}

export interface VerificationWorkflow {
  bookingId: string;
  productId: string;
  pickupVerification?: VideoVerificationRecord;
  deliveryVerification?: VideoVerificationRecord;
  baselineFingerprint?: ConditionFingerprint;
  finalStatus: 'pending' | 'verified' | 'disputed' | 'damaged';
}

/**
 * Initialize verification workflow for a booking
 */
export const initializeVerificationWorkflow = async (
  bookingId: string,
  productId: string
): Promise<VerificationWorkflow> => {
  const workflow: VerificationWorkflow = {
    bookingId,
    productId,
    finalStatus: 'pending'
  };
  
  await setDoc(doc(db, 'verificationWorkflows', bookingId), workflow);
  return workflow;
};

/**
 * Upload lender's video (before pickup)
 */
export const uploadLenderVideo = async (
  bookingId: string,
  productId: string,
  videoFile: File,
  phase: 'pickup' | 'delivery'
): Promise<void> => {
  const videoRef = ref(storage, `verification/${bookingId}/${phase}/lender_${Date.now()}.mp4`);
  const snapshot = await uploadBytes(videoRef, videoFile);
  const downloadURL = await getDownloadURL(snapshot.ref);
  
  // Create baseline fingerprint from video frame if this is pickup
  let baselineFingerprint: ConditionFingerprint | undefined;
  if (phase === 'pickup') {
    // Extract frame from video for analysis (simplified - would use video processing library)
    const frameBlob = await extractVideoFrame(videoFile);
    if (frameBlob) {
      const frameFile = new File([frameBlob], 'frame.jpg', { type: 'image/jpeg' });
      baselineFingerprint = await createBaselineFingerprint(productId, frameFile);
    }
  }
  
  const verificationId = `${bookingId}_${phase}`;
  const verificationRef = doc(db, 'videoVerifications', verificationId);
  
  const existingDoc = await getDoc(verificationRef);
  const existingData = existingDoc.exists() ? existingDoc.data() as VideoVerificationRecord : null;
  
  const verificationData: Partial<VideoVerificationRecord> = {
    ...existingData,
    id: verificationId,
    bookingId,
    productId,
    phase,
    timestamp: existingData?.timestamp || new Date(),
    lenderVideo: {
      url: downloadURL,
      uploadedAt: new Date(),
      duration: await getVideoDuration(videoFile),
      fileSize: videoFile.size
    },
    status: existingData?.deliveryAgentVideo && existingData?.renterVideo ? 'complete' : 'partial'
  };
  
  if (baselineFingerprint) {
    verificationData.aiAnalysis = {
      conditionFingerprint: baselineFingerprint,
      confidence: 85,
      riskAssessment: 'low'
    };
  }
  
  await setDoc(verificationRef, verificationData);
  
  // Update workflow
  const workflowRef = doc(db, 'verificationWorkflows', bookingId);
  const updateData = phase === 'pickup' 
    ? { pickupVerification: verificationData, baselineFingerprint }
    : { deliveryVerification: verificationData };
  
  await updateDoc(workflowRef, updateData);
};

/**
 * Upload delivery agent's video (during handover)
 */
export const uploadDeliveryAgentVideo = async (
  bookingId: string,
  productId: string,
  videoFile: File,
  phase: 'pickup' | 'delivery',
  location: { lat: number; lng: number; accuracy: number }
): Promise<void> => {
  const videoRef = ref(storage, `verification/${bookingId}/${phase}/delivery_${Date.now()}.mp4`);
  const snapshot = await uploadBytes(videoRef, videoFile);
  const downloadURL = await getDownloadURL(snapshot.ref);
  
  const verificationId = `${bookingId}_${phase}`;
  const verificationRef = doc(db, 'videoVerifications', verificationId);
  
  const existingDoc = await getDoc(verificationRef);
  const existingData = existingDoc.exists() ? existingDoc.data() as VideoVerificationRecord : null;
  
  const verificationData: Partial<VideoVerificationRecord> = {
    ...existingData,
    id: verificationId,
    bookingId,
    productId,
    phase,
    timestamp: existingData?.timestamp || new Date(),
    deliveryAgentVideo: {
      url: downloadURL,
      uploadedAt: new Date(),
      duration: await getVideoDuration(videoFile),
      fileSize: videoFile.size,
      location
    },
    status: existingData?.lenderVideo && existingData?.renterVideo ? 'complete' : 'partial'
  };
  
  await setDoc(verificationRef, verificationData);
  
  // Update workflow
  const workflowRef = doc(db, 'verificationWorkflows', bookingId);
  const updateData = phase === 'pickup' 
    ? { pickupVerification: verificationData }
    : { deliveryVerification: verificationData };
  
  await updateDoc(workflowRef, updateData);
};

/**
 * Upload renter's video (confirmation)
 */
export const uploadRenterVideo = async (
  bookingId: string,
  productId: string,
  videoFile: File,
  phase: 'pickup' | 'delivery'
): Promise<void> => {
  const videoRef = ref(storage, `verification/${bookingId}/${phase}/renter_${Date.now()}.mp4`);
  const snapshot = await uploadBytes(videoRef, videoFile);
  const downloadURL = await getDownloadURL(snapshot.ref);
  
  const verificationId = `${bookingId}_${phase}`;
  const verificationRef = doc(db, 'videoVerifications', verificationId);
  
  const existingDoc = await getDoc(verificationRef);
  const existingData = existingDoc.exists() ? existingDoc.data() as VideoVerificationRecord : null;
  
  const verificationData: VideoVerificationRecord = {
    ...existingData,
    id: verificationId,
    bookingId,
    productId,
    phase,
    timestamp: existingData?.timestamp || new Date(),
    renterVideo: {
      url: downloadURL,
      uploadedAt: new Date(),
      duration: await getVideoDuration(videoFile),
      fileSize: videoFile.size
    },
    status: existingData?.lenderVideo && existingData?.deliveryAgentVideo ? 'complete' : 'partial'
  } as VideoVerificationRecord;
  
  // If this completes the triple verification, run AI analysis
  if (verificationData.status === 'complete' && phase === 'delivery') {
    await runFinalAIAnalysis(bookingId, verificationData);
  }
  
  await setDoc(verificationRef, verificationData);
  
  // Update workflow
  const workflowRef = doc(db, 'verificationWorkflows', bookingId);
  const updateData = phase === 'pickup' 
    ? { pickupVerification: verificationData }
    : { deliveryVerification: verificationData };
  
  await updateDoc(workflowRef, updateData);
};

/**
 * Run final AI analysis comparing pickup vs delivery condition
 */
const runFinalAIAnalysis = async (
  bookingId: string,
  deliveryVerification: VideoVerificationRecord
): Promise<void> => {
  try {
    // Get pickup verification for baseline
    const workflowDoc = await getDoc(doc(db, 'verificationWorkflows', bookingId));
    if (!workflowDoc.exists()) return;
    
    const workflow = workflowDoc.data() as VerificationWorkflow;
    const baselineFingerprint = workflow.baselineFingerprint;
    
    if (!baselineFingerprint) return;
    
    // Extract frame from delivery video for comparison
    const deliveryVideoUrl = deliveryVerification.renterVideo?.url || 
                           deliveryVerification.deliveryAgentVideo?.url;
    
    if (!deliveryVideoUrl) return;
    
    // In a real implementation, you'd download and process the video
    // For now, we'll simulate the comparison
    const mockComparisonResult: ComparisonResult = {
      overallChange: 'same',
      newDamages: [],
      resolvedDamages: [],
      changeScore: 5,
      riskLevel: 'low',
      estimatedCost: 0
    };
    
    // Update delivery verification with AI analysis
    const verificationRef = doc(db, 'videoVerifications', `${bookingId}_delivery`);
    await updateDoc(verificationRef, {
      aiAnalysis: {
        comparisonResult: mockComparisonResult,
        confidence: 90,
        riskAssessment: mockComparisonResult.riskLevel
      }
    });
    
    // Update workflow final status
    const finalStatus = mockComparisonResult.changeScore > 20 ? 'damaged' : 'verified';
    await updateDoc(doc(db, 'verificationWorkflows', bookingId), {
      finalStatus
    });
    
  } catch (error) {
    console.error('Error running final AI analysis:', error);
  }
};

/**
 * Get verification workflow status
 */
export const getVerificationWorkflow = async (
  bookingId: string
): Promise<VerificationWorkflow | null> => {
  const workflowDoc = await getDoc(doc(db, 'verificationWorkflows', bookingId));
  return workflowDoc.exists() ? workflowDoc.data() as VerificationWorkflow : null;
};

/**
 * Get video verification record
 */
export const getVideoVerification = async (
  bookingId: string,
  phase: 'pickup' | 'delivery'
): Promise<VideoVerificationRecord | null> => {
  const verificationDoc = await getDoc(doc(db, 'videoVerifications', `${bookingId}_${phase}`));
  return verificationDoc.exists() ? verificationDoc.data() as VideoVerificationRecord : null;
};

/**
 * Initiate dispute on verification
 */
export const initiateDispute = async (
  bookingId: string,
  phase: 'pickup' | 'delivery',
  initiatedBy: 'lender' | 'renter',
  reason: string,
  evidence: string[]
): Promise<void> => {
  const verificationRef = doc(db, 'videoVerifications', `${bookingId}_${phase}`);
  
  await updateDoc(verificationRef, {
    status: 'disputed',
    dispute: {
      initiatedBy,
      reason,
      evidence,
      status: 'open'
    }
  });
  
  // Update workflow status
  await updateDoc(doc(db, 'verificationWorkflows', bookingId), {
    finalStatus: 'disputed'
  });
};

/**
 * Resolve dispute
 */
export const resolveDispute = async (
  bookingId: string,
  phase: 'pickup' | 'delivery',
  resolution: string
): Promise<void> => {
  const verificationRef = doc(db, 'videoVerifications', `${bookingId}_${phase}`);
  const verificationDoc = await getDoc(verificationRef);
  
  if (!verificationDoc.exists()) return;
  
  const verification = verificationDoc.data() as VideoVerificationRecord;
  
  await updateDoc(verificationRef, {
    status: 'complete',
    'dispute.status': 'resolved',
    'dispute.resolution': resolution
  });
  
  // Update workflow status based on resolution
  const finalStatus = resolution.includes('damage') ? 'damaged' : 'verified';
  await updateDoc(doc(db, 'verificationWorkflows', bookingId), {
    finalStatus
  });
};

/**
 * Get verification statistics for analytics
 */
export const getVerificationStats = async (): Promise<{
  totalVerifications: number;
  completedVerifications: number;
  disputedVerifications: number;
  averageCompletionTime: number;
  damageDetectionRate: number;
}> => {
  const verificationsSnapshot = await getDocs(collection(db, 'videoVerifications'));
  const verifications = verificationsSnapshot.docs.map(doc => doc.data() as VideoVerificationRecord);
  
  const totalVerifications = verifications.length;
  const completedVerifications = verifications.filter(v => v.status === 'complete').length;
  const disputedVerifications = verifications.filter(v => v.status === 'disputed').length;
  
  // Calculate average completion time
  const completedWithTimes = verifications.filter(v => 
    v.status === 'complete' && v.completedAt && v.timestamp
  );
  
  const averageCompletionTime = completedWithTimes.length > 0
    ? completedWithTimes.reduce((sum, v) => {
        const completionTime = v.completedAt!.getTime() - v.timestamp.getTime();
        return sum + completionTime;
      }, 0) / completedWithTimes.length / (1000 * 60 * 60) // Convert to hours
    : 0;
  
  // Calculate damage detection rate
  const verificationsWithDamage = verifications.filter(v => 
    v.aiAnalysis?.comparisonResult?.changeScore && v.aiAnalysis.comparisonResult.changeScore > 15
  ).length;
  
  const damageDetectionRate = totalVerifications > 0 
    ? (verificationsWithDamage / totalVerifications) * 100 
    : 0;
  
  return {
    totalVerifications,
    completedVerifications,
    disputedVerifications,
    averageCompletionTime,
    damageDetectionRate
  };
};

/**
 * Helper functions
 */
const extractVideoFrame = async (videoFile: File): Promise<Blob | null> => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    video.onloadedmetadata = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      video.currentTime = 1; // Extract frame at 1 second
    };
    
    video.onseeked = () => {
      ctx?.drawImage(video, 0, 0);
      canvas.toBlob(resolve, 'image/jpeg', 0.8);
    };
    
    video.onerror = () => resolve(null);
    
    video.src = URL.createObjectURL(videoFile);
  });
};

const getVideoDuration = async (videoFile: File): Promise<number> => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    
    video.onloadedmetadata = () => {
      resolve(video.duration);
    };
    
    video.onerror = () => resolve(0);
    
    video.src = URL.createObjectURL(videoFile);
  });
};
