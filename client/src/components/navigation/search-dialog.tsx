
import React from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CommandDialog, CommandInput } from '@/components/ui/command';

interface SearchDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: (e: React.FormEvent) => void;
}

const SearchDialog = ({
  open,
  setOpen,
  searchQuery,
  setSearchQuery,
  handleSearch
}: SearchDialogProps) => {
  console.log('SearchDialog rendered with searchQuery:', searchQuery);
  
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <form onSubmit={handleSearch}>
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <CommandInput
            placeholder="Search legal topics, practice areas..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 !text-black"
          />
        </div>
        <div className="p-4 text-center">
          <Button type="submit" className="w-full">Search</Button>
        </div>
      </form>
    </CommandDialog>
  );
};

export default SearchDialog;
