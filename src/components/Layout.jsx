import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Pill, Users, Settings, Menu, X, Bell, Heart, Apple, Zap, 
  Brain, LifeBuoy, Laptop as NotebookText, CalendarDays, LogOut, User
} from 'lucide-react';
import { Button } from '../components/ui/button.jsx';
import { useToast } from '../components/ui/use-toast.js';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient.js';

const Layout = () => {
  const [_profileChecked, setProfileChecked] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const checkProfile = async () => {
      if (!user || location.pathname.startsWith('/profile/create')) return;
      const { data, _error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (!data) {
        navigate('/profile/create');
      } else {
        setProfileChecked(true);
      }
    };
    checkProfile();
    // Only run when user or location changes
    // eslint-disable-next-line
  }, [user, location.pathname]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { toast } = useToast();
  // const { signOut } = useAuth(); // Already declared at the top
 
  
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleProfileMenu = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: 'Error',
        description: 'Failed to sign out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const { t } = useTranslation();
  
  const navItems = [
    { path: '/', label: t('navigation.home'), icon: <Home className="h-6 w-6" /> },
    { path: '/medications', label: t('navigation.medications'), icon: <Pill className="h-6 w-6" /> },
    { path: '/health-journal', label: t('navigation.healthLog'), icon: <NotebookText className="h-6 w-6" /> },
    { path: '/appointments', label: t('navigation.appointments'), icon: <CalendarDays className="h-6 w-6" /> },
    { path: '/nutrition', label: t('navigation.nutrition'), icon: <Apple className="h-6 w-6" /> },
    { path: '/wellness', label: t('navigation.wellness'), icon: <Zap className="h-6 w-6" /> },
    { path: '/mental-wellness', label: t('navigation.mind'), icon: <Brain className="h-6 w-6" /> },
    { path: '/family-network', label: t('navigation.family'), icon: <Users className="h-6 w-6" /> },
    { path: '/help', label: t('navigation.help'), icon: <LifeBuoy className="h-6 w-6" /> },
    { path: '/settings', label: t('navigation.settings'), icon: <Settings className="h-6 w-6" /> },
  ];

  const showNotification = () => {
    toast({
      title: t('reminder.title'),
      description: t('reminder.description'),
      duration: 5000,
    });
  };

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const profileButton = document.getElementById('profile-button');
      const profileMenu = document.getElementById('profile-menu');
      
      if (profileButton && profileMenu && 
          !profileButton.contains(event.target) && 
          !profileMenu.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white shadow-md py-3 px-4 sm:px-6 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1, ease: "easeInOut", repeat: Infinity, repeatDelay: 5 }}
              className="bg-primary rounded-full p-2"
            >
              <Heart className="h-6 w-6 text-white" />
            </motion.div>
            <span className="text-xl sm:text-2xl font-bold text-primary">{t('appName')}</span>
          </Link>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={showNotification}
              className="relative text-gray-600 hover:text-primary"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center animate-pulse">
                2
              </span>
              <span className="sr-only">{t('navigation.notifications')}</span>
            </Button>

            {user && (
              <div className="relative">
                <Button
                  id="profile-button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-8 w-8"
                  onClick={toggleProfileMenu}
                  aria-label="User profile"
                >
                  {user.user_metadata?.avatar_url ? (
                    <img
                      src={user.user_metadata.avatar_url}
                      alt="Profile"
                      className="h-8 w-8 rounded-full"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                  )}
                </Button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      id="profile-menu"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50"
                    >
                      <div className="px-4 py-2 border-b">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.email}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user.user_metadata?.full_name || 'User'}
                        </p>
                      </div>
                      <button type="button"
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden text-gray-600 hover:text-primary" 
              onClick={toggleMobileMenu}
              aria-label={isMobileMenuOpen ? t('navigation.closeMenu') : t('navigation.openMenu')}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white shadow-lg fixed top-16 left-0 right-0 z-40 overflow-y-auto max-h-[calc(100vh-4rem)]"
        >
          <nav className="container mx-auto py-4">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center p-3 rounded-lg text-lg transition-colors duration-150 ${
                      location.pathname === item.path
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-primary'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {React.cloneElement(item.icon, { className: `h-5 w-5 ${location.pathname === item.path ? 'text-white' : 'text-gray-500 group-hover:text-primary'}` })}
                    <span className="ml-3">{item.label}</span>
                  </Link>
                </li>
              ))}
              {user && (
                <li>
                  <button type="button"
                    onClick={handleSignOut}
                    className="flex items-center w-full p-3 rounded-lg text-lg text-gray-700 hover:bg-gray-100 hover:text-red-600 transition-colors duration-150"
                  >
                    <LogOut className="h-5 w-5 text-gray-500 group-hover:text-red-500" />
                    <span className="ml-3">Sign Out</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </motion.div>
      )}

      <div className="flex flex-1 container mx-auto min-h-0">
        <aside className="hidden md:flex flex-col w-64 py-8 pr-8 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <nav>
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`group flex items-center p-3 rounded-lg text-base transition-colors duration-150 ${
                      location.pathname === item.path
                        ? 'bg-primary text-white shadow-md'
                        : 'text-gray-700 hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    {React.cloneElement(item.icon, { className: `h-5 w-5 ${location.pathname === item.path ? 'text-white' : 'text-gray-500 group-hover:text-primary'}` })}
                    <span className="ml-3">{item.label}</span>
                  </Link>
                </li>
              ))}
              {user && (
                <li>
                  <button type="button"
                    onClick={handleSignOut}
                    className="group flex items-center w-full p-3 rounded-lg text-base text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-150"
                  >
                    <LogOut className="h-5 w-5 text-gray-500 group-hover:text-red-500" />
                    <span className="ml-3">Sign Out</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </aside>

        <main className="flex-1 min-w-0 px-0 md:px-4 py-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      
      <footer className="bg-white shadow-inner mt-auto border-t">
        <div className="container mx-auto text-center py-4 text-sm text-gray-500">
          <p> {new Date().getFullYear()} CareCompanion. All rights reserved.</p>
          <p className="mt-1">Designed with <Heart className="inline h-4 w-4 text-red-500" /> for our beloved seniors.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
