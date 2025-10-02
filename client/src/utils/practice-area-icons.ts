
import { 
  Briefcase, 
  Home, 
  Car, 
  Users, 
  FileText, 
  Shield, 
  Landmark, 
  School,
  Gavel,
  Star,
  Calendar,
  Book,
  Film,
  Leaf,
  Heart,
  Handshake,
  Building,
  Scale,
  DollarSign,
  Globe,
  Truck,
  Factory,
  Hammer,
  UserCheck,
  Baby,
  Plane,
  Award,
  Zap,
  TreePine,
  Building2,
  ShoppingCart,
  Wifi,
  Database
} from 'lucide-react';

// Comprehensive map of practice area names to icons
export const iconMap: Record<string, React.ComponentType<any>> = {
  // Common practice areas
  'Family Law': Users,
  'Criminal Defense': Shield,
  'Personal Injury': Car,
  'Real Estate': Home,
  'Business Law': Handshake,
  'Employment Law': Briefcase,
  'Immigration': Landmark,
  'Estate Planning': FileText,
  'Bankruptcy': Gavel,
  'Intellectual Property': Book,
  'Tax Law': Calendar,
  'Civil Litigation': Star,
  'Consumer Problems': Shield,
  'Criminal Charges': Shield,
  'School Issues': School,
  'Elder Care & Rights': Heart,
  'Workplace Trouble': Briefcase,
  'Entertainment & Media': Film,
  'Environment Issues': Leaf,
  
  // Additional comprehensive mappings
  'Corporate Law': Building,
  'Medical Malpractice': Heart,
  'Workers Compensation': UserCheck,
  'DUI/DWI': Car,
  'Social Security Disability': Heart,
  'Consumer Protection': Shield,
  'Environmental Law': TreePine,
  'Healthcare Law': Heart,
  'Insurance Law': Shield,
  'Construction Law': Hammer,
  'Transportation Law': Truck,
  'Energy Law': Zap,
  'Aviation Law': Plane,
  'Maritime Law': Globe,
  'Sports Law': Award,
  'Technology Law': Wifi,
  'Data Privacy': Database,
  'Mergers & Acquisitions': Building2,
  'Securities Law': DollarSign,
  'International Law': Globe,
  'Administrative Law': Landmark,
  'Constitutional Law': Scale,
  'Labor Law': Users,
  'Product Liability': ShoppingCart,
  'Class Action': Users,
  'White Collar Crime': Briefcase,
  'Juvenile Law': Baby,
  'Elder Law': Heart,
  'Disability Law': UserCheck,
  'Civil Rights': Scale,
  'Contract Law': FileText,
  'Tort Law': Scale,
  'Property Law': Home,
  'Landlord Tenant': Home,
  'Foreclosure': Home,
  'Zoning Law': Building,
  'Municipal Law': Landmark,
  'Government Law': Landmark,
  'Public Interest': Scale,
  'Non-Profit Law': Heart,
  'Education Law': School,
  'First Amendment': Book,
  'Privacy Law': Shield,
  'Cybersecurity Law': Shield,
  'Financial Services': DollarSign,
  'Banking Law': Building,
  'Antitrust': Scale,
  'Trade Law': Globe,
  'Customs Law': Globe,
  'Patent Law': Book,
  'Trademark Law': Award,
  'Copyright Law': Book,
  'Trade Secrets': Shield,
  'Franchise Law': Building2,
  'Startup Law': Zap,
  'Venture Capital': DollarSign,
  'Private Equity': DollarSign
};

// Function to normalize practice area names for icon lookup
const normalizePracticeAreaName = (areaName: string): string => {
  return areaName.trim();
};

// Get icon with fallback logic
export const getIcon = (areaName: string) => {
  const normalizedName = normalizePracticeAreaName(areaName);
  
  // Direct match
  if (iconMap[normalizedName]) {
    return iconMap[normalizedName];
  }
  
  // Partial matching for similar terms
  const lowerAreaName = normalizedName.toLowerCase();
  
  for (const [key, icon] of Object.entries(iconMap)) {
    const lowerKey = key.toLowerCase();
    
    // Check if the area name contains key terms
    if (lowerAreaName.includes(lowerKey.split(' ')[0]) || 
        lowerKey.includes(lowerAreaName.split(' ')[0])) {
      return icon;
    }
  }
  
  // Category-based fallback
  if (lowerAreaName.includes('criminal')) return Shield;
  if (lowerAreaName.includes('business') || lowerAreaName.includes('corporate')) return Handshake;
  if (lowerAreaName.includes('family')) return Users;
  if (lowerAreaName.includes('property') || lowerAreaName.includes('real estate')) return Home;
  if (lowerAreaName.includes('employment') || lowerAreaName.includes('labor')) return Briefcase;
  if (lowerAreaName.includes('tax')) return Calendar;
  if (lowerAreaName.includes('immigration')) return Landmark;
  if (lowerAreaName.includes('personal injury') || lowerAreaName.includes('accident')) return Car;
  if (lowerAreaName.includes('intellectual property') || lowerAreaName.includes('patent')) return Book;
  if (lowerAreaName.includes('environment')) return Leaf;
  if (lowerAreaName.includes('health') || lowerAreaName.includes('medical')) return Heart;
  if (lowerAreaName.includes('government') || lowerAreaName.includes('administrative')) return Landmark;
  if (lowerAreaName.includes('litigation') || lowerAreaName.includes('court')) return Scale;
  if (lowerAreaName.includes('contract')) return FileText;
  
  // Default fallback
  return Briefcase;
};
