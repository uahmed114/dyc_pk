
// Common legal issues by practice area - updated to cover more areas generically
export const commonIssues: Record<string, string[]> = {
  'Family Law': ['Divorce', 'Child Custody', 'Child Support', 'Adoption', 'Domestic Violence'],
  'Criminal Defense': ['DUI/DWI', 'Drug Crimes', 'Assault', 'Theft', 'White Collar Crimes'],
  'Personal Injury': ['Car Accidents', 'Slip and Fall', 'Medical Malpractice', 'Workplace Injuries', 'Wrongful Death'],
  'Real Estate': ['Property Transactions', 'Landlord-Tenant', 'Foreclosure', 'Zoning Issues', 'Construction Disputes'],
  'Business Law': ['Business Formation', 'Contracts', 'Business Litigation', 'Mergers & Acquisitions', 'Corporate Compliance'],
  'Employment Law': ['Discrimination', 'Wrongful Termination', 'Sexual Harassment', 'Wage Disputes', 'Employment Contracts'],
  'Immigration': ['Visas', 'Green Cards', 'Citizenship', 'Deportation Defense', 'Asylum'],
  'Estate Planning': ['Wills', 'Trusts', 'Probate', 'Powers of Attorney', 'Estate Administration'],
  'Bankruptcy': ['Chapter 7', 'Chapter 13', 'Chapter 11', 'Debt Negotiation', 'Credit Repair'],
  'Intellectual Property': ['Patents', 'Trademarks', 'Copyrights', 'Trade Secrets', 'IP Litigation'],
  'Tax Law': ['Tax Planning', 'IRS Disputes', 'Tax Audits', 'International Tax', 'State & Local Tax'],
  'Civil Litigation': ['Lawsuits', 'Dispute Resolution', 'Class Actions', 'Appeals', 'Mediation'],
  'Corporate Law': ['Entity Formation', 'Corporate Governance', 'Securities Law', 'Contract Negotiation', 'Compliance'],
  'Medical Malpractice': ['Surgical Errors', 'Misdiagnosis', 'Birth Injuries', 'Medication Errors', 'Hospital Negligence'],
  'Workers Compensation': ['Workplace Injuries', 'Disability Claims', 'Workers\' Rights', 'Occupational Disease', 'Return to Work'],
  'DUI/DWI': ['Drunk Driving', 'License Suspension', 'Field Sobriety Tests', 'Breathalyzer Defense', 'Court Representation'],
  'Social Security Disability': ['Disability Claims', 'Appeals Process', 'Medical Documentation', 'Administrative Hearings', 'Benefits Eligibility'],
  'Consumer Protection': ['Fraud Prevention', 'Debt Collection', 'Lemon Law', 'Identity Theft', 'Consumer Rights'],
  'Environmental Law': ['Environmental Compliance', 'Pollution Control', 'Land Use', 'Natural Resources', 'Climate Change'],
  'Healthcare Law': ['Medical Compliance', 'Healthcare Regulations', 'Patient Rights', 'HIPAA Compliance', 'Medical Licensing']
};

// Generic issues for practice areas not explicitly mapped
export const getGenericIssues = (areaName: string): string[] => {
  // Generate generic issues based on the practice area name
  const baseIssues = [
    'Legal Consultation',
    'Case Evaluation', 
    'Document Review',
    'Legal Representation',
    'Settlement Negotiation'
  ];
  
  // Add area-specific generic issues based on common legal patterns
  if (areaName.toLowerCase().includes('criminal')) {
    return [...baseIssues, 'Criminal Defense', 'Court Representation', 'Plea Negotiations'];
  } else if (areaName.toLowerCase().includes('civil')) {
    return [...baseIssues, 'Civil Litigation', 'Dispute Resolution', 'Settlement'];
  } else if (areaName.toLowerCase().includes('business') || areaName.toLowerCase().includes('corporate')) {
    return [...baseIssues, 'Business Agreements', 'Corporate Compliance', 'Contract Review'];
  } else if (areaName.toLowerCase().includes('family')) {
    return [...baseIssues, 'Family Disputes', 'Legal Documentation', 'Mediation'];
  } else if (areaName.toLowerCase().includes('property') || areaName.toLowerCase().includes('real estate')) {
    return [...baseIssues, 'Property Transactions', 'Title Issues', 'Contract Review'];
  }
  
  return baseIssues;
};

// Default issues if not found in the map
export const defaultIssues = ['Consultation', 'Legal Advice', 'Document Review', 'Representation', 'Settlement Negotiation'];

// Get common issues for a practice area
export const getCommonIssues = (areaName: string): string[] => {
  return commonIssues[areaName] || getGenericIssues(areaName);
};
