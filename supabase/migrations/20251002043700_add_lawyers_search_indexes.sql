-- Add critical performance indexes for lawyer search functionality
-- These indexes dramatically improve search performance on city, state, and practice areas

-- Index for city-based searches (used in location filtering)
CREATE INDEX IF NOT EXISTS idx_lawyers_city ON public.lawyers(city);

-- Index for state-based searches (used in location filtering)  
CREATE INDEX IF NOT EXISTS idx_lawyers_state ON public.lawyers(state);

-- Composite index for city + state searches (most common search pattern)
CREATE INDEX IF NOT EXISTS idx_lawyers_city_state ON public.lawyers(city, state);

-- Indexes for practice area columns (used in practice area filtering)
CREATE INDEX IF NOT EXISTS idx_lawyers_practice_areas_1 ON public.lawyers(practice_areas_1);
CREATE INDEX IF NOT EXISTS idx_lawyers_practice_areas_2 ON public.lawyers(practice_areas_2);
CREATE INDEX IF NOT EXISTS idx_lawyers_practice_areas_3 ON public.lawyers(practice_areas_3);

-- Index for name-based searches (used in text search)
CREATE INDEX IF NOT EXISTS idx_lawyers_name ON public.lawyers(name);

-- Index for firm name searches
CREATE INDEX IF NOT EXISTS idx_lawyers_firm ON public.lawyers(firm);

-- GIN index for efficient full-text search on name, firm, and snippet
-- This enables fast ILIKE searches across multiple text columns
CREATE INDEX IF NOT EXISTS idx_lawyers_fulltext_search ON public.lawyers 
USING GIN (to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(firm, '') || ' ' || COALESCE(snippet, '')));

-- Composite index for the most common search pattern: city + practice area
CREATE INDEX IF NOT EXISTS idx_lawyers_city_practice_areas_1 ON public.lawyers(city, practice_areas_1);

-- Comments for documentation
COMMENT ON INDEX idx_lawyers_city IS 'Improves performance of city-based lawyer searches';
COMMENT ON INDEX idx_lawyers_state IS 'Improves performance of state-based lawyer searches';
COMMENT ON INDEX idx_lawyers_city_state IS 'Optimizes combined city and state filtering';
COMMENT ON INDEX idx_lawyers_practice_areas_1 IS 'Speeds up practice area filtering';
COMMENT ON INDEX idx_lawyers_fulltext_search IS 'Enables efficient full-text search across lawyer profiles';
