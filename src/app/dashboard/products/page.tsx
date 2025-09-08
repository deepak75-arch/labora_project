'use client';

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { addProduct, uploadProductImages } from "@/lib/productService";
import { getSuggestedPrice, getMarketInsights } from "@/lib/mlService";
import { toast } from "sonner";
import { FiUpload, FiDollarSign, FiCheckCircle, FiXCircle } from 'react-icons/fi';

type ProductCondition = 'new' | 'like_new' | 'good' | 'fair' | 'poor';

const categories = [
  'Electronics',
  'Tools',
  'Sports & Outdoors',
  'Home & Garden',
  'Party & Events',
  'Clothing',
  'Vehicles',
  'Other'
];

interface FormData {
  name: string;
  brand: string;
  model: string;
  category: string;
  description: string;
  condition: ProductCondition;
  dailyRate: string;
  isAvailable: boolean;
  insuranceFee: number;
}

export default function ProductListingPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("details");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [marketInsights, setMarketInsights] = useState<any>(null);
  
  const [formData, setFormData] = useState<FormData>({
    name: "",
    brand: "",
    model: "",
    category: "",
    description: "",
    condition: "good",
    dailyRate: "",
    isAvailable: true,
    insuranceFee: 0,
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const removeImage = (index: number) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Update market insights when category changes
  useEffect(() => {
    if (formData.category) {
      const insights = getMarketInsights(formData.category);
      setMarketInsights(insights);
    }
  }, [formData.category]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      
      // If daily rate is being updated, calculate insurance fee (10% of daily rate, minimum ₹10)
      if (name === 'dailyRate') {
        const dailyRate = parseFloat(value) || 0;
        const calculatedInsurance = dailyRate * 0.1;
        newData.insuranceFee = Math.max(10, parseFloat(calculatedInsurance.toFixed(2)));
      }
      
      return newData;
    });
  };

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    let selectedFiles: FileList | null = null;
    
    if ('dataTransfer' in e) {
      // Handle drag and drop
      selectedFiles = e.dataTransfer.files;
    } else if (e.target.files) {
      // Handle file input
      selectedFiles = e.target.files;
    }
    
    if (selectedFiles && selectedFiles.length > 0) {
      let newFiles = Array.from(selectedFiles);
      
      // Filter out non-image/video files
      newFiles = newFiles.filter(file => 
        file.type.startsWith('image/') || file.type.startsWith('video/')
      );
      
      if (newFiles.length === 0) {
        toast.error('Please upload only image or video files');
        return;
      }
      
      // Limit to 10 files total
      const remainingSlots = 10 - files.length;
      if (newFiles.length > remainingSlots) {
        toast.warning(`You can upload a maximum of 10 files. ${remainingSlots} slots remaining.`);
        newFiles = newFiles.slice(0, remainingSlots);
      }
      
      setFiles(prev => [...prev, ...newFiles]);
      
      // Create preview URLs
      const urls = newFiles.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...urls]);
    }
  }, [files.length]);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => {
      const newUrls = [...prev];
      URL.revokeObjectURL(newUrls[index]);
      return newUrls.filter((_, i) => i !== index);
    });
  };

  // Depreciation factors based on condition
  const getDepreciationFactor = (condition: ProductCondition): number => {
    switch (condition) {
      case 'new': return 0.02;       // 2% of retail price per day
      case 'like_new': return 0.0175; // 1.75%
      case 'good': return 0.015;      // 1.5%
      case 'fair': return 0.0125;     // 1.25%
      case 'poor': return 0.01;       // 1%
      default: return 0.01;
    }
  };

  // Get demand index based on category and market insights
  const getDemandIndex = (category: string): number => {
    // In a real app, this would come from market data
    // For now, using mock data
    const demandMap: Record<string, number> = {
      'electronics': 1.2,
      'tools': 1.0,
      'sports-outdoors': 1.1,
      'home-garden': 1.0,
      'clothing': 0.9,
      'vehicles': 1.3,
      'other': 1.0
    };
    return demandMap[category.toLowerCase()] || 1.0;
  };

  // Get availability index based on similar items in the market
  const getAvailabilityIndex = (category: string): number => {
    // In a real app, this would come from database/API
    // For now, using mock data
    const availabilityMap: Record<string, number> = {
      'electronics': 0.9,  // High competition
      'tools': 0.8,
      'sports-outdoors': 0.85,
      'home-garden': 0.75,
      'clothing': 0.7,    // Lower competition
      'vehicles': 1.1,    // Fewer options available
      'other': 1.0
    };
    return availabilityMap[category.toLowerCase()] || 1.0;
  };

  const suggestPrice = () => {
    if (!formData.category || !formData.condition) {
      toast.warning('Please select category and condition first');
      return;
    }
    
    // Get base price from market insights or use a default
    const basePrice = marketInsights?.basePrice || 1000; // Default ₹1000 if no market data
    
    // Calculate suggested price using the formula:
    // Price = Base Price × Depreciation Factor × (Demand Index / Availability Index)
    const depreciationFactor = getDepreciationFactor(formData.condition);
    const demandIndex = getDemandIndex(formData.category);
    const availabilityIndex = getAvailabilityIndex(formData.category);
    
    let suggestedPrice = basePrice * depreciationFactor * (demandIndex / availabilityIndex);
    
    // Round to nearest 5 for cleaner pricing
    suggestedPrice = Math.round(suggestedPrice / 5) * 5;
    
    // Ensure minimum price of ₹10
    suggestedPrice = Math.max(10, suggestedPrice);
    
    // Calculate insurance (10% of price, minimum ₹10)
    const insuranceFee = Math.max(10, suggestedPrice * 0.1);
    
    setFormData(prev => ({
      ...prev,
      dailyRate: suggestedPrice.toString(),
      insuranceFee: parseFloat(insuranceFee.toFixed(2))
    }));
    
    toast.success(`Suggested price: ₹${suggestedPrice}/day (${formData.condition} condition)`);
  };

  // This function is no longer needed as we're calculating insurance in handleInputChange
  // and suggestPrice functions

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.category) errors.category = 'Please select a category';
    if (files.length < 2) errors.images = 'Please upload at least 2 images';
    if (!formData.dailyRate || isNaN(parseFloat(formData.dailyRate))) {
      errors.dailyRate = 'Please enter a valid daily rate';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error('You must be logged in to list a product');
      return;
    }
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 1. Upload images to storage
      toast.loading('Uploading images...');
      const imageUrls = await uploadProductImages(files, currentUser.uid);
      
      // 2. Create product in Firestore
      toast.loading('Creating product listing...');
      const productData = {
        ...formData,
        ownerId: currentUser.uid,
        images: imageUrls,
        insuranceFee: formData.insuranceFee,
        dailyRate: parseFloat(formData.dailyRate),
        status: 'published',
        rentalCount: 0,
        rating: 0,
        location: {
          address: '', // TODO: Add location picker
          coordinates: {
            latitude: 0,
            longitude: 0
          }
        },
        features: [],
        rules: [],
        availability: {
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        }
      };
      
      const productId = await addProduct(productData);
      
      // 3. Show success message and redirect
      toast.success('Product listed successfully!');
      router.push(`/dashboard/listings`);
      
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Failed to create product. Please try again.');
    } finally {
      setIsSubmitting(false);
      toast.dismiss();
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">List a New Product</h1>
        <Button onClick={() => setFormData(prev => ({ ...prev, isAvailable: !prev.isAvailable }))}>
          {formData.isAvailable ? (
            <><FiCheckCircle className="mr-2" /> Available for Rent</>
          ) : (
            <><FiXCircle className="mr-2" /> Mark as Available</>
          )}
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Product Details</TabsTrigger>
            <TabsTrigger value="media">Photos & Videos</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Product Name *</label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    required
                    className={formErrors.name ? 'border-red-500' : ''}
                  />
                  {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Brand *</label>
                    <Input
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="e.g., Sony, Apple"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Model (Optional)</label>
                    <Input
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      placeholder="e.g., XPS 13, iPhone 12"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger className={formErrors.category ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category.toLowerCase().replace(/\s+/g, '-')}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.category && <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Condition *</label>
                    <Select
                      value={formData.condition}
                      onValueChange={(value: ProductCondition) => 
                        setFormData(prev => ({ ...prev, condition: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="like_new">Like New</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description *</label>
                  <Textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your product in detail..."
                    rows={4}
                    required
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab('media')}>
                    Next: Add Media
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="media">
            <Card>
              <CardHeader>
                <CardTitle>Add Photos & Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`border-2 border-dashed rounded-lg p-8 text-center ${formErrors.images ? 'border-red-500' : 'border-gray-300'}`}>
                  {formErrors.images && <p className="text-red-500 text-sm mb-4">{formErrors.images}</p>}
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <FiUpload className="h-12 w-12 text-gray-400" />
                    <div className="text-sm text-gray-500">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none"
                      >
                        <span>Upload files</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          multiple
                          accept="image/*,video/*"
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF, MP4 up to 10MB</p>
                  </div>
                </div>

                {previewUrls.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-medium mb-3">Uploaded Media</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {previewUrls.map((url, index) => (
                        <div key={index} className="relative group">
                          <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                            {url.endsWith('.mp4') ? (
                              <video
                                src={url}
                                className="h-full w-full object-cover"
                                controls
                              />
                            ) : (
                              <img
                                src={url}
                                alt={`Preview ${index + 1}`}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <FiXCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-6">
                  <Button type="button" variant="outline" onClick={() => setActiveTab('details')}>
                    Back
                  </Button>
                  <Button type="button" onClick={() => setActiveTab('pricing')}>
                    Next: Set Pricing
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pricing">
            <Card>
              <CardHeader>
                <CardTitle>Set Your Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Daily Rental Rate (₹) *</label>
                    <div className="relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiDollarSign className="h-5 w-5 text-gray-400" />
                      </div>
                      <Input
                        type="number"
                        name="dailyRate"
                        value={formData.dailyRate}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        className="pl-10"
                        required
                      />
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={suggestPrice}
                        >
                          Suggest Price
                        </Button>
                        {formData.brand && formData.category && (
                          <span className="text-xs text-gray-500">
                            Based on: {formData.brand} • {formData.category}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Our AI analyzes market trends, condition, and demand to suggest the best price.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Insurance Fee (10% of daily rate) *
                    </label>
                    <div className="relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiDollarSign className="h-5 w-5 text-gray-400" />
                      </div>
                      <Input
                        type="text"
                        value={`${formData.insuranceFee.toFixed(2)}`}
                        readOnly
                        className="pl-10 bg-gray-50"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      This covers potential damages to your item during the rental period.
                    </p>
                  </div>

                  <div className="pt-2">
                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex justify-between">
                        <span className="font-medium">You'll earn per day (approx.)</span>
                        <span className="font-semibold">
                          ${(parseFloat(formData.dailyRate || '0') - formData.insuranceFee).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab('media')}>
                    Back
                  </Button>
                  <Button type="submit">Publish Listing</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  );
}
