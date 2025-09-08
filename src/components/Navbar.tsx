'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { Popover, Transition } from '@headlessui/react';
import { 
  Bars3Icon, 
  XMarkIcon, 
  ShoppingCartIcon, 
  BellIcon,
  UserCircleIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon
} from '@heroicons/react/24/outline';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';

// Navigation items
const navigation = [
  { name: 'Browse', href: '/browse' },
  { name: 'How it works', href: '/how-it-works' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

// User navigation items
const userNavigation = [
  { name: 'Your Profile', href: '/dashboard/profile' },
  { name: 'Settings', href: '/dashboard/settings' },
  { name: 'Sign out', href: '/signout' },
];

// Animation variants
const fadeIn = {
  hidden: { opacity: 0, y: -10 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.2 }
  },
  exit: { 
    opacity: 0, 
    y: -10,
    transition: { duration: 0.15 }
  }
};

// NavLink component with active state
const NavLink = ({ 
  href, 
  children, 
  isActive,
  className = ''
}: { 
  href: string; 
  children: React.ReactNode; 
  isActive: boolean;
  className?: string;
}) => (
  <Link
    href={href}
    className={`relative px-3 py-2 text-sm font-medium transition-colors duration-200 ${
      isActive 
        ? 'text-primary-600' 
        : 'text-gray-600 hover:text-primary-600'
    } ${className}`}
  >
    {children}
    {isActive && (
      <motion.span 
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"
        layoutId="activeNavLink"
        initial={false}
        transition={{
          type: 'spring',
          stiffness: 500,
          damping: 30
        }}
      />
    )}
  </Link>
);

// Mobile menu component
const MobileMenu = ({ 
  isOpen, 
  onClose, 
  isAuthenticated 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  isAuthenticated: boolean;
}) => (
  <Transition
    show={isOpen}
    as={Fragment}
    enter="transition ease-out duration-200"
    enterFrom="opacity-0 scale-95"
    enterTo="opacity-100 scale-100"
    leave="transition ease-in duration-150"
    leaveFrom="opacity-100 scale-100"
    leaveTo="opacity-0 scale-95"
  >
    <div className="absolute top-0 inset-x-0 z-50 transform transition lg:hidden">
      <div className="bg-white shadow-lg ring-1 ring-black/5 rounded-b-xl overflow-hidden">
        <div className="px-5 pt-5 pb-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              Labora
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-2 text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              <span className="sr-only">Close menu</span>
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          
          <nav className="mt-6">
            <div className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                >
                  {item.name}
                </Link>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Link
                    href="/dashboard"
                    className="block w-full text-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                    onClick={onClose}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/list-item"
                    className="block w-full text-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    onClick={onClose}
                  >
                    List an Item
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <Link
                    href="/signup"
                    className="block w-full text-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                    onClick={onClose}
                  >
                    Get Started
                  </Link>
                  <p className="text-center text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link 
                      href="/login" 
                      className="font-medium text-primary-600 hover:text-primary-500"
                      onClick={onClose}
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
    </div>
  </Transition>
);

const Navbar = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currentUser, signOut } = useAuth();
  const isAuthenticated = !!currentUser;

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              Labora
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:space-x-8">
            {navigation.map((item) => (
              <NavLink 
                key={item.name} 
                href={item.href}
                isActive={pathname === item.href}
              >
                {item.name}
              </NavLink>
            ))}
          </div>

          {/* Desktop Auth & Actions */}
          <div className="hidden lg:flex lg:items-center lg:space-x-4">
            {isAuthenticated ? (
              <>
                <Link 
                  href="/list-item" 
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <PlusCircleIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                  List an Item
                </Link>
                
                <div className="ml-4 flex items-center space-x-4">
                  <button
                    type="button"
                    className="p-1 rounded-full text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <span className="sr-only">View notifications</span>
                    <BellIcon className="h-6 w-6" aria-hidden="true" />
                  </button>
                  
                  <Link
                    href="/dashboard/rentals"
                    className="p-1 rounded-full text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <span className="sr-only">View rentals</span>
                    <ShoppingCartIcon className="h-6 w-6" aria-hidden="true" />
                  </Link>
                  
                  <Popover className="relative">
                    {({ open }) => (
                      <>
                        <Popover.Button
                          className={`p-1 rounded-full ${
                            open ? 'ring-2 ring-primary-500 ring-offset-2' : ''
                          } text-gray-500 hover:text-gray-700 focus:outline-none`}
                        >
                          <span className="sr-only">Open user menu</span>
                          <UserCircleIcon className="h-8 w-8 text-gray-400" aria-hidden="true" />
                        </Popover.Button>
                        
                        <Transition
                          as={Fragment}
                          enter="transition ease-out duration-200"
                          enterFrom="opacity-0 translate-y-1"
                          enterTo="opacity-100 translate-y-0"
                          leave="transition ease-in duration-150"
                          leaveFrom="opacity-100 translate-y-0"
                          leaveTo="opacity-0 translate-y-1"
                        >
                          <Popover.Panel className="absolute right-0 z-10 mt-2 w-48 rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                            {userNavigation.map((item) => (
                              <Link
                                key={item.name}
                                href={item.href}
                                onClick={item.name === 'Sign out' ? signOut : undefined}
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                {item.name}
                              </Link>
                            ))}
                          </Popover.Panel>
                        </Transition>
                      </>
                    )}
                  </Popover>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <MobileMenu 
        isOpen={isMenuOpen} 
        onClose={closeMenu} 
        isAuthenticated={isAuthenticated} 
      />
      
      {/* Search bar for mobile */}
      <div className="lg:hidden border-t border-gray-200 px-4 py-3">
        <div className="relative rounded-md shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            name="search"
            id="mobile-search"
            className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
            placeholder="Search for items..."
          />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
