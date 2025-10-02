
export type UserType = 'client' | 'lawyer';

export interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  created_at: string | null;
  updated_at: string | null;
  user_type: UserType;
}
