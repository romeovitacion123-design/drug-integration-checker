
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-blue-700 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white p-2 rounded-lg">
            <i className="fa-solid fa-microscope text-blue-700 text-xl"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">MedCheck AI</h1>
            <p className="text-[10px] uppercase tracking-widest text-blue-200">Interaction Engine</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="text-sm font-medium hover:text-blue-100 hidden sm:block">History</button>
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center border border-blue-400">
            <i className="fa-solid fa-user-doctor text-sm"></i>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
