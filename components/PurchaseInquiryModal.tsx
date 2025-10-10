import React, { useState, useEffect } from 'react';
import { type MarketListing } from '../types';
import { TagIcon, PaperAirplaneIcon, CheckCircleIcon } from './Icon';
import { Label } from './ui/Label';
import { Input } from './ui/Input';
import { useAppContext } from '../context/AppContext';

interface PurchaseInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: MarketListing | null;
}

const PurchaseInquiryModal: React.FC<PurchaseInquiryModalProps> = ({ isOpen, onClose, vehicle }) => {
  const { addConversation } = useAppContext();
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (isOpen && vehicle) {
      setOfferPrice(vehicle.price.toString());
      setIsSent(false);
      setIsSending(false);
    }
  }, [isOpen, vehicle]);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };

  const handleSendInquiry = () => {
    if (!vehicle) return;
    setIsSending(true);
    
    const now = new Date().toISOString();
    const messageText = `Sehr geehrte/r Verkäufer/in, ich bin an Ihrem ${vehicle.title} interessiert und möchte Ihnen ein Angebot von CHF ${Number(offerPrice).toLocaleString('de-CH')} unterbreiten.`;
    
    addConversation({
        vehicleId: vehicle.id,
        vehicleTitle: vehicle.title,
        vehicleImageUrl: vehicle.imageUrl,
        contactName: `${vehicle.platform} Verkäufer`,
        type: 'offer',
        lastMessageTimestamp: now,
        isRead: true,
        messages: [{
            conversationId: '', // will be set in context
            id: '', // will be set in context
            sender: 'user',
            text: messageText,
            timestamp: now,
        }],
    });
    
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setIsSent(true);
    }, 1000);
  };

  if (!isOpen || !vehicle) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-card rounded-2xl shadow-2xl w-full max-w-md ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-text-primary">Kaufanfrage senden</h2>
          <p className="text-sm text-text-secondary">{vehicle.title}</p>
        </div>

        <div className="p-6">
          {isSent ? (
            <div className="text-center">
              <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-text-primary">Anfrage erfolgreich gesendet!</h3>
              <p className="text-text-secondary mt-2">Ihre Anfrage für <span className="font-bold">CHF {Number(offerPrice).toLocaleString('de-CH')}</span> wurde gesendet und ist nun in Ihrem Postausgang sichtbar.</p>
              <button
                onClick={handleClose}
                className="mt-6 w-full px-6 py-2.5 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors"
              >
                Schliessen
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label>Listenpreis</Label>
                <div className="flex items-center gap-2 p-3 bg-secondary rounded-md">
                  <TagIcon className="w-5 h-5 text-text-secondary" />
                  <span className="text-lg font-bold text-text-primary">CHF {vehicle.price.toLocaleString('de-CH')}</span>
                </div>
              </div>
              <div>
                <Label htmlFor="offerPrice">Ihr Angebot (CHF)</Label>
                <Input
                  id="offerPrice"
                  type="number"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full p-3 bg-white text-lg font-bold"
                  placeholder="Ihr Preisangebot"
                />
              </div>
            </div>
          )}
        </div>

        {!isSent && (
          <div className="p-4 bg-secondary/50 border-t flex justify-end space-x-3">
            <button onClick={handleClose} className="px-6 py-2 rounded-lg bg-gray-200 text-text-secondary font-semibold hover:bg-gray-300 transition-colors">Abbrechen</button>
            <button
              onClick={handleSendInquiry}
              disabled={isSending || !offerPrice}
              className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 min-w-[140px]"
            >
              {isSending ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span>Sende...</span>
                </>
              ) : (
                <>
                  <PaperAirplaneIcon className="w-5 h-5" />
                  <span>Anfrage senden</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PurchaseInquiryModal;