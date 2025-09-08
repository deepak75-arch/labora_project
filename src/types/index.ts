export interface Category {
  id: string;
  name: string;
  icon?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  condition: 'new' | 'like_new' | 'excellent' | 'good' | 'fair' | 'poor';
  dailyRate: number;
  images: string[];
  ownerId: string;
  location: {
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  rating?: number;
  reviewCount?: number;
  distance?: string;
  isFavorite?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Recommendation {
  id: string;
  title: string;
  items: RecommendationItem[];
}

export interface RecommendationItem {
  id: string;
  name: string;
  price: number;
  location: string;
  rating: number;
  deal?: string;
}
