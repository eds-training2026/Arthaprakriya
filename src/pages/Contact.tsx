import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-12">
      <div className="flex flex-col gap-6">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Get in Touch</span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">We're Here to Help You Succeed</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Have questions about our partner colleges, professional courses, or admissions? Send us a message and our academic advisors will respond promptly.
        </p>

        <div className="flex flex-col gap-4 pt-4">
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
              <Mail className="w-4 h-4" />
            </div>
            <span>support@edunexus.academy</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-teal-400">
              <Phone className="w-4 h-4" />
            </div>
            <span>+1 (800) 555-EDU-NEXUS</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
              <MapPin className="w-4 h-4" />
            </div>
            <span>100 Innovation Way, Suite 400, San Francisco, CA</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 shadow-xl">
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Message Sent Successfully!</h3>
            <p className="text-xs text-slate-400">Thank you for reaching out. We will get back to you within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h3 className="text-lg font-bold text-white mb-2">Send a Message</h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-mono">Your Name</label>
              <input type="text" required placeholder="John Doe" className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-mono">Email Address</label>
              <input type="email" required placeholder="john@example.com" className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-mono">Message</label>
              <textarea rows={4} required placeholder="How can we assist your educational journey?" className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" />
            </div>
            <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 mt-2">
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
