
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useAuth } from '@/contexts/auth';

interface MobileMenuProps {
  isOpen: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: (e: React.FormEvent) => void;
  handleSignOut: () => void;
  setIsMenuOpen: (isOpen: boolean) => void;
}

const MobileMenu = ({
  isOpen,
  searchQuery,
  setSearchQuery,
  handleSearch,
  handleSignOut,
  setIsMenuOpen
}: MobileMenuProps) => {
  const { user, profile } = useAuth();
  
  if (!isOpen) return null;

  // Get only the first name for display
  const firstName = profile?.first_name || 
    user?.user_metadata?.first_name || 
    user?.user_metadata?.name?.split(' ')[0] || 
    'User';
  
  console.log('MobileMenu - User:', user);
  console.log('MobileMenu - Profile:', profile);

  return (
    <div className="container md:hidden">
      <nav className="flex flex-col space-y-4 pb-4">
        {/* Welcome message for mobile - first name only */}
        {user && (
          <div className="text-sm font-medium py-1">
            Welcome, {firstName}!
          </div>
        )}
        
        <Link
          to="/find-lawyers"
          className="text-sm font-medium transition-colors hover:text-primary"
          onClick={() => setIsMenuOpen(false)}
        >
          Find Lawyers
        </Link>
        <Link
          to="/practice-areas"
          className="text-sm font-medium transition-colors hover:text-primary"
          onClick={() => setIsMenuOpen(false)}
        >
          Practice Areas
        </Link>
        <Link
          to="/plans"
          className="text-sm font-medium transition-colors hover:text-primary"
          onClick={() => setIsMenuOpen(false)}
        >
          Plans & Pricing
        </Link>
        <Link
          to="/blog"
          className="text-sm font-medium transition-colors hover:text-primary"
          onClick={() => setIsMenuOpen(false)}
        >
          Blog
        </Link>
        <div className="relative">
          <form onSubmit={handleSearch} className="flex items-center mb-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              className="pl-10 pr-10 h-10"
              placeholder="Search legal topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" size="sm" className="ml-2">
              Search
            </Button>
          </form>
        </div>
        
        {user ? (
          <>
            <Link to="/account" onClick={() => setIsMenuOpen(false)}>
              <Button variant="ghost" className="justify-start">
                Account
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              className="justify-start text-red-500"
              onClick={() => {
                handleSignOut();
                setIsMenuOpen(false);
              }}
            >
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Link to="/sign-in" onClick={() => setIsMenuOpen(false)}>
              <Button variant="ghost" className="justify-start">
                Sign In
              </Button>
            </Link>
            <Link to="/sign-up" onClick={() => setIsMenuOpen(false)}>
              <Button variant="outline" className="justify-start">
                Sign Up
              </Button>
            </Link>
            <Link to="/lawyer-sign-in" onClick={() => setIsMenuOpen(false)}>
              <Button>
                For Lawyers
              </Button>
            </Link>
          </>
        )}
      </nav>
    </div>
  );
};

export default MobileMenu;
