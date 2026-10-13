import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageCircle, Phone, ArrowUp, X, Share2, Calendar, Volume2, VolumeX, Instagram, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { generateGeneralInquiryWhatsAppLink } from '../../utils/whatsapp';
import { SocialIconRenderer } from '../Social/SocialIconRenderer';

interface FloatingActionHubProps {
  onOpenCalendarModal?: () => void;
  onOpenSoundSettings?: () => void;
}

export const FloatingActionHub: React.FC<FloatingActionHubProps> = ({
  onOpenCalendarModal,
  onOpenSoundSettings,
}) => {
  const { storeInfo, customerSoundSettings, socialMediaConfig, recordSocialClick, isAdmin } = useStore();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [expandedSocials, setExpandedSocials] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close quick menu and chat popup when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setQuickMenuOpen(false);
        setExpandedSocials(false);
        setIsChatOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setQuickMenuOpen(false);
        setExpandedSocials(false);
        setIsChatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Extract other active floating platforms except WhatsApp
  const floatingPlatforms = (socialMediaConfig?.platforms || [])
    .filter(p => p.enabled && p.showAsFloating && p.id !== 'whatsapp')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  // Predefined custom WhatsApp details
  const waMessage = socialMediaConfig?.whatsappPredefinedMessage || 'Hi Marudhar Fashion Point, I want to inquire about your shoe collection.';
  const waSupportName = socialMediaConfig?.whatsappSupportName || 'Viju Bhai';
  const waSupportRole = socialMediaConfig?.whatsappSupportRole || 'Showroom Expert';
  const waSupportAvatar = socialMediaConfig?.whatsappSupportAvatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=64&q=80';
  const waUrl = generateGeneralInquiryWhatsAppLink(waMessage);

  return (
    <div 
      ref={menuRef}
      className={`fixed right-4 sm:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none transition-all duration-300 ${
        isAdmin 
          ? 'bottom-[88px] sm:bottom-[96px]' 
          : 'bottom-5 sm:bottom-6'
      }`}
    >
      
      {/* Contact & Quick Actions Expanded Menu Panel */}
      {quickMenuOpen && (
        <div className="pointer-events-auto w-72 sm:w-80 bg-neutral-900/95 backdrop-blur-xl border border-neutral-700/80 rounded-2xl shadow-2xl p-4 text-white space-y-3.5 animate-in slide-in-from-bottom-4 fade-in duration-200 mb-2">
          <div className="flex items-center justify-between pb-2.5 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#0B8F63]/20 flex items-center justify-center text-[#0B8F63]">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-neutral-200">त्वरित सहायता • Quick Actions</h4>
                <p className="text-[10px] text-neutral-400">Marudhar Fashion Point Support</p>
              </div>
            </div>
            <button 
              onClick={() => { setQuickMenuOpen(false); setExpandedSocials(false); }}
              className="w-7 h-7 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 flex items-center justify-center transition-colors"
              title="Close Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {/* 1. Quick Call */}
            <a
              href={`tel:${storeInfo.phone}`}
              className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-800/80 hover:bg-[#0B8F63]/20 hover:border-[#0B8F63]/50 border border-transparent transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="w-4 h-4" />
                </span>
                <div>
                  <span className="font-bold block text-neutral-100">कॉल करें • Call Us</span>
                  <span className="text-[10px] text-neutral-400">{storeInfo.phone}</span>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-400">Dial →</span>
            </a>

            {/* 2. VIP Fitting Booking Calendar */}
            {onOpenCalendarModal && (
              <button
                onClick={() => {
                  setQuickMenuOpen(false);
                  onOpenCalendarModal();
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-neutral-800/80 hover:bg-[#0B8F63]/20 hover:border-[#0B8F63]/50 border border-transparent transition-all group text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-bold block text-neutral-100">फिटिंग बुक करें • VIP Fitting</span>
                    <span className="text-[10px] text-neutral-400">Schedule showroom visit</span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-indigo-400">Book →</span>
              </button>
            )}

            {/* 3. Sound / Voice Settings */}
            {onOpenSoundSettings && (
              <button
                onClick={() => {
                  setQuickMenuOpen(false);
                  onOpenSoundSettings();
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-neutral-800/80 hover:bg-[#0B8F63]/20 hover:border-[#0B8F63]/50 border border-transparent transition-all group text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {customerSoundSettings?.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </span>
                  <div>
                    <span className="font-bold block text-neutral-100">ध्वनि • Sound & Voice</span>
                    <span className="text-[10px] text-neutral-400">{customerSoundSettings?.muted ? 'Muted' : `Volume: ${customerSoundSettings?.volume ?? 80}%`}</span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-amber-400">Configure →</span>
              </button>
            )}

            {/* 4. Social Media Links Toggle */}
            <div className="pt-1 border-t border-neutral-800">
              <button
                onClick={() => setExpandedSocials(!expandedSocials)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-750 border border-transparent transition-all text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    <Share2 className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-bold block text-neutral-100">सोशल मीडिया • Social Profiles</span>
                    <span className="text-[10px] text-neutral-400">{expandedSocials ? 'Hide profiles' : 'View Instagram, Facebook, etc.'}</span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-rose-400">{expandedSocials ? '▲' : '▼'}</span>
              </button>

              {/* Expanded Social List inside Quick Menu */}
              {expandedSocials && (
                <div className="mt-2 space-y-1.5 pl-2 animate-in fade-in duration-200">
                  {floatingPlatforms.length > 0 ? (
                    floatingPlatforms.map((plat) => (
                      <a
                        key={plat.id}
                        href={plat.profileUrl}
                        onClick={() => recordSocialClick(plat.id)}
                        target={plat.openInNewTab ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs transition-colors"
                      >
                        <span style={{ color: plat.iconColor || '#fff' }}>
                          <SocialIconRenderer iconNameOrUrl={plat.customIcon} platformId={plat.id} className="w-4 h-4" />
                        </span>
                        <span className="truncate">{plat.customLabel || `${plat.name} - @${plat.username}`}</span>
                      </a>
                    ))
                  ) : (
                    <a
                      href={storeInfo.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs transition-colors"
                    >
                      <Instagram className="w-4 h-4 text-rose-400" />
                      <span>Instagram @marudharfashionpoint</span>
                    </a>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Main Floating Action Cluster */}
      <div className="flex flex-col items-end gap-3 pointer-events-auto">
        
        {/* Quick Actions & Contact Toggle Button */}
        <div className="group relative flex items-center gap-2">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-neutral-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap backdrop-blur-md">
            {quickMenuOpen ? 'बंद करें • Close Menu' : 'क्विक एक्शन • Quick Actions & Contact'}
          </span>
          <button
            onClick={() => {
              setQuickMenuOpen(!quickMenuOpen);
              setIsChatOpen(false);
            }}
            aria-label="Toggle Quick Actions & Contact Menu"
            className={`w-12 h-12 rounded-full backdrop-blur-md shadow-xl flex items-center justify-center transition-all duration-300 active:scale-95 border ${
              quickMenuOpen 
                ? 'bg-neutral-900 text-white border-neutral-700 rotate-90' 
                : 'bg-white/95 text-[#0B8F63] border-emerald-200 hover:bg-[#0B8F63] hover:text-white hover:border-[#0B8F63]'
            }`}
            title="Quick Actions & Contact"
          >
            {quickMenuOpen ? (
              <X className="w-5 h-5 text-rose-400" />
            ) : (
              <SlidersHorizontal className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Primary WhatsApp Floating Button & Interactive Chat Popup */}
        <div className="relative flex flex-col items-end">
          {/* WhatsApp Chat Popup Panel (Open ONLY when explicitly clicked, closed by default) */}
          {isChatOpen && (
            <div 
              id="whatsapp-chat-popup"
              className="pointer-events-auto absolute bottom-20 right-0 w-72 sm:w-80 bg-neutral-900/95 backdrop-blur-xl border border-neutral-700/80 rounded-2xl shadow-2xl p-4 text-white space-y-3.5 animate-in slide-in-from-bottom-3 fade-in duration-200 z-50 mb-2"
            >
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <img src={waSupportAvatar} alt={waSupportName} className="w-10 h-10 rounded-full border-2 border-emerald-500/50 object-cover" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-neutral-900" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">{waSupportName}</h4>
                    <span className="text-[10px] text-emerald-400 font-extrabold tracking-wide uppercase">{waSupportRole} • Online</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="w-7 h-7 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 flex items-center justify-center transition-colors"
                  aria-label="Close chat popup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Message Bubble */}
              <div className="bg-neutral-800/90 rounded-2xl p-3 space-y-2 border border-neutral-700/50">
                <p className="text-xs text-neutral-200 leading-relaxed">
                  नमस्ते! 🙏 Marudhar Fashion Point में आपका स्वागत है। क्या आप किसी खास जूते या साइज़ की जानकारी चाहते हैं?
                </p>
                <span className="text-[9px] text-neutral-400 block text-right">Just now • Reply instantly</span>
              </div>

              {/* Action Button */}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  recordSocialClick('whatsapp');
                  setIsChatOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B8F63] hover:bg-[#097b54] text-white font-bold text-xs shadow-lg shadow-[#0B8F63]/30 transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#0B8F63]" />
                <span>व्हाट्सऐप पर चैट शुरू करें • Start Chat</span>
              </a>
            </div>
          )}

          {/* WhatsApp Toggle Button */}
          <div className="group relative flex items-center gap-3">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-neutral-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap backdrop-blur-md">
              {isChatOpen ? 'चैट बंद करें • Close Chat' : 'व्हाट्सऐप लाइव चैट • Live Chat'}
            </span>
            <button
              onClick={() => {
                setQuickMenuOpen(false);
                setIsChatOpen(!isChatOpen);
              }}
              aria-label={`Toggle WhatsApp Live Chat with ${waSupportName}`}
              aria-expanded={isChatOpen}
              aria-controls="whatsapp-chat-popup"
              style={{
                width: 'var(--mfp-floating-btn-size, 56px)',
                height: 'var(--mfp-floating-btn-size, 56px)',
              }}
              className="rounded-full bg-[#0B8F63] text-white flex items-center justify-center shadow-2xl shadow-[#0B8F63]/40 hover:scale-110 active:scale-95 transition-all duration-300 relative focus:outline-none focus:ring-2 focus:ring-[#0B8F63] focus:ring-offset-2 pointer-events-auto"
              title={`Toggle WhatsApp Live Chat with ${waSupportName}`}
            >
              <MessageCircle style={{ width: 'var(--mfp-floating-icon-size, 28px)', height: 'var(--mfp-floating-icon-size, 28px)' }} className="fill-white text-[#0B8F63]" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-white animate-ping" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-white" />
            </button>
          </div>
        </div>

        {/* Back To Top Button (Desktop only) */}
        {showScrollTop && (
          <div className="hidden sm:flex group relative items-center gap-2">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-neutral-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap backdrop-blur-md">
              ऊपर जाएं • Back To Top
            </span>
            <button
              onClick={scrollToTop}
              className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md text-neutral-800 border border-neutral-200/80 shadow-lg flex items-center justify-center hover:bg-[#0B8F63] hover:text-white hover:border-[#0B8F63] transition-all duration-300 active:scale-95"
              title="Back to top"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
