'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { FiClock, FiMapPin, FiStar } from 'react-icons/fi';
import { Skeleton } from '../ui/skeleton';

// Mock recommendation data - replace with actual ML-powered recommendations
const mockRecommendations = [
  {
    id: 'rec1',
    title: 'Popular Near You',
    items: [
      {
        id: 'p1',
        name: 'Camera Lens Kit',
        price: 25,
        location: '1.2 miles away',
        rating: 4.7,
      },
      {
        id: 'p2',
        name: 'Drone with 4K Camera',
        price: 45,
        location: '0.8 miles away',
        rating: 4.9,
      },
    ],
  },
  {
    id: 'rec2',
    title: 'Best Deals',
    items: [
      {
        id: 'p3',
        name: 'Wireless Microphone',
        price: 15,
        location: '2.1 miles away',
        rating: 4.5,
        deal: '20% off',
      },
      {
        id: 'p4',
        name: 'Camera Stabilizer',
        price: 18,
        location: '1.5 miles away',
        rating: 4.6,
        deal: '15% off',
      },
    ],
  },
];

export function Recommendations() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        // In a real app, you would fetch from your ML-powered recommendation service
        // const response = await fetch('/api/recommendations');
        // const data = await response.json();
        // setRecommendations(data);
        
        // Use mock data for now
        setRecommendations(mockRecommendations);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-full mt-2" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recommended For You</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {recommendations.map((rec) => (
          <div key={rec.id} className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
              {rec.title}
            </h3>
            <div className="space-y-3">
              {rec.items.map((item: any) => (
                <div key={item.id} className="p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{item.name}</h4>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        <FiMapPin className="h-3.5 w-3.5 mr-1" />
                        <span>{item.location}</span>
                      </div>
                      <div className="flex items-center text-sm mt-1">
                        <FiStar className="h-3.5 w-3.5 mr-1 text-yellow-500 fill-yellow-500" />
                        <span className="font-medium">{item.rating}</span>
                        {item.deal && (
                          <span className="ml-2 px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                            {item.deal}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">${item.price}<span className="text-xs font-normal text-muted-foreground">/day</span></div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    Rent Now
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
