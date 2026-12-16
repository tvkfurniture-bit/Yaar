import React from 'react';
import { MapPin, ShieldCheck, Sparkles } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#E2DED4] bg-[#F0EDE5] pt-12 pb-24 md:pb-12 text-[#242521]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#38765A] text-white flex items-center justify-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-tight leading-none">
                  HIREME
                </p>
                <p className="text-xs font-medium text-[#5A5C56] mt-0.5">
                  Your Time. Your Skills. Your Earning Opportunities.
                </p>
              </div>
            </div>
            <p className="text-sm text-[#5A5C56] max-w-md leading-relaxed">
              India&apos;s unified workforce marketplace connecting verified
              students, skilled freelancers, and local specialists with
              households, MSMEs, and enterprise shift teams.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {['Pan-India Remote', 'Kolkata', 'Bengaluru', 'Pune'].map(
                (zone) => (
                  <span
                    key={zone}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E2DED4] px-2.5 py-1 text-xs font-medium text-[#5A5C56]"
                  >
                    <MapPin className="h-3 w-3 text-[#38765A]" />
                    {zone}
                  </span>
                )
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A5C56] mb-3">
              Marketplace Engines
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="text-[#242521] hover:text-[#38765A] font-medium"
                >
                  Explore Service Packages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/tasks')}
                  className="text-[#242521] hover:text-[#38765A] font-medium"
                >
                  Browse Open Tasks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/workers')}
                  className="text-[#242521] hover:text-[#38765A] font-medium"
                >
                  Find Verified Professionals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/business')}
                  className="text-[#242521] hover:text-[#38765A] font-medium"
                >
                  B2B Workforce Solutions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A5C56] mb-3">
              Worker Protection Charter
            </h3>
            <ul className="space-y-2 text-sm text-[#5A5C56]">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>₹0 Worker Application Fee</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>Transparent 10% Platform Fee</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>Milestone Escrow Guarantee</span>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/onboarding/worker')}
                  className="text-[#38765A] font-semibold hover:underline"
                >
                  Become a Verified Worker →
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2DED4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5A5C56]">
          <p>
            © {new Date().getFullYear()} HIREME Marketplace Prototype. Built for
            India&apos;s dual-track digital &amp; physical workforce.
          </p>
          <p className="font-medium">
            Interactive Prototype — Simulated INR Escrow &amp; KYC
          </p>
        </div>
      </div>
    </footer>
  );
};
