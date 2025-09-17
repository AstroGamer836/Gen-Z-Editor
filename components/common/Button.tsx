import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => {
  return (
    <button
      className={`
        flex items-center justify-center gap-2 px-6 py-3
        font-semibold text-white rounded-lg shadow-md
        bg-indigo-600 hover:bg-indigo-500
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500
        transition-all duration-200 ease-in-out
        disabled:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-70
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
