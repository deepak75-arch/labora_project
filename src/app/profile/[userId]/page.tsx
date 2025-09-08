'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiShield, FiCalendar, FiMapPin, FiPhone, FiMail, FiEdit3, FiAward, FiTrendingUp, FiPackage, FiClock, FiCheck, FiX } from 'react-icons/fi';

interface ProfilePageProps {
  params: {
    userId: string;
  };
}

interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
  location: {
    city: string;
    state: string;
  };
  joinedDate: string;
  isVerified: boolean;
  honorScore: number;
  badges: Array<{
    id: string;
    name: string;
    icon: string;
    description: string;
    earnedDate: string;
  }>;
  stats: {
    totalRentals: number;
    completedRentals: number;
    itemsListed: number;
    totalEarnings: number;
    averageRating: number;
    responseTime: string;
  };
  recentActivity: Array<{
    id: string;
    type: 'rental_completed' | 'item_listed' | 'review_received' | 'badge_earned';
    description: string;
    date: string;
    rating?: number;
  }>;
  rentalHistory: Array<{
    id: string;
    productName: string;
    productImage: string;
    type: 'rented' | 'lent';
    startDate: string;
    endDate: string;
    amount: number;
    status: 'completed' | 'ongoing' | 'cancelled';
    rating: number;
    review?: string;
  }>;
  listedItems: Array<{
    id: string;
    name: string;
    image: string;
    category: string;
    pricePerDay: number;
    totalRentals: number;
    averageRating: number;
    isActive: boolean;
  }>;
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'listings' | 'reviews'>('overview');
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    // Mock profile data - replace with actual API call
    const mockProfile: UserProfile = {
      id: params.userId,
      name: "Rahul Kumar",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      email: "rahul.kumar@example.com",
      phone: "+91 98765 43210",
      location: {
        city: "Mumbai",
        state: "Maharashtra"
      },
      joinedDate: "2023-06-15",
      isVerified: true,
      honorScore: 87,
      badges: [
        {
          id: "1",
          name: "Trusted Lender",
          icon: "🏆",
          description: "Completed 50+ successful rentals as a lender",
          earnedDate: "2024-01-10"
        },
        {
          id: "2",
          name: "Quick Responder",
          icon: "⚡",
          description: "Responds to messages within 1 hour",
          earnedDate: "2023-12-05"
        },
        {
          id: "3",
          name: "Verified User",
          icon: "✅",
          description: "Identity and documents verified",
          earnedDate: "2023-06-20"
        }
      ],
      stats: {
        totalRentals: 73,
        completedRentals: 68,
        itemsListed: 12,
        totalEarnings: 45600,
        averageRating: 4.8,
        responseTime: "< 1 hour"
      },
      recentActivity: [
        {
          id: "1",
          type: "rental_completed",
          description: "Completed rental of MacBook Pro 16-inch",
          date: "2024-01-12",
          rating: 5
        },
        {
          id: "2",
          type: "review_received",
          description: "Received 5-star review from Priya Sharma",
          date: "2024-01-10",
          rating: 5
        },
        {
          id: "3",
          type: "item_listed",
          description: "Listed new item: Canon EOS R5 Camera",
          date: "2024-01-08"
        },
        {
          id: "4",
          type: "badge_earned",
          description: "Earned 'Trusted Lender' badge",
          date: "2024-01-10"
        }
      ],
      rentalHistory: [
        {
          id: "1",
          productName: "MacBook Pro 16-inch",
          productImage: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=100&h=100&fit=crop",
          type: "lent",
          startDate: "2024-01-05",
          endDate: "2024-01-12",
          amount: 2100,
          status: "completed",
          rating: 5,
          review: "Excellent renter, took great care of the laptop!"
        },
        {
          id: "2",
          productName: "Sony A7 III Camera",
          productImage: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=100&h=100&fit=crop",
          type: "rented",
          startDate: "2023-12-20",
          endDate: "2023-12-25",
          amount: 750,
          status: "completed",
          rating: 5,
          review: "Perfect camera for my wedding shoot. Owner was very helpful!"
        }
      ],
      listedItems: [
        {
          id: "1",
          name: "MacBook Pro 16-inch",
          image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=100&h=100&fit=crop",
          category: "Electronics",
          pricePerDay: 300,
          totalRentals: 15,
          averageRating: 4.9,
          isActive: true
        },
        {
          id: "2",
          name: "Canon EOS R5 Camera",
          image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=100&h=100&fit=crop",
          category: "Photography",
          pricePerDay: 250,
          totalRentals: 8,
          averageRating: 4.8,
          isActive: true
        }
      ]
    };

    setTimeout(() => {
      setProfile(mockProfile);
      setIsOwnProfile(params.userId === 'me'); // Mock check for own profile
      setLoading(false);
    }, 1000);
  }, [params.userId]);

  const getHonorScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHonorScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 70) return 'bg-blue-100';
    if (score >= 50) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FiX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-600">The user profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="relative">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover"
              />
              {profile.isVerified && (
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <FiCheck className="h-4 w-4 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                {profile.isVerified && (
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                    Verified ✅
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <FiMapPin className="h-4 w-4" />
                  <span>{profile.location.city}, {profile.location.state}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FiCalendar className="h-4 w-4" />
                  <span>Joined {new Date(profile.joinedDate).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Honor Score */}
              <div className="flex items-center gap-4 mb-4">
                <div className={`px-4 py-2 rounded-lg ${getHonorScoreBg(profile.honorScore)}`}>
                  <div className="flex items-center gap-2">
                    <FiStar className="h-5 w-5 text-yellow-500" />
                    <span className={`font-bold text-lg ${getHonorScoreColor(profile.honorScore)}`}>
                      {profile.honorScore}/100
                    </span>
                    <span className="text-sm text-gray-600">Honor Score</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        className={`h-4 w-4 ${
                          star <= Math.floor(profile.stats.averageRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600 ml-1">
                    {profile.stats.averageRating} ({profile.stats.completedRentals} reviews)
                  </span>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {profile.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 text-xs font-medium px-3 py-1 rounded-full"
                    title={badge.description}
                  >
                    <span>{badge.icon}</span>
                    <span>{badge.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {isOwnProfile && (
              <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                <FiEdit3 className="h-4 w-4" />
                Edit Profile
              </button>
            )}
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Rentals', value: profile.stats.totalRentals, icon: FiPackage, color: 'blue' },
            { label: 'Items Listed', value: profile.stats.itemsListed, icon: FiTrendingUp, color: 'green' },
            { label: 'Total Earnings', value: `₹${profile.stats.totalEarnings.toLocaleString()}`, icon: FiAward, color: 'purple' },
            { label: 'Response Time', value: profile.stats.responseTime, icon: FiClock, color: 'orange' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`h-5 w-5 text-${stat.color}-600`} />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'history', label: 'Rental History' },
                { id: 'listings', label: 'My Listings' },
                { id: 'reviews', label: 'Reviews' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {profile.recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                          {activity.type === 'rental_completed' && <FiCheck className="h-4 w-4 text-blue-600" />}
                          {activity.type === 'review_received' && <FiStar className="h-4 w-4 text-yellow-600" />}
                          {activity.type === 'item_listed' && <FiPackage className="h-4 w-4 text-green-600" />}
                          {activity.type === 'badge_earned' && <FiAward className="h-4 w-4 text-purple-600" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">{activity.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(activity.date).toLocaleDateString()}
                          </p>
                        </div>
                        {activity.rating && (
                          <div className="flex items-center gap-1">
                            <FiStar className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-medium">{activity.rating}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Rental History</h3>
                {profile.rentalHistory.map((rental) => (
                  <div key={rental.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                    <img
                      src={rental.productImage}
                      alt={rental.productName}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900">{rental.productName}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          rental.type === 'lent' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {rental.type === 'lent' ? 'Lent' : 'Rented'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}
                      </div>
                      {rental.review && (
                        <p className="text-sm text-gray-700 italic">"{rental.review}"</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">₹{rental.amount}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <FiStar className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm">{rental.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'listings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">My Listings</h3>
                  {isOwnProfile && (
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                      Add New Item
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.listedItems.map((item) => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-600">{item.category}</p>
                        </div>
                        <div className={`w-3 h-3 rounded-full ${item.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-center text-sm">
                        <div>
                          <div className="font-medium text-gray-900">₹{item.pricePerDay}</div>
                          <div className="text-gray-600">per day</div>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{item.totalRentals}</div>
                          <div className="text-gray-600">rentals</div>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{item.averageRating}</div>
                          <div className="text-gray-600">rating</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Reviews & Ratings</h3>
                <div className="text-center py-8 text-gray-500">
                  <FiStar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Reviews will be displayed here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
