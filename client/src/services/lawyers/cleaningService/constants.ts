
// Standard practice areas - comprehensive list of common legal practice areas
export const standardPracticeAreas = new Set([
  // Personal Injury & Accidents
  'Personal Injury',
  'Car Accidents',
  'Motorcycle Accidents',
  'Truck Accidents',
  'Slip and Fall',
  'Medical Malpractice',
  'Workers Compensation',
  'Wrongful Death',
  'Product Liability',
  'Premises Liability',
  
  // Criminal Law
  'Criminal Defense',
  'DUI/DWI',
  'Drug Crimes',
  'White Collar Crime',
  'Violent Crimes',
  'Traffic Violations',
  'Juvenile Defense',
  'Domestic Violence',
  
  // Family Law
  'Family Law',
  'Divorce',
  'Child Custody',
  'Child Support',
  'Alimony',
  'Adoption',
  'Domestic Relations',
  'Prenuptial Agreements',
  
  // Business & Corporate
  'Business Law',
  'Corporate Law',
  'Contract Law',
  'Employment Law',
  'Labor Law',
  'Intellectual Property',
  'Securities Law',
  'Mergers & Acquisitions',
  'Commercial Litigation',
  
  // Real Estate & Property
  'Real Estate Law',
  'Property Law',
  'Landlord-Tenant',
  'Construction Law',
  'Zoning Law',
  
  // Estate & Elder Law
  'Estate Planning',
  'Wills & Trusts',
  'Probate',
  'Elder Law',
  'Guardianship',
  
  // Immigration & Civil Rights
  'Immigration Law',
  'Civil Rights',
  'Constitutional Law',
  'Discrimination',
  
  // Financial & Bankruptcy
  'Bankruptcy',
  'Debt Collection',
  'Consumer Protection',
  'Tax Law',
  'Social Security Disability',
  
  // Litigation & Appeals
  'Civil Litigation',
  'Appeals',
  'Class Action',
  'Mass Torts',
  
  // Specialized Areas
  'Environmental Law',
  'Healthcare Law',
  'Insurance Law',
  'Maritime Law',
  'Aviation Law',
  'Entertainment Law',
  'Sports Law',
  'Education Law',
  'Government Law',
  'Military Law'
]);

// Enhanced normalization map for mapping variations to standard terms
export const enhancedNormalizationMap = new Map([
  // Personal Injury variations
  ['personal injury', 'Personal Injury'],
  ['auto accident', 'Car Accidents'],
  ['car accident', 'Car Accidents'],
  ['motor vehicle accident', 'Car Accidents'],
  ['automobile accident', 'Car Accidents'],
  ['motorcycle accident', 'Motorcycle Accidents'],
  ['truck accident', 'Truck Accidents'],
  ['slip and fall', 'Slip and Fall'],
  ['medical malpractice', 'Medical Malpractice'],
  ['workers comp', 'Workers Compensation'],
  ['workers compensation', 'Workers Compensation'],
  ['wrongful death', 'Wrongful Death'],
  ['product liability', 'Product Liability'],
  ['premises liability', 'Premises Liability'],
  
  // Criminal Defense variations
  ['criminal defense', 'Criminal Defense'],
  ['criminal law', 'Criminal Defense'],
  ['dui', 'DUI/DWI'],
  ['dwi', 'DUI/DWI'],
  ['drunk driving', 'DUI/DWI'],
  ['drug crimes', 'Drug Crimes'],
  ['drug offense', 'Drug Crimes'],
  ['white collar', 'White Collar Crime'],
  ['violent crime', 'Violent Crimes'],
  ['traffic violation', 'Traffic Violations'],
  ['juvenile', 'Juvenile Defense'],
  ['domestic violence', 'Domestic Violence'],
  
  // Family Law variations
  ['family law', 'Family Law'],
  ['divorce', 'Divorce'],
  ['child custody', 'Child Custody'],
  ['child support', 'Child Support'],
  ['alimony', 'Alimony'],
  ['spousal support', 'Alimony'],
  ['adoption', 'Adoption'],
  ['prenup', 'Prenuptial Agreements'],
  ['prenuptial', 'Prenuptial Agreements'],
  
  // Business Law variations
  ['business law', 'Business Law'],
  ['corporate law', 'Corporate Law'],
  ['contract law', 'Contract Law'],
  ['employment law', 'Employment Law'],
  ['labor law', 'Labor Law'],
  ['intellectual property', 'Intellectual Property'],
  ['ip law', 'Intellectual Property'],
  ['securities', 'Securities Law'],
  ['m&a', 'Mergers & Acquisitions'],
  ['mergers and acquisitions', 'Mergers & Acquisitions'],
  
  // Real Estate variations
  ['real estate', 'Real Estate Law'],
  ['property law', 'Property Law'],
  ['landlord tenant', 'Landlord-Tenant'],
  ['construction', 'Construction Law'],
  ['zoning', 'Zoning Law'],
  
  // Estate Planning variations
  ['estate planning', 'Estate Planning'],
  ['wills', 'Wills & Trusts'],
  ['trusts', 'Wills & Trusts'],
  ['probate', 'Probate'],
  ['elder law', 'Elder Law'],
  ['guardianship', 'Guardianship'],
  
  // Immigration variations
  ['immigration', 'Immigration Law'],
  ['civil rights', 'Civil Rights'],
  ['constitutional', 'Constitutional Law'],
  ['discrimination', 'Discrimination'],
  
  // Financial variations
  ['bankruptcy', 'Bankruptcy'],
  ['debt collection', 'Debt Collection'],
  ['consumer protection', 'Consumer Protection'],
  ['tax law', 'Tax Law'],
  ['social security', 'Social Security Disability'],
  ['disability', 'Social Security Disability'],
  
  // Litigation variations
  ['litigation', 'Civil Litigation'],
  ['appeals', 'Appeals'],
  ['class action', 'Class Action'],
  ['mass tort', 'Mass Torts'],
  
  // Specialized variations
  ['environmental', 'Environmental Law'],
  ['healthcare', 'Healthcare Law'],
  ['insurance', 'Insurance Law'],
  ['maritime', 'Maritime Law'],
  ['aviation', 'Aviation Law'],
  ['entertainment', 'Entertainment Law'],
  ['sports', 'Sports Law'],
  ['education', 'Education Law'],
  ['government', 'Government Law'],
  ['military', 'Military Law']
]);

// Enhanced legal keywords for better detection
export const enhancedLegalKeywords = new Set([
  // Core legal terms
  'law', 'legal', 'attorney', 'lawyer', 'counsel', 'advocate',
  'litigation', 'court', 'trial', 'defense', 'plaintiff', 'defendant',
  'contract', 'agreement', 'statute', 'regulation', 'compliance',
  'liability', 'damages', 'settlement', 'judgment', 'verdict',
  
  // Practice area specific keywords
  'injury', 'accident', 'malpractice', 'negligence', 'wrongful',
  'criminal', 'felony', 'misdemeanor', 'charges', 'prosecution',
  'family', 'divorce', 'custody', 'support', 'adoption',
  'business', 'corporate', 'employment', 'intellectual', 'property',
  'estate', 'will', 'trust', 'probate', 'guardianship',
  'immigration', 'visa', 'citizenship', 'deportation',
  'bankruptcy', 'debt', 'creditor', 'foreclosure',
  'real estate', 'landlord', 'tenant', 'zoning', 'construction',
  'insurance', 'claim', 'coverage', 'policy',
  'workers', 'compensation', 'disability', 'benefits'
]);

// Export legacy constants for backward compatibility
export const validPracticeAreas = standardPracticeAreas;
export const normalizationMap = enhancedNormalizationMap;
export const legalKeywords = enhancedLegalKeywords;
