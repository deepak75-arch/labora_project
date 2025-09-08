'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductListingPage from '@/components/product/ProductListingPage';
import AvailabilityCalendar from '@/components/product/AvailabilityCalendar';
import PricingBreakdown from '@/components/product/PricingBreakdown';
import BookingFlow from '@/components/product/BookingFlow';
import { FiCamera, FiCalendar, FiDollarSign, FiShoppingCart, FiStar, FiMapPin } from 'react-icons/fi';

// Sample product data with web images
const sampleProducts = [
  {
    product_id: '1',
    name: 'Canon EOS R5 Camera',
    category: 'electronics',
    subcategory: 'cameras',
    condition: 'like_new' as const,
    description: 'Professional mirrorless camera perfect for photography and videography. Includes 24-105mm lens.',
    brand: 'Canon',
    model: 'EOS R5',
    specs: {
      'Resolution': '45MP',
      'Video': '8K RAW',
      'ISO Range': '100-51200',
      'Battery Life': '320 shots'
    },
    images: [
      'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&h=400&fit=crop'
    ],
    basePrice: 150,
    owner: {
      id: 'owner1',
      name: 'Alex Photography',
      honorScore: 95,
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      totalRentals: 47,
      joinedDate: '2022-03-15'
    },
    location: {
      city: 'Mumbai',
      area: 'Bandra West',
      distance: 2.5
    },
    rating: 4.9,
    totalReviews: 23,
    availability: {
      nextAvailable: '2024-01-15',
      isAvailable: true
    }
  },
  {
    product_id: '2',
    name: 'MacBook Pro 16" M3',
    category: 'electronics',
    subcategory: 'laptops',
    condition: 'new' as const,
    description: 'Latest MacBook Pro with M3 chip, perfect for video editing, development, and creative work.',
    brand: 'Apple',
    model: 'MacBook Pro 16"',
    specs: {
      'Processor': 'Apple M3 Pro',
      'RAM': '18GB',
      'Storage': '512GB SSD',
      'Display': '16.2" Liquid Retina XDR'
    },
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=400&fit=crop'
    ],
    basePrice: 200,
    owner: {
      id: 'owner2',
      name: 'TechRent Pro',
      honorScore: 88,
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      totalRentals: 31,
      joinedDate: '2023-01-20'
    },
    location: {
      city: 'Mumbai',
      area: 'Andheri East',
      distance: 4.2
    },
    rating: 4.7,
    totalReviews: 18,
    availability: {
      nextAvailable: '2024-01-12',
      isAvailable: true
    }
  },
  {
    product_id: '3',
    name: 'DJI Mavic Air 2 Drone',
    category: 'electronics',
    subcategory: 'drones',
    condition: 'good' as const,
    description: 'Professional drone with 4K camera, perfect for aerial photography and videography.',
    brand: 'DJI',
    model: 'Mavic Air 2',
    specs: {
      'Camera': '4K/60fps',
      'Flight Time': '34 minutes',
      'Range': '10km',
      'Obstacle Sensing': '3-direction'
    },
    images: [
      'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=500&h=400&fit=crop'
    ],
    basePrice: 120,
    owner: {
      id: 'owner3',
      name: 'Aerial Shots Mumbai',
      honorScore: 92,
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
      totalRentals: 56,
      joinedDate: '2021-11-08'
    },
    location: {
      city: 'Mumbai',
      area: 'Powai',
      distance: 6.8
    },
    rating: 4.8,
    totalReviews: 34,
    availability: {
      nextAvailable: '2024-01-18',
      isAvailable: false
    }
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 15
    }
  }
};

export default function ComponentShowcase() {
  const [selectedProduct, setSelectedProduct] = useState(sampleProducts[0]);
  const [activeTab, setActiveTab] = useState('listing');

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-xl"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <motion.h1 
              className="text-5xl md:text-7xl font-extrabold mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              <motion.span
                className="bg-gradient-to-r from-yellow-300 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  textShadow: [
                    "0 0 20px rgba(255,255,255,0.5)",
                    "0 0 40px rgba(255,255,255,0.8)",
                    "0 0 20px rgba(255,255,255,0.5)"
                  ]
                }}
                transition={{ 
                  backgroundPosition: { duration: 3, repeat: Infinity },
                  textShadow: { duration: 2, repeat: Infinity }
                }}
              >
                🚀 Component Showcase
              </motion.span>
            </motion.h1>
            <motion.p 
              className="text-2xl font-bold max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              <motion.span
                className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent"
                animate={{ 
                  scale: [1, 1.02, 1],
                  rotate: [0, 0.5, -0.5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                ✨ Explore all the amazing components in our rental platform ✨
              </motion.span>
            </motion.p>
          </div>
        </div>
      </motion.div>

      <div className="container mx-auto px-4 py-8 -mt-4">
        {/* Product Selection */}
        <motion.div 
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-3xl font-extrabold mb-6 text-center"
            variants={itemVariants}
          >
            <motion.span
              className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent"
              animate={{ 
                scale: [1, 1.05, 1],
                textShadow: [
                  "0 0 10px rgba(16, 185, 129, 0.3)",
                  "0 0 20px rgba(16, 185, 129, 0.6)",
                  "0 0 10px rgba(16, 185, 129, 0.3)"
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              🎯 Choose a Product to Showcase
            </motion.span>
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleProducts.map((product, index) => (
              <motion.div
                key={product.product_id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className={`cursor-pointer rounded-xl p-4 border-2 transition-all duration-300 ${
                  selectedProduct.product_id === product.product_id
                    ? 'border-indigo-500 bg-indigo-50 shadow-lg'
                    : 'border-gray-200 hover:border-indigo-300 hover:shadow-md'
                }`}
                onClick={() => setSelectedProduct(product)}
              >
                <div className="relative overflow-hidden rounded-lg mb-4">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-40 object-cover transition-transform duration-300 hover:scale-110"
                  />
                  <div className="absolute top-2 right-2 bg-white rounded-full p-1">
                    <FiStar className="w-4 h-4 text-yellow-500 fill-current" />
                  </div>
                </div>
                <motion.h3 
                  className="font-bold text-lg mb-1"
                  animate={{ 
                    color: ["#1f2937", "#7c3aed", "#ec4899", "#1f2937"]
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  {product.name}
                </motion.h3>
                <motion.p 
                  className="text-sm font-medium mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {product.brand} • {product.condition}
                </motion.p>
                <div className="flex items-center justify-between">
                  <motion.span 
                    className="text-xl font-extrabold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      textShadow: [
                        "0 0 5px rgba(34, 197, 94, 0.3)",
                        "0 0 15px rgba(34, 197, 94, 0.6)",
                        "0 0 5px rgba(34, 197, 94, 0.3)"
                      ]
                    }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    ₹{product.basePrice}/day
                  </motion.span>
                  <motion.div 
                    className="flex items-center text-sm font-medium bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
                    animate={{ x: [0, 2, -2, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <FiMapPin className="w-3 h-3 mr-1 text-orange-500" />
                    {product.location.distance}km
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Component Tabs */}
        <motion.div
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-50 p-2 rounded-none">
              <TabsTrigger 
                value="listing" 
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <FiCamera className="w-4 h-4" />
                Product Listing
              </TabsTrigger>
              <TabsTrigger 
                value="calendar" 
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <FiCalendar className="w-4 h-4" />
                Calendar
              </TabsTrigger>
              <TabsTrigger 
                value="pricing" 
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <FiDollarSign className="w-4 h-4" />
                Pricing
              </TabsTrigger>
              <TabsTrigger 
                value="booking" 
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <FiShoppingCart className="w-4 h-4" />
                Booking Flow
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              <TabsContent value="listing" className="p-0 m-0">
                <motion.div
                  key="listing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <ProductListingPage productId={selectedProduct.product_id} />
                </motion.div>
              </TabsContent>

              <TabsContent value="calendar" className="p-6">
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.h3 
                    className="text-3xl font-extrabold mb-6"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.span
                      className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent"
                      animate={{ 
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                        scale: [1, 1.02, 1]
                      }}
                      transition={{ 
                        backgroundPosition: { duration: 3, repeat: Infinity },
                        scale: { duration: 2, repeat: Infinity }
                      }}
                    >
                      📅 Availability Calendar
                    </motion.span>
                  </motion.h3>
                  <AvailabilityCalendar 
                    bookedDates={['2024-01-20', '2024-01-21', '2024-01-25']}
                    selectedDates={{ start: null, end: null }}
                    onDateSelect={() => {}}
                  />
                </motion.div>
              </TabsContent>

              <TabsContent value="pricing" className="p-6">
                <motion.div
                  key="pricing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.h3 
                    className="text-3xl font-extrabold mb-6"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.span
                      className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent"
                      animate={{ 
                        rotate: [0, 1, -1, 0],
                        textShadow: [
                          "0 0 10px rgba(34, 197, 94, 0.3)",
                          "0 0 20px rgba(34, 197, 94, 0.6)",
                          "0 0 10px rgba(34, 197, 94, 0.3)"
                        ]
                      }}
                      transition={{ 
                        rotate: { duration: 4, repeat: Infinity },
                        textShadow: { duration: 2, repeat: Infinity }
                      }}
                    >
                      💰 Pricing Breakdown
                    </motion.span>
                  </motion.h3>
                  <PricingBreakdown
                    basePrice={selectedProduct.basePrice}
                    startDate={new Date('2024-01-15')}
                    endDate={new Date('2024-01-18')}
                    productValue={selectedProduct.basePrice * 20}
                    deliveryOption="pickup"
                    location={selectedProduct.location}
                  />
                </motion.div>
              </TabsContent>

              <TabsContent value="booking" className="p-6">
                <motion.div
                  key="booking"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.h3 
                    className="text-3xl font-extrabold mb-6"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.span
                      className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent"
                      animate={{ 
                        y: [0, -2, 0],
                        scale: [1, 1.05, 1],
                        textShadow: [
                          "0 0 10px rgba(249, 115, 22, 0.3)",
                          "0 0 25px rgba(249, 115, 22, 0.7)",
                          "0 0 10px rgba(249, 115, 22, 0.3)"
                        ]
                      }}
                      transition={{ 
                        y: { duration: 2, repeat: Infinity },
                        scale: { duration: 3, repeat: Infinity },
                        textShadow: { duration: 2.5, repeat: Infinity }
                      }}
                    >
                      🛒 Booking Flow
                    </motion.span>
                  </motion.h3>
                  <BookingFlow
                    product={selectedProduct}
                    selectedDates={{ start: new Date('2024-01-15'), end: new Date('2024-01-18') }}
                    deliveryOption="pickup"
                    onClose={() => {}}
                  />
                </motion.div>
              </TabsContent>
            </AnimatePresence>
          </Tabs>
        </motion.div>

        {/* Features Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            {
              title: "Smart Pricing",
              description: "AI-powered pricing recommendations based on market demand",
              icon: <FiDollarSign className="w-8 h-8" />,
              color: "from-green-400 to-green-600"
            },
            {
              title: "Real-time Calendar",
              description: "Dynamic availability management with instant updates",
              icon: <FiCalendar className="w-8 h-8" />,
              color: "from-blue-400 to-blue-600"
            },
            {
              title: "Secure Booking",
              description: "End-to-end encrypted booking process with insurance",
              icon: <FiShoppingCart className="w-8 h-8" />,
              color: "from-purple-400 to-purple-600"
            }
          ].map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <motion.div 
                className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.color} text-white mb-4`}
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  delay: index * 0.5
                }}
              >
                {feature.icon}
              </motion.div>
              <motion.h3 
                className="text-xl font-bold mb-2"
                animate={{ 
                  color: ["#1f2937", "#7c3aed", "#ec4899", "#059669", "#1f2937"]
                }}
                transition={{ 
                  duration: 5,
                  repeat: Infinity,
                  delay: index * 0.3
                }}
              >
                {feature.title}
              </motion.h3>
              <motion.p 
                className="font-medium bg-gradient-to-r from-gray-600 via-blue-600 to-purple-600 bg-clip-text text-transparent"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  delay: index * 0.2
                }}
              >
                {feature.description}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
