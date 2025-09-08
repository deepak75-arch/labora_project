'use client';

import React, { useState, useEffect } from 'react';
// BookingFlow component will be created later

interface ProductData {
  product_id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  brand: string;
  model?: string;
  condition: string;
  basePrice: number;
  images: string[];
  videos?: string[];
  owner: {
    id: string;
    name: string;
    honorScore: number;
    completedRentals: number;
    isVerified: boolean;
    joinedDate: string;
    avatar: string;
  };
  location: {
    city: string;
    area: string;
    distance: number;
    address: string;
    coordinates?: [number, number];
  };
  specs: Record<string, string>;
  bookedDates: string[];
  insurance?: {
    covered: boolean;
    maxCoverage: number;
    fee: number;
    details: string[];
  };
  rentalHistory?: {
    totalRentals: number;
    averageRating: number;
    recentReviews: Array<{
      user: string;
      rating: number;
      comment: string;
      date: string;
      avatar: string;
    }>;
  };
}

interface ProductListingPageProps {
  productId: string;
}

export default function ProductListingPage({ productId }: ProductListingPageProps) {
  const [product, setProduct] = useState<ProductData | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data - in real app, this would be fetched from API
  const mockProduct: ProductData = {
    product_id: "prod_001",
    name: "Canon EOS 5D Mark IV",
    description: "Capture stunning photos and videos with the Canon EOS 5D Mark IV. This full-frame DSLR camera delivers exceptional image quality, performance, and versatility for professional photographers and enthusiasts alike.",
    category: "Electronics",
    subcategory: "Cameras",
    brand: "Canon",
    model: "EOS 5D Mark IV",
    condition: "Excellent",
    basePrice: 150,
    images: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD6izVeoxwgMszC1ODTrVKzQ1Zslj2R9QEF8Ps5dt592zn-0A40Hv8BXaDIfnak_NGLTNwh-8LoymDVD3jdqu-SS1C0w8BIzyihCT5cD6s6zJpFkxZpEXhSW41nAdG1u8eCG-jcsLlLH2ZkfSUZZieYA1dSd5FprcR0ZnNMEpaj0bkpI8RM6-7vZ5ga-wxtwlpLqTseAZCP86XtQRgMIoeBdhusjEt6YV0g6nt_1W57tExmQHTqUb4wuGRrToYEwbfre09vBdWAYwcN",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCJw_-58q16q9MRzizmICgLl7iH_Fy8LeT6n1En1jRwQ7BY5IB5SDh62rXaI0_e5MOTOKvoP17Wp3j-Mflr80RWbs0vhjnvolh2mZePVfl--LYNS8Ep-QrYzXA1_c6F0z0Xiu1a5QIt2_RVABvCNH2n1axHWqiYGnhRyAwMEcO4h_qAYtbQhwndf056MmshSw_YVqJ7ZiWisMPvSR_A2S4JXcQO1OibdWEIApru1xG5PcNo7QT_lJMIEvVWOOE1AGEBNFVZupnJ4NLm",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=600&fit=crop",
    ],
    videos: ["https://example.com/video1.mp4"],
    owner: {
      id: "user_001",
      name: "Rajesh Kumar",
      honorScore: 85,
      completedRentals: 47,
      isVerified: true,
      joinedDate: "2023-01-15",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBE8glLkPHh2EgYzTnh69dbYqOgnt6_O6Wy4Hrk51pYYIk4id6_tHZFkPIusY8NKAH10msAjEHOnLxmTZQjnI2q3WiK-rCMKH0zqzTcbeBedpUIBjeI1UhE5CyGKdRgov_1xY3O6u-zr66MciZ695iDIDKakbEiHVsmRxG7h_LRtQogaw6aMeDQFIyWnPXUrOnCi4g3rHNT15XjwDQUF4bJ12Mc1PWa96duVUCwVd9JaiwmAWxvKgmbRMQwrVdvLdh-MDxAFvDbu6Ik",
    },
    location: {
      city: "Mumbai",
      area: "Bandra West",
      distance: 2.3,
      address: "Near Bandra Station",
      coordinates: [19.0596, 72.8295],
    },
    specs: {
      "Sensor": "30.4MP Full-Frame CMOS",
      "Video": "4K at 30fps",
      "ISO Range": "100-32000",
      "Weight": "890g",
      "Battery Life": "900 shots",
    },
    bookedDates: ["2024-01-15", "2024-01-16", "2024-01-20"],
    insurance: {
      covered: true,
      maxCoverage: 250000,
      fee: 15,
      details: [
        "Theft protection",
        "Accidental damage coverage",
        "Water damage protection",
        "24/7 support"
      ],
    },
    rentalHistory: {
      totalRentals: 23,
      averageRating: 4.8,
      recentReviews: [
        {
          user: "Sophia Carter",
          rating: 5,
          comment: "The Canon EOS 5D Mark IV exceeded my expectations! The image quality is outstanding, and the camera is incredibly versatile. I highly recommend it for any photography project.",
          date: "May 15, 2024",
          avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD6swfSFfhQ8BnKRY1xLVzP_hoVcxlUxdVLI9hfvChWN3QR5FG5UZFeeHYz2hzh9IQ2ROJ0vK5jkjDZTmnW9IXzJgOX2-usNyBPwwkn-3WWuVKfVN68ZiR07yPZNRiCEqY6lw0EdhlcZCzCpDoeDYc-hsKVzzb9QeIE3q_m-8VoHjHwgNyx24KUu_JkQVMdNkhHMLBQbIbZL2cgnDKXO67TG4HdiZfXKnkpjmpuoGRDuE9Eg4OJH2yq4OhQhl48Pl5Cqg09mA9mxbkC",
        },
        {
          user: "Ethan Bennett",
          rating: 4,
          comment: "I rented this camera for a weekend shoot, and it performed well. The image quality is excellent, but I found the battery life to be a bit short. Overall, a great camera for professional use.",
          date: "April 22, 2024",
          avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFrmGFuhJIyKzmRUIvwQf9DaVjMh0WWyT45TVA8AluHc1-xwE37VfdIo97oaZXNo1OlAYZoZPXFcvAVzluupAYWbIW7FAwRFzviJHv07G90j7vN8MF4X18D1ZJEev2NWAl3bVVX-5uzvm9GOYq1KLl690E3R-ps4q8O1fDjgmwL9vg70W38KPO9I_pvVCSqiL9nFW1qsbgvIlF4EoNNCFa1XdXy1LtCWLVr1S2U1DsX3zqTxdaU689tAD9srTrB9CR1ghu2TVeDm4Y",
        },
      ],
    },
  };

  useEffect(() => {
    // Simulate API call
    const fetchProduct = async () => {
      try {
        setLoading(true);
        // In real app: const response = await fetch(`/api/products/${productId}`);
        // const data = await response.json();
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setProduct(mockProduct);
      } catch (err) {
        setError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleRentClick = () => {
    // Navigate to booking page instead of showing modal
    window.location.href = `/booking/${productId}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111714] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary-color)] mx-auto mb-4"></div>
          <p className="text-white/60">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#111714] flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 text-red-500 mx-auto mb-4">❌</div>
          <h2 className="text-xl font-semibold text-white mb-2">Product Not Found</h2>
          <p className="text-white/60">{error || 'The requested product could not be found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex size-full min-h-screen flex-col bg-[#111714] dark group/design-root overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#29382f] px-10 py-3">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-white">
              <svg className="h-8 w-8 text-[var(--primary-color)]" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M39.5563 34.1455V13.8546C39.5563 15.708 36.8773 17.3437 32.7927 18.3189C30.2914 18.916 27.263 19.2655 24 19.2655C20.737 19.2655 17.7086 18.916 15.2073 18.3189C11.1227 17.3437 8.44365 15.708 8.44365 13.8546V34.1455C8.44365 35.9988 11.1227 37.6346 15.2073 38.6098C17.7086 39.2069 20.737 39.5564 24 39.5564C27.263 39.5564 30.2914 39.2069 32.7927 38.6098C36.8773 37.6346 39.5563 35.9988 39.5563 34.1455Z" fill="currentColor"></path>
                <path clipRule="evenodd" d="M10.4485 13.8519C10.4749 13.9271 10.6203 14.246 11.379 14.7361C12.298 15.3298 13.7492 15.9145 15.6717 16.3735C18.0007 16.9296 20.8712 17.2655 24 17.2655C27.1288 17.2655 29.9993 16.9296 32.3283 16.3735C34.2508 15.9145 35.702 15.3298 36.621 14.7361C37.3796 14.246 37.5251 13.9271 37.5515 13.8519C37.5287 13.7876 37.4333 13.5973 37.0635 13.2931C36.5266 12.8516 35.6288 12.3647 34.343 11.9175C31.79 11.0295 28.1333 10.4437 24 10.4437C19.8667 10.4437 16.2099 11.0295 13.657 11.9175C12.3712 12.3647 11.4734 12.8516 10.9365 13.2931C10.5667 13.5973 10.4713 13.7876 10.4485 13.8519ZM37.5563 18.7877C36.3176 19.3925 34.8502 19.8839 33.2571 20.2642C30.5836 20.9025 27.3973 21.2655 24 21.2655C20.6027 21.2655 17.4164 20.9025 14.7429 20.2642C13.1498 19.8839 11.6824 19.3925 10.4436 18.7877V34.1275C10.4515 34.1545 10.5427 34.4867 11.379 35.027C12.298 35.6207 13.7492 36.2054 15.6717 36.6644C18.0007 37.2205 20.8712 37.5564 24 37.5564C27.1288 37.5564 29.9993 37.2205 32.3283 36.6644C34.2508 36.2054 35.702 35.6207 36.621 35.027C37.4573 34.4867 37.5485 34.1546 37.5563 34.1275V18.7877ZM41.5563 13.8546V34.1455C41.5563 36.1078 40.158 37.5042 38.7915 38.3869C37.3498 39.3182 35.4192 40.0389 33.2571 40.5551C30.5836 41.1934 27.3973 41.5564 24 41.5564C20.6027 41.5564 17.4164 41.1934 14.7429 40.5551C12.5808 40.0389 10.6502 39.3182 9.20848 38.3869C7.84205 37.5042 6.44365 36.1078 6.44365 34.1455L6.44365 13.8546C6.44365 12.2684 7.37223 11.0454 8.39581 10.2036C9.43325 9.3505 10.8137 8.67141 12.343 8.13948C15.4203 7.06909 19.5418 6.44366 24 6.44366C28.4582 6.44366 32.5797 7.06909 35.657 8.13948C37.1863 8.67141 38.5667 9.3505 39.6042 10.2036C40.6278 11.0454 41.5563 12.2684 41.5563 13.8546Z" fill="currentColor" fillRule="evenodd"></path>
              </svg>
              <h2 className="text-white text-xl font-bold leading-tight tracking-[-0.015em]">FlexRent</h2>
            </div>
            <nav className="flex items-center gap-8">
              <a className="text-white/80 hover:text-white text-base font-medium leading-normal transition-colors" href="#">Categories</a>
              <a className="text-white/80 hover:text-white text-base font-medium leading-normal transition-colors" href="#">Rent Your Gear</a>
              <a className="text-white/80 hover:text-white text-base font-medium leading-normal transition-colors" href="#">Help</a>
            </nav>
          </div>
          <div className="flex flex-1 justify-end gap-4">
            <form className="flex-1 max-w-xs">
              <label className="relative block">
                <span className="sr-only">Search</span>
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#9eb7a8]">
                  <span className="material-symbols-outlined"> search </span>
                </span>
                <input className="form-input block w-full rounded-full border-transparent bg-[#29382f] py-2.5 pl-10 pr-3 text-white placeholder:text-[#9eb7a8] focus:border-transparent focus:bg-[#29382f] focus:outline-none focus:ring-1 focus:ring-[var(--primary-color)] sm:text-sm" placeholder="Search" type="text"/>
              </label>
            </form>
            <div className="flex items-center gap-2">
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-[#29382f] text-white/80 transition-colors hover:bg-[var(--primary-color)] hover:text-black">
                <span className="material-symbols-outlined"> favorite </span>
              </button>
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-[#29382f] text-white/80 transition-colors hover:bg-[var(--primary-color)] hover:text-black">
                <span className="material-symbols-outlined"> inventory_2 </span>
              </button>
            </div>
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" style={{backgroundImage: `url("${product.owner.avatar}")`}}></div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-10 py-12 flex flex-col items-center">
          <div className="w-full max-w-5xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-white/60 mb-8">
              <a className="hover:text-white" href="#">{product.category}</a>
              <span>/</span>
              <span className="text-white">{product.name}</span>
            </div>

            {/* Product Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Left Column - Images */}
              <div className="flex flex-col gap-4">
                {/* Main Image */}
                <div 
                  className="aspect-video w-full rounded-xl bg-cover bg-center" 
                  style={{backgroundImage: `url("${product.images[selectedImageIndex]}")`}}
                ></div>
                
                {/* Thumbnail Gallery */}
                <div className="grid grid-cols-5 gap-4">
                  {product.images.map((image, index) => (
                    <div 
                      key={index}
                      className={`aspect-square w-full rounded-lg bg-cover bg-center cursor-pointer transition-opacity ${
                        selectedImageIndex === index 
                          ? 'ring-2 ring-[var(--primary-color)]' 
                          : 'opacity-50 hover:opacity-100'
                      }`}
                      style={{backgroundImage: `url("${image}")`}}
                      onClick={() => setSelectedImageIndex(index)}
                    ></div>
                  ))}
                  {/* Video Thumbnail */}
                  {product.videos && product.videos.length > 0 && (
                    <div className="aspect-square w-full rounded-lg bg-cover bg-center opacity-50 hover:opacity-100 transition-opacity flex items-center justify-center bg-gray-700">
                      <span className="material-symbols-outlined text-white text-3xl"> play_circle </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Product Info */}
              <div className="flex flex-col">
                <h1 className="text-4xl font-bold text-white mb-2">{product.name}</h1>
                <p className="text-white/80 mb-6">{product.description}</p>
                
                {/* Price Breakdown */}
                <div className="bg-[#29382f] rounded-xl p-6 mb-8">
                  <h3 className="text-lg font-bold text-white mb-4">Price Breakdown</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-white/80">Base Price</p>
                      <p className="text-white font-semibold">${product.basePrice}/day</p>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-white/80">Insurance Fee</p>
                      <p className="text-white font-semibold">${product.insurance?.fee || 15}/day</p>
                    </div>
                    <div className="border-t border-white/20 my-4"></div>
                    <div className="flex justify-between items-center text-lg">
                      <p className="text-white font-bold">Total</p>
                      <p className="text-[var(--primary-color)] font-bold">${product.basePrice + (product.insurance?.fee || 15)}/day</p>
                    </div>
                  </div>
                </div>
                
                {/* Rent Button */}
                <button 
                  onClick={handleRentClick}
                  className="w-full text-center rounded-full bg-[var(--primary-color)] text-[#111714] py-3.5 text-lg font-bold hover:bg-opacity-80 transition-all"
                >
                  Rent
                </button>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-16">
              <h2 className="text-3xl font-bold text-white mb-8">Reviews</h2>
              <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
                {/* Rating Summary */}
                <div className="flex flex-col items-center text-center gap-2">
                  <p className="text-white text-6xl font-black">{product.rentalHistory?.averageRating || 4.8}</p>
                  <div className="flex gap-0.5 text-[var(--primary-color)]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className="material-symbols-outlined">
                        {star <= Math.floor(product.rentalHistory?.averageRating || 4.8) ? 'star' : 
                         star === Math.ceil(product.rentalHistory?.averageRating || 4.8) ? 'star_half' : 'star'}
                      </span>
                    ))}
                  </div>
                  <p className="text-white/60 text-sm">{product.rentalHistory?.totalRentals || 23} reviews</p>
                </div>
                
                {/* Rating Breakdown */}
                <div className="w-full flex-1 grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <>
                      <p key={`${rating}-label`} className="text-white text-sm">{rating}</p>
                      <div key={`${rating}-bar`} className="flex h-2 flex-1 overflow-hidden rounded-full bg-[#3d5245]">
                        <div className="rounded-full bg-[var(--primary-color)]" style={{width: `${rating === 5 ? 75 : rating === 4 ? 15 : rating === 3 ? 5 : rating === 2 ? 3 : 2}%`}}></div>
                      </div>
                      <p key={`${rating}-percent`} className="text-white/60 text-sm text-right">{rating === 5 ? 75 : rating === 4 ? 15 : rating === 3 ? 5 : rating === 2 ? 3 : 2}%</p>
                    </>
                  ))}
                </div>
              </div>
              
              {/* Individual Reviews */}
              <div className="mt-12 space-y-8">
                {product.rentalHistory?.recentReviews.map((review, index) => (
                  <div key={index} className="flex flex-col gap-4 p-6 rounded-xl bg-[#1a211d]">
                    <div className="flex items-center gap-3">
                      <div 
                        className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" 
                        style={{backgroundImage: `url("${review.avatar}")`}}
                      ></div>
                      <div className="flex-1">
                        <p className="text-white font-semibold">{review.user}</p>
                        <p className="text-white/60 text-sm">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5 text-[var(--primary-color)]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={`material-symbols-outlined text-base ${star <= review.rating ? '' : 'text-white/40'}`}>
                          star
                        </span>
                      ))}
                    </div>
                    <p className="text-white/80">{review.comment}</p>
                    <div className="flex gap-4 text-white/60">
                      <button className="flex items-center gap-2 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-base">thumb_up</span>
                        <p className="text-sm">{Math.floor(Math.random() * 20) + 5}</p>
                      </button>
                      <button className="flex items-center gap-2 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-base">thumb_down</span>
                        <p className="text-sm">{Math.floor(Math.random() * 5) + 1}</p>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Booking Flow Modal */}
      {showBookingFlow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#1a2520] rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-4">Book {product.name}</h3>
            <p className="text-white/80 mb-6">
              Booking flow will be implemented here. This will include date selection, 
              delivery options, and payment processing.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowBookingFlow(false)}
                className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowBookingFlow(false)}
                className="flex-1 bg-[var(--primary-color)] text-black py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
