
import React from 'react';
import { FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { UserType } from '@/types/profile';

interface AccountTypeSelectorProps {
  value: UserType;
  onChange: (value: UserType) => void;
  className?: string;
}

const AccountTypeSelector = ({ value, onChange, className }: AccountTypeSelectorProps) => {
  return (
    <div className={className}>
      <FormItem className="space-y-3">
        <FormLabel>I am a:</FormLabel>
        <FormControl>
          <RadioGroup
            onValueChange={(val) => onChange(val as UserType)}
            defaultValue={value}
            className="flex flex-col space-y-1"
          >
            <FormItem className="flex items-center space-x-3 space-y-0">
              <FormControl>
                <RadioGroupItem value="client" />
              </FormControl>
              <FormLabel className="font-normal">
                Client (looking for legal help)
              </FormLabel>
            </FormItem>
            <FormItem className="flex items-center space-x-3 space-y-0">
              <FormControl>
                <RadioGroupItem value="lawyer" />
              </FormControl>
              <FormLabel className="font-normal">
                Lawyer (offering legal services)
              </FormLabel>
            </FormItem>
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormItem>
    </div>
  );
};

export default AccountTypeSelector;
