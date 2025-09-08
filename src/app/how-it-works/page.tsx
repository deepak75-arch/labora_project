'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function HowItWorksPage() {
  const steps = [
    {
      step: "01",
      title: "List Your Items",
      description: "Upload photos, set your price with AI assistance, and create compelling listings that attract renters.",
      icon: "📸",
      gradient: "from-pink-500 to-rose-500",
      bgGradient: "from-pink-500/20 to-rose-500/20",
      details: [
        "Professional photo guidelines",
        "AI-powered pricing suggestions",
        "Detailed item descriptions",
        "Availability calendar setup"
      ]
    },
    {
      step: "02", 
      title: "Connect with Renters",
      description: "Our smart algorithm matches you with verified renters. Chat securely and build relationships.",
      icon: "🤝",
      gradient: "from-blue-500 to-cyan-500",
      bgGradient: "from-blue-500/20 to-cyan-500/20",
      details: [
        "Verified user profiles",
        "Secure messaging system",
        "Smart matching algorithm",
        "Rating and review system"
      ]
    },
    {
      step: "03",
      title: "Secure Transactions",
      description: "Get paid instantly with full insurance protection and 24/7 support for peace of mind.",
      icon: "💎",
      gradient: "from-purple-500 to-violet-500", 
      bgGradient: "from-purple-500/20 to-violet-500/20",
      details: [
        "Instant payment processing",
        "Comprehensive insurance coverage",
        "24/7 customer support",
        "Damage protection guarantee"
      ]
    }
  ];

  const benefits = [
    {
      title: "For Lenders",
      icon: "💰",
      gradient: "from-green-500 to-emerald-500",
      items: [
        "Turn unused items into income",
        "Set your own rental prices",
        "Full insurance protection",
        "Build your reputation"
      ]
    },
    {
      title: "For Renters", 
      icon: "🎯",
      gradient: "from-blue-500 to-cyan-500",
      items: [
        "Access items without buying",
        "Save money on expensive purchases",
        "Try before you buy",
        "Support local community"
      ]
    }
  ];

  const faqs = [
    {
      question: "How does insurance work?",
      answer: "Every rental is covered by comprehensive insurance up to ₹2.5L with a ₹5K deductible. This protects both lenders and renters against damage or theft."
    },
    {
      question: "How do payments work?",
      answer: "Payments are processed securely through our platform. Funds are held in escrow until the rental is completed successfully, ensuring protection for both parties."
    },
    {
      question: "What if there's a dispute?",
      answer: "Our 24/7 support team mediates disputes fairly. We use AI-powered damage detection and maintain detailed transaction records to resolve issues quickly."
    },
    {
      question: "How are users verified?",
      answer: "All users go through identity verification including phone number, email, and government ID verification. We also maintain honor scores based on rental history."
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-teal-900/20"></div>
          <motion.div
            className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-pink-500/30 to-violet-500/30 blur-3xl top-1/4 left-1/4"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center px-6 py-3 rounded-full border border-cyan-400/30 bg-cyan-400/10 backdrop-blur-sm mb-8">
              <span className="text-cyan-300 mr-3 text-lg">✨</span>
              <span className="text-cyan-100 font-medium">Simple & Secure Process</span>
            </div>
          </motion.div>

          <motion.h1 
            className="text-6xl md:text-8xl font-black mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              How It Works
            </span>
          </motion.h1>

          <motion.p 
            className="text-xl text-gray-300 max-w-3xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Three simple steps to transform your unused items into income streams and access anything you need
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link
              href="/signup"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 to-violet-500 rounded-2xl font-bold text-white text-lg shadow-2xl hover:shadow-pink-500/25 transition-all duration-300"
            >
              Get Started Now
              <motion.span 
                className="ml-2"
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid gap-16 md:gap-20">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="grid md:grid-cols-2 gap-12 items-center"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                  <div className="relative group">
                    <div className={`absolute inset-0 bg-gradient-to-br ${step.bgGradient} rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                    <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
                      <motion.div 
                        className="text-6xl mb-6"
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, delay: index * 0.5 }}
                      >
                        {step.icon}
                      </motion.div>
                      
                      <motion.div 
                        className={`text-8xl font-black bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent mb-4 opacity-20`}
                        whileHover={{ scale: 1.1, opacity: 0.3 }}
                      >
                        {step.step}
                      </motion.div>
                      
                      <h3 className="text-3xl font-bold text-white mb-4">{step.title}</h3>
                      <p className="text-gray-300 text-lg mb-6">{step.description}</p>
                      
                      <ul className="space-y-3">
                        {step.details.map((detail, i) => (
                          <motion.li 
                            key={i}
                            className="flex items-center text-gray-300"
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                          >
                            <span className="text-green-400 mr-3">✓</span>
                            {detail}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r ${step.gradient} rounded-2xl blur-2xl opacity-20`}></div>
                    <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-white/10">
                      <div className="aspect-video bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl flex items-center justify-center">
                        <div className="text-6xl opacity-50">{step.icon}</div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Benefits for Everyone
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Whether you're lending or renting, Labora creates value for our entire community
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                className="group relative"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${benefit.gradient}/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                
                <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center mb-6">
                    <span className="text-4xl mr-4">{benefit.icon}</span>
                    <h3 className="text-2xl font-bold text-white">{benefit.title}</h3>
                  </div>
                  
                  <ul className="space-y-4">
                    {benefit.items.map((item, i) => (
                      <motion.li 
                        key={i}
                        className="flex items-center text-gray-300"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        viewport={{ once: true }}
                      >
                        <span className={`text-transparent bg-gradient-to-r ${benefit.gradient} bg-clip-text mr-3 font-bold`}>●</span>
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                Frequently Asked
              </span>
            </h2>
            <p className="text-xl text-gray-300">
              Everything you need to know about how Labora works
            </p>
          </motion.div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                className="bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <h3 className="text-xl font-bold text-white mb-3">{faq.question}</h3>
                <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl md:text-6xl font-black mb-8">
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Ready to Start?
              </span>
            </h2>
            <p className="text-xl text-gray-300 mb-12">
              Join thousands of users who are already earning and saving with Labora
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="/signup"
                  className="px-12 py-5 bg-gradient-to-r from-pink-500 to-violet-500 rounded-2xl font-bold text-white text-lg shadow-2xl"
                >
                  Start Earning Today
                </Link>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="/browse"
                  className="px-12 py-5 border-2 border-cyan-400/50 rounded-2xl font-bold text-cyan-300 text-lg backdrop-blur-sm hover:bg-cyan-400/10 transition-all duration-300"
                >
                  Browse Items
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
