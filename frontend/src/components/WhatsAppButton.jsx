import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { SITE } from '../data/site';

export default function WhatsAppButton() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;

  const text = encodeURIComponent(`Hello ${SITE.name}, I would like a quote for a project.`);
  return (
    <a
      href={`https://wa.me/${SITE.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-charcoal shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
