
import React from 'react';

interface OrDividerProps {
  text?: string;
}

const OrDivider = ({ text = "Or continue with" }: OrDividerProps) => {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-gray-300"></div>
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-background px-2 text-muted-foreground">
          {text}
        </span>
      </div>
    </div>
  );
};

export default OrDivider;
