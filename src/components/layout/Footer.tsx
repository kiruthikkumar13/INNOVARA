import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { APP_CONFIG } from '../../services/config';

export function Footer() {
  return (
    <footer className="bg-[#0B1F33] text-white border-t border-[#102A43]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <Link to="/" aria-label="INNOVARA Home">
              <BrandMark inverted />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {APP_CONFIG.fullName}. {APP_CONFIG.tagline}
            </p>
            <p className="text-xs text-white/60 leading-relaxed max-w-sm">
              {APP_CONFIG.platformLabel}. Built as a modular foundation prepared for
              secure AI and cloud integration.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/explore" className="hover:text-white transition-colors">Explore Innovations</Link></li>
              <li><Link to="/ai-lab" className="hover:text-white transition-colors">AI Innovation Lab</Link></li>
              <li><Link to="/student-hub" className="hover:text-white transition-colors">Student Hub</Link></li>
              <li><Link to="/opportunities" className="hover:text-white transition-colors">Opportunities</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Ecosystem</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/collaboration" className="hover:text-white transition-colors">Collaboration</Link></li>
              <li><Link to="/trust-safety" className="hover:text-white transition-colors">Trust & Safety</Link></li>
              <li><Link to="/idea-protection" className="hover:text-white transition-colors">Idea Protection</Link></li>
              <li><Link to="/transparency" className="hover:text-white transition-colors">Transparency</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Access</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/login" className="hover:text-white transition-colors">Login / Demo Accounts</Link></li>
              <li><Link to="/get-started" className="hover:text-white transition-colors">Onboarding & Roles</Link></li>
            </ul>
            <p className="pt-2 text-xs text-white/55 leading-relaxed">
              Demonstration environment: listed projects, opportunities, and accounts represent
              sample data for foundation preview.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55">
          <p>© {new Date().getFullYear()} INNOVARA — Inclusive Innovation & Opportunity Network.</p>
          <p>Fair opportunity · Attributable authorship · Transparent governance</p>
        </div>
      </div>
    </footer>
  );
}
