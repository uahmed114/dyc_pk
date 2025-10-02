import React from 'react';
import { useTranslation } from 'react-i18next';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const current = i18n.language.startsWith('ur') ? 'ur' : 'en';

  const onChange = (value: string) => {
    i18n.changeLanguage(value);
  };

  return (
    <div className="w-[120px]">
      <Select value={current} onValueChange={onChange}>
        <SelectTrigger aria-label="Language">
          <SelectValue placeholder="Language" />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="en">English</SelectItem>
          <SelectItem value="ur">اردو</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSwitcher;
