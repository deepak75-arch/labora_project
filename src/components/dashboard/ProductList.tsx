'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FiStar, FiMapPin, FiClock, FiHeart, FiShare2, FiEye, FiSearch } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link';

// Animation variants
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

// Mock data - replace with actual API call
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Sony A7 III Mirrorless Camera',
    description: '24.2MP full-frame sensor with 4K HDR video. Includes 28-70mm lens, 2 batteries, and carrying case.',
    category: 'cameras',
    condition: 'like_new',
    dailyRate: 45.99,
    images: ['/placeholder-camera.jpg'],
    ownerId: 'user1',
    location: {
      address: '123 Main St, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.8,
    reviewCount: 24,
    distance: '0.5 miles away',
    isFavorite: false
  },
  {
    id: '2',
    name: 'DJI Mavic Air 2 Drone',
    description: '4K/60fps video, 48MP photos, 34-min flight time, 10km HD video transmission.',
    category: 'drones',
    condition: 'excellent',
    dailyRate: 69.99,
    images: ['/placeholder-drone.jpg'],
    ownerId: 'user2',
    location: {
      address: '456 Oak Ave, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.9,
    reviewCount: 42,
    distance: '1.2 miles away',
    isFavorite: true
  },
  {
    id: '3',
    name: 'Canon EOS R5',
    description: '45MP full-frame mirrorless camera with 8K video and in-body image stabilization.',
    category: 'cameras',
    condition: 'like_new',
    dailyRate: 89.99,
    images: ['/placeholder-camera2.jpg'],
    ownerId: 'user3',
    location: {
      address: '789 Pine St, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.7,
    reviewCount: 18,
    distance: '2.1 miles away',
    isFavorite: false
  },
  {
    id: '4',
    name: 'GoPro HERO10 Black',
    description: '5.3K60 + 4K120 video, 23MP photos, waterproof up to 33ft, HyperSmooth 4.0 stabilization.',
    category: 'action_cameras',
    condition: 'good',
    dailyRate: 29.99,
    images: ['/placeholder-gopro.jpg'],
    ownerId: 'user4',
    location: {
      address: '101 Beach Blvd, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.5,
    reviewCount: 36,
    distance: '0.8 miles away',
    isFavorite: false
  },
  {
    id: '5',
    name: 'Nikon D850 DSLR Camera',
    description: '45.7MP full-frame sensor, 4K UHD video, 7fps continuous shooting, tilting touchscreen.',
    category: 'cameras',
    condition: 'excellent',
    dailyRate: 65.99,
    images: ['/placeholder-camera3.jpg'],
    ownerId: 'user5',
    location: {
      address: '202 Park Rd, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.9,
    reviewCount: 57,
    distance: '1.5 miles away',
    isFavorite: true
  },
  {
    id: '6',
    name: 'Sony FE 24-70mm f/2.8 GM Lens',
    description: 'High-performance G Master zoom lens for full-frame E-mount cameras. Perfect for portraits and events.',
    category: 'lenses',
    condition: 'like_new',
    dailyRate: 39.99,
    images: ['/placeholder-lens.jpg'],
    ownerId: 'user1',
    location: {
      address: '123 Main St, City',
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.8,
    reviewCount: 31,
    distance: '0.5 miles away',
    isFavorite: false
  }
];

interface ProductListProps {
  category: string;
}

export function ProductList({ category }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // In a real app, you would fetch from your API
        // const response = await fetch(`/api/products?category=${category}`);
        // const data = await response.json();
        // setProducts(data);
        
        // For now, filter mock data
        const filtered = category === 'all' 
          ? mockProducts 
          : mockProducts.filter(product => product.category === category);
        
        setProducts(filtered);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  if (loading) {
    return (
      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <motion.div key={i} variants={item}>
            <Card className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
              <Skeleton className="h-48 w-full rounded-b-none" />
              <CardHeader className="space-y-2">
                <div className="flex justify-between items-start">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-5 w-12 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full rounded-lg" />
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    );
  }

  if (products.length === 0) {
    return (
      <motion.div 
        className="text-center py-16 bg-white rounded-xl shadow-sm p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <FiSearch className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900">No products found</h3>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          {category === 'all' 
            ? 'No products available right now. Check back later or try adjusting your filters.'
            : `We couldn't find any items in the ${category} category. Try another category or check back soon!`}
        </p>
        <Button variant="outline" className="mt-6" onClick={() => window.location.reload()}>
          Refresh Results
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <AnimatePresence>
        {products.map((product) => (
          <motion.div 
            key={product.id} 
            variants={item}
            className="h-full"
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            layout
          >
            <Card className="h-full flex flex-col overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-300">
              {/* Image with overlay */}
              <div className="relative h-48 bg-gray-100 group">
                <Image
                  src={product.images[0] || '/placeholder-product.jpg'}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority={false}
                />
                
                {/* Image overlay actions */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <div className="flex space-x-2 w-full">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="flex-1 bg-white/90 text-gray-800 hover:bg-white"
                      onClick={() => {
                        // Toggle favorite
                        const updatedProducts = products.map(p => 
                          p.id === product.id 
                            ? { ...p, isFavorite: !p.isFavorite } 
                            : p
                        );
                        setProducts(updatedProducts);
                      }}
                    >
                      <FiHeart 
                        className={`h-4 w-4 mr-2 ${product.isFavorite ? 'fill-red-500 text-red-500' : ''}`} 
                      />
                      {product.isFavorite ? 'Saved' : 'Save'}
                    </Button>
                    <Button variant="secondary" size="icon" className="bg-white/90 text-gray-800 hover:bg-white">
                      <FiShare2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Condition badge */}
                <span className="absolute top-3 left-3 bg-white/90 text-xs font-medium px-2 py-1 rounded-full">
                  {product.condition === 'like_new' ? 'Like New' : 
                   product.condition === 'excellent' ? 'Excellent' : 'Good'}
                </span>
                
                {/* Rating badge */}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center text-sm font-medium">
                  <FiStar className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 mr-1" />
                  <span>{product.rating}</span>
                  <span className="text-gray-500 ml-1">({product.reviewCount})</span>
                </div>
              </div>
              
              {/* Card content */}
              <div className="flex flex-col flex-1 p-5">
                <CardHeader className="p-0 mb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {product.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-600 line-clamp-2 min-h-[40px]">
                    {product.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="p-0 space-y-2.5 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <FiMapPin className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="truncate">{product.distance || 'Nearby'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FiClock className="h-4 w-4 mr-2 text-gray-400" />
                    <span>${product.dailyRate.toFixed(2)} <span className="text-gray-500">/ day</span></span>
                  </div>
                </CardContent>
                
                <CardFooter className="p-0 mt-auto">
                  <Button asChild className="w-full" size="lg">
                    <Link href={`/products/${product.id}`} className="flex items-center justify-center">
                      <FiEye className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </Button>
                </CardFooter>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
