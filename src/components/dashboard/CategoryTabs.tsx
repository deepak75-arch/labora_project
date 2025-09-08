import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, ReactNode } from 'react';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import { Category } from '@/types';
import { 
  FiCamera, 
  FiHeadphones, 
  FiTool, 
  FiZap, 
  FiGrid, 
  FiMonitor,
  FiSmartphone,
  FiVideo,
  FiLayers
} from 'react-icons/fi';

// Create a new interface that doesn't extend Category to avoid type conflicts
interface CategoryWithIcon {
  id: string;
  name: string;
  icon: ReactNode;
}

const categories: CategoryWithIcon[] = [
  { 
    id: 'all', 
    name: 'All Items',
    icon: <FiGrid className="h-4 w-4 mr-2" />
  },
  { 
    id: 'cameras', 
    name: 'Cameras',
    icon: <FiCamera className="h-4 w-4 mr-2" />
  },
  { 
    id: 'lenses', 
    name: 'Lenses',
    icon: <FiCamera className="h-4 w-4 mr-2" />
  },
  { 
    id: 'drones', 
    name: 'Drones',
    icon: <FiVideo className="h-4 w-4 mr-2" />
  },
  { 
    id: 'audio', 
    name: 'Audio',
    icon: <FiHeadphones className="h-4 w-4 mr-2" />
  },
  { 
    id: 'lighting', 
    name: 'Lighting',
    icon: <FiZap className="h-4 w-4 mr-2" />
  },
  { 
    id: 'tripods', 
    name: 'Tripods',
    icon: <FiLayers className="h-4 w-4 mr-2" />
  },
  { 
    id: 'accessories', 
    name: 'Accessories',
    icon: <FiTool className="h-4 w-4 mr-2" />
  },
  { 
    id: 'monitors', 
    name: 'Monitors',
    icon: <FiMonitor className="h-4 w-4 mr-2" />
  },
  { 
    id: 'smartphones', 
    name: 'Smartphones',
    icon: <FiSmartphone className="h-4 w-4 mr-2" />
  },
  { 
    id: 'videography', 
    name: 'Videography',
    icon: <FiVideo className="h-4 w-4 mr-2" />
  },
];

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const springConfig = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 30,
  duration: 0.3
} satisfies Transition;

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  // Filter categories to show most relevant ones and group the rest in a dropdown
  const mainCategories = categories.slice(0, 6);
  const moreCategories = categories.slice(6);
  const [showMore, setShowMore] = useState(false);
  
  return (
    <div className="w-full">
      <Tabs 
        value={activeCategory} 
        onValueChange={onCategoryChange}
        className="w-full"
      >
        <div className="relative">
          <div className="overflow-x-auto pb-2 -mx-4 px-4">
            <TabsList className="w-full justify-start p-1 bg-gray-50 rounded-xl h-auto">
              <AnimatePresence mode="wait">
                {mainCategories.map((category) => (
                  <TabsTrigger 
                    key={category.id} 
                    value={category.id}
                    className="relative px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap data-[state=active]:shadow-sm data-[state=active]:bg-white data-[state=active]:text-primary-600 data-[state=active]:font-semibold transition-colors duration-200 group"
                  >
                    {category.icon}
                    <span>{category.name}</span>
                    {activeCategory === category.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"
                        transition={springConfig}
                      />
                    )}
                  </TabsTrigger>
                ))}
                
                {moreCategories.length > 0 && (
                  <div className="relative">
                    <TabsTrigger 
                      value="more"
                      className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 rounded-lg whitespace-nowrap flex items-center"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowMore(!showMore);
                      }}
                    >
                      <span>More</span>
                      <svg 
                        className={`ml-1 h-4 w-4 transition-transform duration-200 ${showMore ? 'rotate-180' : ''}`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </TabsTrigger>
                    
                    <AnimatePresence>
                      {showMore && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.2 }}
                          className="absolute right-0 mt-2 w-56 origin-top-right bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10"
                        >
                          <div className="py-1">
                            {moreCategories.map((category) => (
                              <button
                                key={category.id}
                                onClick={() => {
                                  onCategoryChange(category.id);
                                  setShowMore(false);
                                }}
                                className={`w-full text-left px-4 py-2 text-sm flex items-center ${
                                  activeCategory === category.id 
                                    ? 'bg-primary-50 text-primary-700 font-medium' 
                                    : 'text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {category.icon}
                                {category.name}
                                {activeCategory === category.id && (
                                  <svg 
                                    className="ml-auto h-5 w-5 text-primary-500" 
                                    fill="currentColor" 
                                    viewBox="0 0 20 20"
                                  >
                                    <path 
                                      fillRule="evenodd" 
                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                                      clipRule="evenodd" 
                                    />
                                  </svg>
                                )}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </AnimatePresence>
            </TabsList>
          </div>
          
          {/* Gradient fade effect for horizontal scroll */}
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none" />
        </div>
      </Tabs>
      
      {/* Active category indicator */}
      <motion.div 
        className="h-0.5 bg-gray-200 mt-1"
        initial={false}
      >
        <motion.div 
          className="h-full bg-primary-500"
          layoutId="activeTab"
          transition={springConfig}
        />
      </motion.div>
    </div>
  );
}
