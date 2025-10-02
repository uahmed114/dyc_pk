-- Update the lawyers_practice_areas table to use name_label instead of rowid
ALTER TABLE public.lawyers_practice_areas 
DROP COLUMN lawyer_rowid,
ADD COLUMN lawyer_name_label TEXT NOT NULL DEFAULT '';

-- Update the index
DROP INDEX idx_lawyers_practice_areas_lawyer_rowid;
CREATE INDEX idx_lawyers_practice_areas_lawyer_name_label ON public.lawyers_practice_areas(lawyer_name_label);