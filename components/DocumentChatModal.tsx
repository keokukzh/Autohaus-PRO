import React, { useState, useEffect, useRef } from 'react';
import { type Vehicle, type VehicleDocument } from '../types';
import { chatWithVehicleDocuments } from '../services/geminiService';
import { PaperAirplaneIcon, SparklesIcon, XMarkIcon, UserGroupIcon } from './Icon';
import { useToast } from './ToastProvider';

interface DocumentChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle;
}

interface ChatMessage {
    sender: 'user' | 'ai';
    text: string;
}

const DocumentChatModal: React.FC<DocumentChatModalProps> = ({ isOpen, onClose, vehicle }) => {
    const [isAnimatingOut, setIsAnimatingOut] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const chatBodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            setMessages([]);
            setInputValue('');
            setIsLoading(false);
        }
    }, [isOpen]);

     useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleClose = () => {
        setIsAnimatingOut(true);
        setTimeout(() => {
            onClose();
            setIsAnimatingOut(false);
        }, 200);
    };

    const handleSend = async () => {
        if (inputValue.trim() === '' || isLoading) return;
        
        const newMessages: ChatMessage[] = [...messages, { sender: 'user', text: inputValue.trim() }];
        setMessages(newMessages);
        setInputValue('');
        setIsLoading(true);

        try {
            const documents = vehicle.documents || [];
            if (documents.length === 0) {
                 setMessages([...newMessages, { sender: 'ai', text: 'Es sind keine Dokumente für dieses Fahrzeug hochgeladen, mit denen ich chatten kann.' }]);
                 return;
            }
            const aiResponse = await chatWithVehicleDocuments(inputValue.trim(), documents);
            setMessages([...newMessages, { sender: 'ai', text: aiResponse }]);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Ein Fehler ist aufgetreten.";
            addToast(`Fehler bei der KI-Anfrage: ${errorMessage}`, 'error');
            setMessages([...newMessages, { sender: 'ai', text: `Entschuldigung, es gab einen Fehler: ${errorMessage}` }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`} onClick={handleClose}>
            <div className={`bg-card rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`} onClick={(e) => e.stopPropagation()}>
                <div className="p-4 border-b flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-text-primary">Chat mit Fahrzeugdokumenten</h2>
                        <p className="text-sm text-text-secondary">{vehicle.title}</p>
                    </div>
                    <button onClick={handleClose} className="p-2 rounded-lg text-text-secondary hover:bg-secondary"><XMarkIcon className="w-6 h-6" /></button>
                </div>

                <div ref={chatBodyRef} className="flex-grow p-4 space-y-4 overflow-y-auto">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary" /></div>}
                            <div className={`max-w-md p-3 rounded-xl whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-secondary'}`}>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                             {msg.sender === 'user' && <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0"><UserGroupIcon className="w-5 h-5 text-text-secondary" /></div>}
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-start gap-3">
                             <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary animate-spin" /></div>
                             <div className="max-w-md p-3 rounded-xl bg-secondary">
                                 <p className="text-sm text-text-secondary animate-pulse">Analysiere Dokumente...</p>
                             </div>
                         </div>
                    )}
                </div>

                <div className="p-4 border-t">
                    <div className="relative">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Fragen Sie etwas über die Dokumente..."
                            className="w-full p-3 pr-12 border rounded-lg bg-secondary focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
                            disabled={isLoading}
                        />
                        <button onClick={handleSend} disabled={isLoading || inputValue.trim() === ''} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary text-white disabled:bg-gray-300 transition-colors">
                            <PaperAirplaneIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentChatModal;
