import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserLayout: React.FC = () => {
  const { session, role, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">EduNexus</span>
              <span className="block text-[11px] text-emerald-400 font-medium">Global Academy & Portal</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-emerald-400 transition-colors">Home</Link>
            <Link to="/colleges" className="hover:text-emerald-400 transition-colors">Colleges</Link>
            <Link to="/courses" className="hover:text-emerald-400 transition-colors">Courses</Link>
            <Link to="/about" className="hover:text-emerald-400 transition-colors">About Us</Link>
            <Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-3">
                {role === 'admin' ? (
                  <Link 
                    to="/admin" 
                    className="px-3.5 py-2 text-xs font-semibold bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl flex items-center gap-1.5 hover:bg-emerald-600/30 transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  <Link 
                    to="/dashboard" 
                    className="px-3.5 py-2 text-xs font-semibold bg-slate-800 text-white rounded-xl flex items-center gap-1.5 hover:bg-slate-700 transition-colors border border-slate-700"
                  >
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Dashboard</span>
                  </Link>
                )}
                <button 
                  onClick={handleSignOut}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors rounded-xl hover:bg-slate-800"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors">
                  Log in
                </Link>
                <Link to="/signup" className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-lg shadow-emerald-600/20 transition-all">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-white text-base">EduNexus</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering students worldwide with top-tier education, elite institutions, and advanced professional courses.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/colleges" className="hover:text-emerald-400">Featured Colleges</Link></li>
              <li><Link to="/courses" className="hover:text-emerald-400">Popular Courses</Link></li>
              <li><Link to="/about" className="hover:text-emerald-400">Our Mission</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Support</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/contact" className="hover:text-emerald-400">Contact Us</Link></li>
              <li><Link to="/login" className="hover:text-emerald-400">Student Portal</Link></li>
              <li><Link to="/signup" className="hover:text-emerald-400">Create Account</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Stay Updated</h4>
            <p className="text-xs text-slate-400 mb-3">Subscribe for scholarship news and academic updates.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email" className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 flex-1" />
              <button className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold">Join</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-8 mt-8 border-t border-slate-800/60 text-center text-xs text-slate-500">
          © 2026 EduNexus Academy. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
