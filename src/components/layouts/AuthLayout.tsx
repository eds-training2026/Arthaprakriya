import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col justify-center items-center p-4 sm:p-8">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col gap-2 border-b border-[#E5E7EB] pb-6">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-black hover:text-[#DC2626] transition-colors w-fit"
          >
            Arthaprakriya
          </Link>
          <p className="text-sm text-[#4B5563]">
            Access your academic portal and learning dashboard
          </p>
        </div>

        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
