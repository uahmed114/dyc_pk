
export function extractGender(text: string): string | null {
  if (!text) return null;
  
  const malePronouns = /\b(he|him|his)\b/gi;
  const femalePronouns = /\b(she|her|hers)\b/gi;
  
  const maleCount = (text.match(malePronouns) || []).length;
  const femaleCount = (text.match(femalePronouns) || []).length;
  
  if (maleCount > femaleCount && maleCount > 0) return 'Male';
  if (femaleCount > maleCount && femaleCount > 0) return 'Female';
  
  return null;
}

export function extractYearsExperience(html: string): number | null {
  const cleanText = html.replace(/<[^>]+>/g, ' ');
  const patterns = [
    /(\d+)\s*years?\s+of\s+experience/i,
    /(\d+)\s*years?\s+practicing/i,
    /practicing\s+(?:law\s+)?(?:for\s+)?(\d+)\s*years?/i
  ];

  for (const pattern of patterns) {
    const match = cleanText.match(pattern);
    if (match && match[1]) {
      const years = parseInt(match[1]);
      if (years > 0 && years < 60) return years;
    }
  }

  return null;
}

export function calculateConfidence(data: any): number {
  let confidence = 0.3;
  
  if (data.practiceAreas && data.practiceAreas.length > 0) confidence += 0.2;
  if (data.bioText && data.bioText.length > 100) confidence += 0.2;
  if (data.education && data.education.length > 0) confidence += 0.1;
  if (data.workHistory && data.workHistory.length > 0) confidence += 0.1;
  if (data.awards && data.awards.length > 0) confidence += 0.1;
  
  return Math.min(confidence, 1.0);
}
