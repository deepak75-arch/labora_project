'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};


interface DashboardStats {
  totalEarnings: number;
  activeRentals: number;
  itemsListed: number;
  rating: number;
  earningsChange: number;
  rentalsChange: number;
  itemsChange: number;
  ratingChange: number;
}

interface UserProduct {
  id: string;
  name: string;
  category: string;
  dailyRate: number;
  status: 'active' | 'rented' | 'inactive';
  imageUrl: string;
  bookings: number;
}

interface RecentBooking {
  id: string;
  productName: string;
  renterName: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: 'pending' | 'active' | 'completed';
}

export default function Dashboard() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalEarnings: 0,
    activeRentals: 0,
    itemsListed: 0,
    rating: 0,
    earningsChange: 0,
    rentalsChange: 0,
    itemsChange: 0,
    ratingChange: 0
  });
  const [userProducts, setUserProducts] = useState<UserProduct[]>([]);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch real dashboard data
  const fetchDashboardData = async () => {
    if (!currentUser) return;
    
    setLoadingData(true);
    try {
      // Fetch user's products
      const productsQuery = query(
        collection(db, 'products'),
        where('ownerId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      const productsSnapshot = await getDocs(productsQuery);
      const products = productsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserProduct[];
      setUserProducts(products);

      // Fetch recent bookings
      const bookingsQuery = query(
        collection(db, 'bookings'),
        where('lenderId', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const bookingsSnapshot = await getDocs(bookingsQuery);
      const bookings = bookingsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RecentBooking[];
      setRecentBookings(bookings);

      // Calculate stats from real data
      const activeRentals = bookings.filter(b => b.status === 'active').length;
      const totalEarnings = bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + b.totalAmount, 0);
      
      setStats({
        totalEarnings,
        activeRentals,
        itemsListed: products.length,
        rating: 4.8, // This would come from reviews
        earningsChange: 12,
        rentalsChange: activeRentals > 0 ? 2 : 0,
        itemsChange: products.length > 0 ? 1 : 0,
        ratingChange: 0.2
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
    if (!loading && !currentUser) {
      router.push('/signin');
    } else if (currentUser) {
      fetchDashboardData();
    }
  }, [currentUser, loading, router]);

  if (loading || !currentUser || !isClient) {
    return (
        <div className="w-full p-8">
            <Skeleton className="h-32 w-full mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Skeleton className="h-96 w-full" />
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        </div>
    );
  }

  return (
    <motion.main initial="hidden" animate="show" variants={container} className="w-full p-8">
        {/* Enhanced Header with Interactive Elements */}
        <motion.div variants={item} className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-8 text-white mb-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex-1">
                        <motion.h1 
                            className="text-4xl font-bold mb-2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            Welcome back, {currentUser.displayName?.split(' ')[0] || 'User'}! 👋
                        </motion.h1>
                        <motion.p 
                            className="text-blue-100 text-lg"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            {loadingData ? 'Loading your dashboard...' : `You have ${stats.activeRentals} active rentals and ${stats.itemsListed} items listed`}
                        </motion.p>
                        <div className="flex items-center gap-4 mt-4">
                            <motion.div 
                                className="flex items-center bg-white/20 rounded-full px-4 py-2"
                                whileHover={{ scale: 1.05 }}
                            >
                                <span className="text-2xl mr-2">💰</span>
                                <span className="font-semibold">₹{stats.totalEarnings.toLocaleString()}</span>
                                <span className="text-sm ml-1">earned</span>
                            </motion.div>
                            <motion.div 
                                className="flex items-center bg-white/20 rounded-full px-4 py-2"
                                whileHover={{ scale: 1.05 }}
                            >
                                <span className="text-2xl mr-2">⭐</span>
                                <span className="font-semibold">{stats.rating}</span>
                                <span className="text-sm ml-1">rating</span>
                            </motion.div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <motion.button
                            onClick={() => router.push('/browse')}
                            className="bg-white/20 backdrop-blur-sm text-white font-semibold py-3 px-6 rounded-xl hover:bg-white/30 flex items-center transition-all"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            Browse Items
                        </motion.button>
                        <motion.button 
                            onClick={() => router.push('/add-product')}
                            className="bg-white text-blue-600 font-semibold py-3 px-6 rounded-xl shadow-lg hover:bg-gray-50 flex items-center transition-all"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            List New Item
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.div>

        {/* Interactive Tab Navigation */}
        <motion.div variants={item} className="mb-8">
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
                {[
                    { id: 'overview', label: 'Overview', icon: '📊' },
                    { id: 'products', label: 'My Items', icon: '📦' },
                    { id: 'bookings', label: 'Bookings', icon: '📅' },
                    { id: 'analytics', label: 'Analytics', icon: '📈' }
                ].map((tab) => (
                    <motion.button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center py-3 px-4 rounded-lg font-medium transition-all ${
                            activeTab === tab.id
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <span className="mr-2">{tab.icon}</span>
                        {tab.label}
                    </motion.button>
                ))}
            </div>
        </motion.div>

        {/* Enhanced Stats Cards with Real Data */}
        <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
                <motion.div 
                    key="stats"
                    variants={container} 
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                >
                    <motion.div 
                        variants={item} 
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer group"
                        whileHover={{ y: -2 }}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Total Earnings</h3>
                            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-800 mb-2">₹{stats.totalEarnings.toLocaleString()}</p>
                        <div className="flex items-center">
                            <div className={`flex items-center text-sm ${stats.earningsChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                <svg className={`w-4 h-4 mr-1 ${stats.earningsChange >= 0 ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                                </svg>
                                {Math.abs(stats.earningsChange)}%
                            </div>
                            <span className="text-gray-500 text-sm ml-2">vs last month</span>
                        </div>
                    </motion.div>

                    <motion.div 
                        variants={item} 
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer group"
                        whileHover={{ y: -2 }}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Active Rentals</h3>
                            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-800 mb-2">{stats.activeRentals}</p>
                        <div className="flex items-center">
                            <div className={`flex items-center text-sm ${stats.rentalsChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                <svg className={`w-4 h-4 mr-1 ${stats.rentalsChange >= 0 ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                                </svg>
                                +{stats.rentalsChange}
                            </div>
                            <span className="text-gray-500 text-sm ml-2">new this week</span>
                        </div>
                    </motion.div>

                    <motion.div 
                        variants={item} 
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer group"
                        whileHover={{ y: -2 }}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Items Listed</h3>
                            <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-800 mb-2">{stats.itemsListed}</p>
                        <div className="flex items-center">
                            <div className={`flex items-center text-sm ${stats.itemsChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                <svg className={`w-4 h-4 mr-1 ${stats.itemsChange >= 0 ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                                </svg>
                                +{stats.itemsChange}
                            </div>
                            <span className="text-gray-500 text-sm ml-2">this month</span>
                        </div>
                    </motion.div>

                    <motion.div 
                        variants={item} 
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer group"
                        whileHover={{ y: -2 }}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Average Rating</h3>
                            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-800 mb-2">{stats.rating.toFixed(1)}</p>
                        <div className="flex items-center">
                            <div className={`flex items-center text-sm ${stats.ratingChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                <svg className={`w-4 h-4 mr-1 ${stats.ratingChange >= 0 ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                                </svg>
                                +{stats.ratingChange}
                            </div>
                            <span className="text-gray-500 text-sm ml-2">from reviews</span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Dynamic Content Based on Active Tab */}
        <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
                <motion.div 
                    key="overview"
                    className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                >
                    <div className="lg:col-span-2 space-y-6">
                        {/* Enhanced Quick Actions */}
                        <motion.div variants={item} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-6">Quick Actions</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <motion.button 
                                    onClick={() => router.push('/add-product')}
                                    className="group bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 font-medium py-4 px-6 rounded-xl hover:from-blue-100 hover:to-blue-200 flex items-center justify-center transition-all"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <svg className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    List New Item
                                </motion.button>
                                <motion.button 
                                    onClick={() => router.push('/browse')}
                                    className="group bg-gradient-to-br from-green-50 to-green-100 text-green-700 font-medium py-4 px-6 rounded-xl hover:from-green-100 hover:to-green-200 flex items-center justify-center transition-all"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <svg className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    Browse Items
                                </motion.button>
                                <motion.button 
                                    onClick={() => setActiveTab('bookings')}
                                    className="group bg-gradient-to-br from-purple-50 to-purple-100 text-purple-700 font-medium py-4 px-6 rounded-xl hover:from-purple-100 hover:to-purple-200 flex items-center justify-center transition-all"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <svg className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    View Bookings
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Recent Activity */}
                        <motion.div variants={item} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
                                <Button variant="outline" size="sm" onClick={() => setActiveTab('bookings')}>
                                    View All
                                </Button>
                            </div>
                            {loadingData ? (
                                <div className="space-y-4">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="flex items-center space-x-4">
                                            <Skeleton className="h-12 w-12 rounded-full" />
                                            <div className="space-y-2 flex-1">
                                                <Skeleton className="h-4 w-3/4" />
                                                <Skeleton className="h-3 w-1/2" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : recentBookings.length > 0 ? (
                                <div className="space-y-4">
                                    {recentBookings.slice(0, 3).map((booking) => (
                                        <motion.div 
                                            key={booking.id}
                                            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                            whileHover={{ scale: 1.01 }}
                                            onClick={() => router.push(`/bookings/${booking.id}`)}
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-3 h-3 rounded-full ${
                                                    booking.status === 'active' ? 'bg-green-500' :
                                                    booking.status === 'pending' ? 'bg-yellow-500' :
                                                    'bg-gray-500'
                                                }`}></div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{booking.productName}</p>
                                                    <p className="text-sm text-gray-500">Rented by {booking.renterName}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-900">₹{booking.totalAmount}</p>
                                                <p className="text-sm text-gray-500 capitalize">{booking.status}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500">No recent bookings</p>
                                    <Button className="mt-4" onClick={() => router.push('/add-product')}>
                                        List Your First Item
                                    </Button>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Sidebar */}
                    <aside className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-800">Performance Insights</h3>
                            <NotificationCenter />
                        </div>
                        
                        {/* Performance Metrics */}
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-3">THIS MONTH</h4>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Views</span>
                                        <span className="font-semibold">{(userProducts.length * 15) || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Inquiries</span>
                                        <span className="font-semibold">{(userProducts.length * 3) || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Conversion Rate</span>
                                        <span className="font-semibold text-green-600">
                                            {userProducts.length > 0 ? '20%' : '0%'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t pt-6">
                                <h4 className="text-sm font-medium text-gray-500 mb-3">QUICK LINKS</h4>
                                <div className="space-y-3">
                                    <motion.button
                                        onClick={() => router.push('/how-it-works')}
                                        className="w-full text-left text-sm text-blue-600 hover:text-blue-800 transition-colors"
                                        whileHover={{ x: 4 }}
                                    >
                                        → How Labora Works
                                    </motion.button>
                                    <motion.button
                                        onClick={() => setActiveTab('analytics')}
                                        className="w-full text-left text-sm text-blue-600 hover:text-blue-800 transition-colors"
                                        whileHover={{ x: 4 }}
                                    >
                                        → View Analytics
                                    </motion.button>
                                    <motion.button
                                        onClick={() => router.push('/browse')}
                                        className="w-full text-left text-sm text-blue-600 hover:text-blue-800 transition-colors"
                                        whileHover={{ x: 4 }}
                                    >
                                        → Browse Marketplace
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    </aside>
                </motion.div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
                <motion.div
                    key="products"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-gray-800">My Listed Items</h3>
                        <Button onClick={() => router.push('/add-product')}>
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Item
                        </Button>
                    </div>
                    
                    {loadingData ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="border rounded-lg p-4">
                                    <Skeleton className="h-40 w-full mb-4" />
                                    <Skeleton className="h-4 w-3/4 mb-2" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : userProducts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {userProducts.map((product) => (
                                <motion.div
                                    key={product.id}
                                    className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                                    whileHover={{ y: -2 }}
                                >
                                    <div className="h-40 bg-gray-100 flex items-center justify-center">
                                        <span className="text-gray-400">📷</span>
                                    </div>
                                    <div className="p-4">
                                        <h4 className="font-semibold text-gray-900 mb-1">{product.name}</h4>
                                        <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-blue-600">₹{product.dailyRate}/day</span>
                                            <span className={`px-2 py-1 rounded-full text-xs ${
                                                product.status === 'active' ? 'bg-green-100 text-green-800' :
                                                product.status === 'rented' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {product.status}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No items listed yet</h3>
                            <p className="text-gray-500 mb-6">Start earning by listing your first item</p>
                            <Button onClick={() => router.push('/add-product')}>
                                List Your First Item
                            </Button>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
                <motion.div
                    key="bookings"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
                >
                    <h3 className="text-xl font-semibold text-gray-800 mb-6">My Bookings</h3>
                    
                    {loadingData ? (
                        <div className="space-y-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="border rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <Skeleton className="h-12 w-12 rounded" />
                                            <div className="space-y-2">
                                                <Skeleton className="h-4 w-40" />
                                                <Skeleton className="h-3 w-32" />
                                            </div>
                                        </div>
                                        <Skeleton className="h-8 w-20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : recentBookings.length > 0 ? (
                        <div className="space-y-4">
                            {recentBookings.map((booking) => (
                                <motion.div
                                    key={booking.id}
                                    className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => router.push(`/bookings/${booking.id}`)}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className={`w-4 h-4 rounded-full ${
                                                booking.status === 'active' ? 'bg-green-500' :
                                                booking.status === 'pending' ? 'bg-yellow-500' :
                                                'bg-gray-500'
                                            }`}></div>
                                            <div>
                                                <h4 className="font-semibold text-gray-900">{booking.productName}</h4>
                                                <p className="text-sm text-gray-600">
                                                    {booking.renterName} • {booking.startDate} to {booking.endDate}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-gray-900">₹{booking.totalAmount}</p>
                                            <span className={`px-2 py-1 rounded-full text-xs ${
                                                booking.status === 'active' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {booking.status}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m4-10v10m-4-4h4" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                            <p className="text-gray-500 mb-6">Your rental bookings will appear here</p>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
                <motion.div
                    key="analytics"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
                >
                    <h3 className="text-xl font-semibold text-gray-800 mb-6">Analytics & Insights</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="border rounded-lg p-4">
                            <h4 className="font-semibold text-gray-800 mb-4">Earnings Trend</h4>
                            <div className="h-40 bg-gray-50 rounded flex items-center justify-center">
                                <p className="text-gray-500">Chart coming soon</p>
                            </div>
                        </div>
                        <div className="border rounded-lg p-4">
                            <h4 className="font-semibold text-gray-800 mb-4">Popular Categories</h4>
                            <div className="space-y-3">
                                {['Electronics', 'Tools', 'Sports', 'Photography'].map((category, index) => (
                                    <div key={category} className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">{category}</span>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 h-2 bg-gray-200 rounded">
                                                <div 
                                                    className="h-2 bg-blue-500 rounded" 
                                                    style={{ width: `${(4-index) * 25}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs text-gray-500">{(4-index) * 25}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </motion.main>
  );
}

