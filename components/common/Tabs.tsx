import React from 'react';

interface Tab<T> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps<T> {
  tabs: Tab<T>[];
  activeTab: T;
  onTabClick: (tabId: T) => void;
}

const Tabs = <T extends string | number,>({ tabs, activeTab, onTabClick }: TabsProps<T>) => {
  return (
    <div className="flex border-b border-gray-700">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabClick(tab.id)}
          className={`
            flex items-center gap-2 px-4 py-3 sm:px-6
            text-sm sm:text-base font-medium transition-colors duration-200
            ${
              activeTab === tab.id
                ? 'border-b-2 border-indigo-500 text-white'
                : 'border-b-2 border-transparent text-gray-400 hover:text-white hover:bg-white/5'
            }
          `}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
