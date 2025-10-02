import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth';
import { useToast } from '@/hooks/use-toast';
import { NotificationCenter } from '@/components/messaging/NotificationCenter';
import MainNavLinks from './main-nav-links';
import UserMenu from './user-menu';
import MobileMenu from './mobile-menu';
import SearchDialog from './search-dialog';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

const MainNav = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdminUser, setIsAdminUser] = useState(false);
  const navigate = useNavigate();
  const { user, signOut, profile, isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();

  // Check admin status
  React.useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const adminStatus = await isAdmin();
          setIsAdminUser(adminStatus);
        } catch (error) {
          setIsAdminUser(false);
        }
      } else {
        setIsAdminUser(false);
      }
    };
    
    if (user) {
      checkAdminStatus();
    }
  }, [user, isAdmin]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account.",
      });
    } catch (error) {
      // Still navigate to home since local state is cleared
      navigate('/');
      toast({
        title: "Signed out locally",
        description: "You've been signed out, though there was a server issue.",
        variant: "default",
      });
    }
  };

  // Get first name only for the welcome message
  const firstName = profile?.first_name || user?.user_metadata?.first_name || user?.user_metadata?.name?.split(' ')[0] || 'User';

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center">
        <div className="flex items-center space-x-4 md:space-x-8">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-brand-700">Drop Your Case.pk</span>
          </Link>
          
          <MainNavLinks />
        </div>
        
        <div className="flex flex-1 items-center justify-end space-x-4">
          {/* Welcome message for authenticated users - first name only */}
          {user && (
            <div className="hidden md:flex items-center text-sm font-medium mr-2">
              {t('nav.welcome', { name: firstName })}
            </div>
          )}
          
          {/* Lawyer Portal Link */}
          {user && profile?.user_type === 'lawyer' && !isAdminUser && (
            <Link to="/lawyer-dashboard">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Shield className="h-4 w-4 mr-2" />
                {t('nav.lawyerPortal')}
              </Button>
            </Link>
          )}
          
          {/* Admin Portal Link - More prominent */}
          {user && isAdminUser && (
            <Link to="/admin-dashboard">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Shield className="h-4 w-4 mr-2" />
                {t('nav.adminPortal')}
              </Button>
            </Link>
          )}
          
          <div className="hidden md:flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>
            {user && <NotificationCenter />}
          </div>
          <LanguageSwitcher />
          {user ? (
            <UserMenu handleSignOut={handleSignOut} />
          ) : (
            <>
              <Link to="/sign-in">
                <Button variant="ghost" className="mr-2 hidden md:flex">
                  {t('nav.signIn')}
                </Button>
              </Link>
              
              <Link to="/sign-up">
                <Button variant="outline" className="mr-2 hidden md:flex">
                  {t('nav.signUp')}
                </Button>
              </Link>
              
              <Link to="/lawyer-sign-in">
                <Button className="hidden md:flex">
                  {t('nav.forLawyers')}
                </Button>
              </Link>
            </>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={toggleMenu}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>
      
      <MobileMenu 
        isOpen={isMenuOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
        handleSignOut={handleSignOut}
        setIsMenuOpen={setIsMenuOpen}
      />

      <SearchDialog 
        open={searchOpen}
        setOpen={setSearchOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
      />
    </header>
  );
};

export default MainNav;
