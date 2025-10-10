import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from './context/AppContext';
import { type Conversation, type Message } from './types';
import { ChatBubbleLeftRightIcon, PaperAirplaneIcon, SparklesIcon, UserGroupIcon } from './components/Icon';
import { cn } from './lib/utils';
import { Button } from './components/ui/Button';

const Inbox: React.FC = () => {
    const { conversations, addMessageToConversation, markConversationAsRead } = useAppContext();
    const [activeTab, setActiveTab] = useState<'inbox' | 'outbox'>('inbox');
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const sortedConversations = useMemo(() => {
        return [...conversations].sort((a, b) => new Date(b.lastMessageTimestamp).getTime() - new Date(a.lastMessageTimestamp).getTime());
    }, [conversations]);

    const filteredConversations = useMemo(() => {
        const typeFilter = activeTab === 'inbox' ? 'inquiry' : 'offer';
        return sortedConversations.filter(c => c.type === typeFilter);
    }, [sortedConversations, activeTab]);
    
    const selectedConversation = useMemo(() => {
        return conversations.find(c => c.id === selectedConversationId) || null;
    }, [conversations, selectedConversationId]);

    useEffect(() => {
        // Auto-select the first conversation in the list if none is selected
        if (!selectedConversationId && filteredConversations.length > 0) {
            handleConversationSelect(filteredConversations[0]);
        }
        if (selectedConversationId && !filteredConversations.some(c => c.id === selectedConversationId)) {
            setSelectedConversationId(filteredConversations.length > 0 ? filteredConversations[0].id : null);
        }
    }, [filteredConversations, selectedConversationId]);
    
     useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedConversation?.messages, isReplying]);
    
    const handleConversationSelect = (conversation: Conversation) => {
        setSelectedConversationId(conversation.id);
        if (!conversation.isRead) {
            markConversationAsRead(conversation.id);
        }
    };
    
    const handleReply = () => {
        if (!replyText.trim() || !selectedConversationId) return;

        const userMessage: Omit<Message, 'id'|'conversationId'> = {
            sender: 'user',
            text: replyText,
            timestamp: new Date().toISOString(),
        };
        addMessageToConversation(selectedConversationId, userMessage);
        setReplyText('');
        setIsReplying(true);

        // Simulate AI/customer reply
        setTimeout(() => {
            const aiReply: Omit<Message, 'id'|'conversationId'> = {
                sender: 'customer',
                text: "Vielen Dank für Ihre schnelle Antwort. Ich werde mich bald wieder bei Ihnen melden.",
                timestamp: new Date().toISOString(),
            };
            addMessageToConversation(selectedConversationId, aiReply);
            setIsReplying(false);
        }, 1500);
    };

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-extrabold text-text-primary mb-6 flex items-center gap-3">
                <ChatBubbleLeftRightIcon className="w-8 h-8 text-primary"/>
                Posteingang
            </h1>
            <div className="bg-card border rounded-xl shadow-lg h-[calc(100vh-200px)] flex">
                {/* Left Column: Conversation List */}
                <div className="w-1/3 border-r flex flex-col">
                    <div className="p-2 border-b">
                        <div className="flex bg-secondary p-1 rounded-md">
                            <TabButton isActive={activeTab === 'inbox'} onClick={() => setActiveTab('inbox')}>Eingang</TabButton>
                            <TabButton isActive={activeTab === 'outbox'} onClick={() => setActiveTab('outbox')}>Gesendet</TabButton>
                        </div>
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {filteredConversations.length > 0 ? (
                            filteredConversations.map(conv => (
                                <ConversationListItem
                                    key={conv.id}
                                    conversation={conv}
                                    isSelected={selectedConversationId === conv.id}
                                    onClick={() => handleConversationSelect(conv)}
                                />
                            ))
                        ) : (
                            <p className="text-sm text-text-secondary text-center p-8">Keine Nachrichten in dieser Ansicht.</p>
                        )}
                    </div>
                </div>

                {/* Right Column: Chat Detail */}
                <div className="w-2/3 flex flex-col">
                    {selectedConversation ? (
                         <>
                            <div className="p-4 border-b flex items-center gap-4">
                                <img src={selectedConversation.vehicleImageUrl} alt={selectedConversation.vehicleTitle} className="w-16 h-12 object-cover rounded-md"/>
                                <div>
                                    <h2 className="font-bold text-text-primary">{selectedConversation.contactName}</h2>
                                    <p className="text-sm text-text-secondary">{selectedConversation.vehicleTitle}</p>
                                </div>
                            </div>
                            <div className="flex-grow p-4 space-y-4 overflow-y-auto bg-secondary/30">
                                {selectedConversation.messages.map(msg => (
                                    <ChatMessage key={msg.id} message={msg} />
                                ))}
                                {isReplying && <ChatMessageSkeleton />}
                                <div ref={messagesEndRef} />
                            </div>
                            <div className="p-4 border-t">
                                 <div className="relative">
                                    <input
                                        type="text"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleReply()}
                                        placeholder="Ihre Antwort..."
                                        className="w-full p-3 pr-12 border rounded-lg bg-secondary focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
                                    />
                                    <button onClick={handleReply} disabled={!replyText.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary text-white disabled:bg-gray-300 transition-colors">
                                        <PaperAirplaneIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-text-secondary">Wählen Sie eine Konversation aus.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const TabButton: React.FC<{ isActive: boolean, onClick: () => void, children: React.ReactNode }> = ({ isActive, onClick, children }) => (
    <button
        onClick={onClick}
        className={cn(
            'w-1/2 text-center py-1.5 text-sm font-semibold rounded-md transition-colors',
            isActive ? 'bg-card shadow-sm text-primary' : 'text-text-secondary hover:bg-card/50'
        )}
    >
        {children}
    </button>
);

const ConversationListItem: React.FC<{ conversation: Conversation, isSelected: boolean, onClick: () => void }> = ({ conversation, isSelected, onClick }) => {
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    return (
        <div
            onClick={onClick}
            className={cn(
                'p-4 border-b cursor-pointer transition-colors',
                isSelected ? 'bg-primary/10' : 'hover:bg-secondary'
            )}
        >
            <div className="flex justify-between items-start">
                 <h3 className="font-bold text-sm text-text-primary">{conversation.contactName}</h3>
                 {!conversation.isRead && <div className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0 mt-1.5"></div>}
            </div>
            <p className="text-xs text-text-secondary font-medium">{conversation.vehicleTitle}</p>
            <p className="text-sm text-text-secondary truncate mt-1">{lastMessage.text}</p>
        </div>
    );
};

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
    const isUser = message.sender === 'user';
    return (
        <div className={cn('flex items-start gap-3', isUser && 'justify-end')}>
            {!isUser && <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0"><UserGroupIcon className="w-5 h-5 text-text-secondary" /></div>}
            <div className={cn('max-w-md p-3 rounded-xl whitespace-pre-wrap', isUser ? 'bg-primary text-white' : 'bg-card')}>
                <p className="text-sm">{message.text}</p>
            </div>
            {isUser && <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary" /></div>}
        </div>
    );
};

const ChatMessageSkeleton: React.FC = () => (
     <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
            <UserGroupIcon className="w-5 h-5 text-text-secondary" />
        </div>
        <div className="p-3 rounded-xl bg-card">
            <div className="flex space-x-1">
                <div className="w-2 h-2 rounded-full bg-gray-300 animate-pulse"></div>
                <div className="w-2 h-2 rounded-full bg-gray-300 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 rounded-full bg-gray-300 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
        </div>
    </div>
);


export default Inbox;