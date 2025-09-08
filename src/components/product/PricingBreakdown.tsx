'use client';

import { useState, useEffect } from 'react';
import { 
  ShieldCheckIcon, 
  InformationCircleIcon,
  TruckIcon,
  CalculatorIcon 
} from '@heroicons/react/24/outline';

interface PricingBreakdownProps {
  basePrice: number;
  startDate: Date;
  endDate: Date;
  productValue: number;
  deliveryOption: 'pickup' | 'delivery';
  location: {
    city: string;
    area: string;
    coordinates?: [number, number];
  };
}

interface PricingCalculation {
  rentalDays: number;
  baseTotal: number;
  insuranceFee: number;
  deliveryFee: number;
  platformFee: number;
  gst: number;
  totalAmount: number;
  savings?: number;
}

export default function PricingBreakdown({
  basePrice,
  startDate,
  endDate,
  productValue,
  deliveryOption,
  location
}: PricingBreakdownProps) {
  const [pricing, setPricing] = useState<PricingCalculation>({
    rentalDays: 0,
    baseTotal: 0,
    insuranceFee: 0,
    deliveryFee: 0,
    platformFee: 0,
    gst: 0,
    totalAmount: 0,
    savings: 0
  });

  useEffect(() => {
    if (startDate && endDate) {
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) || 1;
      const baseTotal = basePrice * days;
      const insuranceFee = Math.min(Math.ceil(productValue * 0.001 * days), baseTotal * 0.1);
      const deliveryFee = deliveryOption === 'delivery' ? 
        (location.city.toLowerCase() === 'mumbai' ? 30 : 50) : 0;
      const platformFee = baseTotal * 0.1; // 10% platform fee
      const gst = (baseTotal + insuranceFee + deliveryFee + platformFee) * 0.18; // 18% GST
      const totalAmount = baseTotal + insuranceFee + deliveryFee + platformFee + gst;
      
      setPricing({
        rentalDays: days,
        baseTotal,
        insuranceFee,
        deliveryFee,
        platformFee,
        gst,
        totalAmount,
        savings: days > 7 ? baseTotal * 0.1 : 0 // 10% discount for weekly rentals
      });
    }
  }, [startDate, endDate, basePrice, productValue, deliveryOption, location]);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
        <CalculatorIcon className="h-5 w-5 text-indigo-600 mr-2" />
        Pricing Breakdown
      </h3>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Base Price (₹{basePrice}/day × {pricing.rentalDays} days)</span>
          <span>₹{pricing.baseTotal.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between">
          <div className="flex items-center">
            <span className="text-gray-600">Micro-Insurance</span>
            <InformationCircleIcon className="h-4 w-4 text-gray-400 ml-1" />
          </div>
          <span>₹{pricing.insuranceFee.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between">
          <div className="flex items-center">
            <span className="text-gray-600">
              {deliveryOption === 'delivery' ? 'Delivery Fee' : 'Self Pickup'}
            </span>
            <TruckIcon className="h-4 w-4 text-gray-400 ml-1" />
          </div>
          <span>{deliveryOption === 'delivery' ? `₹${pricing.deliveryFee.toFixed(2)}` : 'Free'}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Platform Fee (10%)</span>
          <span>₹{pricing.platformFee.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">GST (18%)</span>
          <span>₹{pricing.gst.toFixed(2)}</span>
        </div>
        
        {pricing.savings && pricing.savings > 0 && (
          <div className="flex justify-between text-green-600 font-medium pt-2 border-t border-gray-100">
            <span>Weekly Discount</span>
            <span>-₹{pricing.savings.toFixed(2)}</span>
          </div>
        )}
        
        <div className="flex justify-between font-medium text-lg pt-3 mt-3 border-t border-gray-200">
          <span>Total</span>
          <span className="text-indigo-600">
            ₹{pricing.savings ? (pricing.totalAmount - pricing.savings).toFixed(2) : pricing.totalAmount.toFixed(2)}
          </span>
        </div>
      </div>
      
      <div className="mt-4 flex items-center text-sm text-gray-500">
        <ShieldCheckIcon className="h-4 w-4 text-green-500 mr-1" />
        <span>Includes damage protection up to ₹{productValue.toLocaleString()}</span>
      </div>
    </div>
  );
}
