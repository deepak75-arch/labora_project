'use client';

import { Fragment, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Dialog, Transition } from '@headlessui/react';
import { 
  HomeIcon,
  PlusCircleIcon,
  ShoppingCartIcon,
  CubeIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  XMarkIcon,
  Bars3Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChartBarIcon,
  BellIcon,
  QuestionMarkCircleIcon,
  DocumentTextIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import { useSidebar } from '@/contexts/SidebarContext';
import { motion, AnimatePresence } from 'framer-motion';

// Navigation items
const navigation = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: HomeIcon,
    description: 'Your personalized dashboard',
    badge: null
  },
  { 
    name: 'List an Item', 
    href: '/dashboard/products/new', 
    icon: PlusCircleIcon,
    description: 'Create a new listing',
    badge: 'New'
  },
  { 
    name: 'My Rentals', 
    href: '/dashboard/rentals', 
    icon: ShoppingCartIcon,
    description: 'View your rental history',
    badge: '3'
  },
  { 
    name: 'My Listings', 
    href: '/dashboard/listings', 
    icon: CubeIcon,
    description: 'Manage your listed items',
    badge: null
  },
  { 
    name: 'Analytics', 
    href: '/dashboard/analytics', 
    icon: ChartBarIcon,
    description: 'View your rental statistics',
    badge: null
  },
  { 
    name: 'Community', 
    href: '/dashboard/community', 
    icon: UserGroupIcon,
    description: 'Connect with other renters',
    badge: null
  },
  { 
    name: 'Support', 
    href: '/dashboard/support', 
    icon: QuestionMarkCircleIcon,
    description: 'Get help and support',
    badge: null
  },
  { 
    name: 'Documents', 
    href: '/dashboard/documents', 
    icon: DocumentTextIcon,
    description: 'Your rental agreements',
    badge: '2'
  },
  { 
    name: 'Settings', 
    href: '/dashboard/settings', 
    icon: Cog6ToothIcon,
    description: 'Account and app settings',
    badge: null
  },
];

// Animation variants with proper typing for Framer Motion
import type { Variants } from 'framer-motion';

const sidebarVariants: Variants = {
  open: { 
    x: 0,
    opacity: 1,
    transition: { 
      type: 'spring' as const, 
      stiffness: 300, 
      damping: 30,
      mass: 0.5
    } 
  },
  closed: { 
    x: '-100%',
    opacity: 0,
    transition: { 
      type: 'spring' as const, 
      stiffness: 300, 
      damping: 30,
      mass: 0.5
    } 
  }
};

// NavItem component
const NavItem = ({ 
  item, 
  isActive, 
  onClick 
}: { 
  item: typeof navigation[0]; 
  isActive: boolean; 
  onClick?: () => void;
}) => {
  const { isOpen } = useSidebar();
  return (
    <li>
      <Link
        href={item.href}
        onClick={onClick}
        className={`group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-primary-50 text-primary-700'
            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <div className={`p-2 rounded-lg ${
          isActive 
            ? 'bg-primary-100 text-primary-600' 
            : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200 group-hover:text-gray-700'
        }`}>
          <item.icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span>{item.name}</span>
            {item.badge && (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isActive 
                  ? 'bg-white text-primary-800' 
                  : 'bg-primary-100 text-primary-800'
              }`}>
                {item.badge}
              </span>
            )}
          </div>
          {isActive && (
            <p className="mt-1 text-xs text-gray-500">{item.description}</p>
          )}
        </div>
      </Link>
    </li>
  );
};

export default function Sidebar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { signOut, currentUser } = useAuth();
  const { isOpen, toggleSidebar } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/signin');
    } catch (error) {
      console.error('Failed to sign out', error);
    }
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!currentUser?.displayName) return 'U';
    return currentUser.displayName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={isMobileMenuOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setIsMobileMenuOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-200 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <motion.div 
                  className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4 ring-1 ring-gray-200"
                  initial="closed"
                  animate="open"
                  exit="closed"
                  variants={sidebarVariants}
                >
                  <div className="flex h-16 shrink-0 items-center justify-between">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                      Labora
                    </h1>
                    <button
                      type="button"
                      className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <span className="sr-only">Close menu</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                  
                  {/* User profile */}
                  <div className="flex items-center gap-x-4 px-3 py-4 border-b border-gray-100">
                    <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                      {getUserInitials()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {currentUser?.displayName || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {currentUser?.email || 'user@example.com'}
                      </p>
                    </div>
                  </div>
                  
                  <nav className="flex flex-1 flex-col py-4">
                    <ul className="space-y-1">
                      {navigation.map((item) => (
                        <NavItem 
                          key={item.name}
                          item={item}
                          isActive={pathname === item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                        />
                      ))}
                    </ul>
                    
                    <div className="mt-auto pt-4 border-t border-gray-100">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-x-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                        Sign out
                      </button>
                    </div>
                  </nav>
                </motion.div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <motion.div 
        className={`hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col bg-white border-r border-gray-200 ${isOpen ? 'w-72' : 'w-20'}`}
        initial={{ width: 288 }}
        animate={{ width: isOpen ? 288 : 80 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          <div className={`flex items-center justify-between ${isOpen ? 'px-6' : 'px-4'} h-16 shrink-0`}>
            {isOpen && (
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                Labora
              </h1>
            )}
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {isOpen ? (
                <ChevronLeftIcon className="h-5 w-5" />
              ) : (
                <ChevronRightIcon className="h-5 w-5" />
              )}
              <span className="sr-only">{isOpen ? 'Collapse' : 'Expand'} sidebar</span>
            </button>
          </div>
          
          {isOpen && (
            <nav className="flex-1 px-4 py-4">
              <ul className="space-y-1">
                {navigation.map((item) => (
                  <NavItem 
                    key={item.name}
                    item={item}
                    isActive={pathname === item.href}
                  />
                ))}
              </ul>
              
              <div className="mt-auto pt-4 border-t border-gray-200">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-x-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeftOnRectangleIcon className="h-5 w-5 text-gray-400" />
                  Sign out
                </button>
              </div>
            </nav>
          )}
          
          {!isOpen && (
            <nav className="flex-1 px-2 py-4">
              <ul className="space-y-2">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`group flex items-center justify-center p-2 text-sm font-medium rounded-lg ${
                        pathname === item.href
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                      title={item.name}
                    >
                      <item.icon
                        className={`h-5 w-5 ${
                          pathname === item.href ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-500'
                        }`}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              
              <div className="mt-auto pt-4 border-t border-gray-200">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center p-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Sign out"
                >
                  <ArrowLeftOnRectangleIcon className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </nav>
          )}
        </div>
      </motion.div>

      {/* Mobile header */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-white px-4 py-3 shadow-sm sm:px-6 lg:hidden">
        <div className="flex items-center">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>
          <h2 className="ml-2 text-lg font-medium text-gray-900">
            {navigation.find(item => item.href === pathname)?.name || 'Dashboard'}
          </h2>
        </div>
        <div className="flex items-center gap-x-4">
          <button
            type="button"
            className="p-1.5 rounded-full text-gray-500 hover:text-gray-600 hover:bg-gray-100"
          >
            <span className="sr-only">View notifications</span>
            <BellIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium text-sm">
            {getUserInitials()}
          </div>
        </div>
      </div>
    </>
  );
}
