'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiShield, FiDollarSign, FiInfo, FiCheck, FiX, FiAlertTriangle, FiPhone, FiMail, FiClock, FiFileText } from 'react-icons/fi';

interface InsurancePlan {
  id: string;
  name: string;
  coverage: number;
  premium: number;
  features: string[];
  exclusions: string[];
  popular?: boolean;
}

export default function InsurancePage() {
  const [selectedPlan, setSelectedPlan] = useState<string>('standard');
  const [activeTab, setActiveTab] = useState<'plans' | 'pricing' | 'claims' | 'faq'>('plans');

  const insurancePlans: InsurancePlan[] = [
    {
      id: 'basic',
      name: 'Basic Protection',
      coverage: 10000,
      premium: 3,
      features: [
        'Damage protection up to ₹10,000',
        'Theft coverage',
        'Basic customer support',
        'Online claim filing'
      ],
      exclusions: [
        'Intentional damage',
        'Normal wear and tear',
        'Water damage'
      ]
    },
    {
      id: 'standard',
      name: 'Standard Protection',
      coverage: 50000,
      premium: 5,
      features: [
        'Damage protection up to ₹50,000',
        'Theft and loss coverage',
        'Priority customer support',
        'AI-powered damage verification',
        'Fast claim processing (24-48 hours)',
        'Replacement guarantee'
      ],
      exclusions: [
        'Intentional damage',
        'Normal wear and tear'
      ],
      popular: true
    },
    {
      id: 'premium',
      name: 'Premium Protection',
      coverage: 100000,
      premium: 8,
      features: [
        'Damage protection up to ₹1,00,000',
        'Complete theft and loss coverage',
        '24/7 premium support',
        'AI-powered damage verification',
        'Instant claim processing',
        'Immediate replacement',
        'Legal protection',
        'International coverage'
      ],
      exclusions: [
        'Intentional damage only'
      ]
    }
  ];

  const pricingBreakdown = {
    platformFee: 10, // percentage
    paymentGatewayFee: 2.5, // percentage
    gst: 18, // percentage
    deliveryFee: {
      pickup: 0,
      standard: 30,
      express: 50
    }
  };

  const claimProcess = [
    {
      step: 1,
      title: 'Report Incident',
      description: 'Report damage or loss immediately through the app or website',
      timeframe: 'Within 24 hours'
    },
    {
      step: 2,
      title: 'AI Verification',
      description: 'Our AI system analyzes photos/videos to assess damage',
      timeframe: '2-4 hours'
    },
    {
      step: 3,
      title: 'Claim Review',
      description: 'Insurance team reviews the claim and AI assessment',
      timeframe: '24-48 hours'
    },
    {
      step: 4,
      title: 'Settlement',
      description: 'Approved claims are settled directly to your account',
      timeframe: '1-3 business days'
    }
  ];

  const faqs = [
    {
      question: 'What is covered under Labora insurance?',
      answer: 'Our insurance covers accidental damage, theft, and loss of rented items. Coverage varies by plan, from ₹10,000 to ₹1,00,000.'
    },
    {
      question: 'How is the insurance premium calculated?',
      answer: 'Premium is calculated as a percentage of the daily rental rate, ranging from 3% to 8% based on the selected plan and item value.'
    },
    {
      question: 'What is not covered?',
      answer: 'Intentional damage, normal wear and tear, and pre-existing damage are not covered. Water damage is excluded in basic plans.'
    },
    {
      question: 'How quickly are claims processed?',
      answer: 'Standard claims are processed within 24-48 hours. Premium plan users get instant processing for claims under ₹25,000.'
    },
    {
      question: 'Can I upgrade my insurance plan?',
      answer: 'Yes, you can upgrade your plan before confirming the rental. Downgrades are not allowed once booking is confirmed.'
    },
    {
      question: 'What happens if the item is completely damaged?',
      answer: 'For total loss or irreparable damage, we provide full replacement value up to your coverage limit.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium mb-4"
          >
            <FiShield className="h-4 w-4" />
            Insurance & Pricing Transparency
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-bold text-gray-900 mb-4"
          >
            Complete Protection for Your Rentals
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Transparent pricing and comprehensive insurance coverage to protect both renters and lenders
          </motion.p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: 'plans', label: 'Insurance Plans', icon: FiShield },
                { id: 'pricing', label: 'Pricing Structure', icon: FiDollarSign },
                { id: 'claims', label: 'Claims Process', icon: FiFileText },
                { id: 'faq', label: 'FAQ', icon: FiInfo }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'plans' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Protection Level</h2>
                  <p className="text-gray-600">All plans include AI-powered damage verification and 24/7 support</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {insurancePlans.map((plan) => (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: insurancePlans.indexOf(plan) * 0.1 }}
                      className={`relative bg-white border-2 rounded-xl p-6 cursor-pointer transition-all ${
                        selectedPlan === plan.id
                          ? 'border-blue-500 shadow-lg'
                          : 'border-gray-200 hover:border-gray-300'
                      } ${plan.popular ? 'ring-2 ring-blue-500 ring-opacity-20' : ''}`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                            MOST POPULAR
                          </span>
                        </div>
                      )}

                      <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                        <div className="text-3xl font-bold text-blue-600 mb-1">
                          {plan.premium}%
                        </div>
                        <p className="text-sm text-gray-600">of rental value per day</p>
                        <div className="text-lg font-semibold text-gray-900 mt-2">
                          Coverage up to ₹{plan.coverage.toLocaleString()}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Included Features:</h4>
                          <ul className="space-y-2">
                            {plan.features.map((feature, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                                <FiCheck className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Exclusions:</h4>
                          <ul className="space-y-2">
                            {plan.exclusions.map((exclusion, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                                <FiX className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                {exclusion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <button
                        className={`w-full mt-6 py-3 px-4 rounded-lg font-medium transition-colors ${
                          selectedPlan === plan.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {selectedPlan === plan.id ? 'Selected' : 'Select Plan'}
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'pricing' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Transparent Pricing Structure</h2>
                  <p className="text-gray-600">No hidden fees - here's exactly how pricing works</p>
                </div>

                {/* Fee Breakdown */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Fee Structure</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">Platform Fee</span>
                        <span className="font-semibold text-gray-900">{pricingBreakdown.platformFee}% of rental</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">Payment Gateway</span>
                        <span className="font-semibold text-gray-900">{pricingBreakdown.paymentGatewayFee}% of total</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">GST</span>
                        <span className="font-semibold text-gray-900">{pricingBreakdown.gst}% on fees</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">Self Pickup</span>
                        <span className="font-semibold text-green-600">Free</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">Standard Delivery</span>
                        <span className="font-semibold text-gray-900">₹{pricingBreakdown.deliveryFee.standard}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <span className="text-gray-700">Express Delivery</span>
                        <span className="font-semibold text-gray-900">₹{pricingBreakdown.deliveryFee.express}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Example Calculation */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Example: MacBook Pro Rental (3 days)</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Base rental (₹300/day × 3 days)</span>
                      <span className="font-medium">₹900</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Insurance (5% × ₹900)</span>
                      <span className="font-medium">₹45</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Platform fee (10% × ₹900)</span>
                      <span className="font-medium">₹90</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery (Standard)</span>
                      <span className="font-medium">₹30</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">GST (18% on fees)</span>
                      <span className="font-medium">₹29.70</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Amount</span>
                        <span className="text-green-600">₹1,094.70</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'claims' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Simple Claims Process</h2>
                  <p className="text-gray-600">Fast, AI-powered claim processing with transparent timelines</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {claimProcess.map((step, index) => (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-blue-600 font-bold text-lg">{step.step}</span>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                        <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                          <FiClock className="h-3 w-3" />
                          {step.timeframe}
                        </div>
                      </div>
                      {index < claimProcess.length - 1 && (
                        <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gray-300 transform -translate-y-1/2" />
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Contact Information */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">Need Help with Claims?</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <FiPhone className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-blue-900">24/7 Claims Helpline</div>
                        <div className="text-blue-700">1800-123-4567</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <FiMail className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-blue-900">Claims Email</div>
                        <div className="text-blue-700">claims@labora.com</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'faq' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
                  <p className="text-gray-600">Everything you need to know about our insurance and pricing</p>
                </div>

                <div className="space-y-4">
                  {faqs.map((faq, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white border border-gray-200 rounded-xl p-6"
                    >
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-start gap-2">
                        <FiInfo className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        {faq.question}
                      </h3>
                      <p className="text-gray-600 ml-7">{faq.answer}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Still have questions */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-center text-white">
                  <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
                  <p className="mb-4 opacity-90">Our support team is here to help 24/7</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
                      Contact Support
                    </button>
                    <button className="border border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-blue-600 transition-colors">
                      Live Chat
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
