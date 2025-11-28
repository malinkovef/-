import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { AppView, ChatSession, Message, MessageSender, User } from "./types";
import { generateChatResponse, generateGreeting } from "./services/geminiService";

// --- Mock Data ---
const MOCK_USERS: User[] = [
  {
    id: "1",
    name: "Anya",
    age: 24,
    location: "Moscow",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80",
    bio: "Digital artist 🎨. Love cyberpunk aesthetics and coffee.",
    isOnline: true,
  },
  {
    id: "2",
    name: "Liam",
    age: 28,
    location: "Berlin",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
    bio: "Techno producer and hiking enthusiast. Let's get lost.",
    isOnline: false,
  },
  {
    id: "3",
    name: "Yuki",
    age: 22,
    location: "Tokyo",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80",
    bio: "Photography student. I see the world in frames 📸",
    isOnline: true,
  },
  {
    id: "4",
    name: "Elena",
    age: 26,
    location: "St. Petersburg",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80",
    bio: "Literature lover and wine enthusiast. Tell me your favorite book.",
    isOnline: true,
  },
];

// --- Components ---

const BackIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
);

const FlameIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill={active ? "#ef4444" : "none"} stroke={active ? "#ef4444" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
);

const MessageIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill={active ? "#3b82f6" : "none"} stroke={active ? "#3b82f6" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);

// --- Swipe Card Component ---
const SwipeCard = ({ user, onSwipe }: { user: User; onSwipe: (dir: 'left' | 'right') => void }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    startPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    const deltaX = clientX - startPos.current.x;
    const deltaY = clientY - startPos.current.y;
    setOffset({ x: deltaX, y: deltaY });
  };

  const handleEnd = () => {
    setIsDragging(false);
    const threshold = 100;
    if (offset.x > threshold) {
      onSwipe('right');
    } else if (offset.x < -threshold) {
      onSwipe('left');
    } else {
      setOffset({ x: 0, y: 0 });
    }
  };

  // Touch Events
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchEnd = () => handleEnd();

  // Mouse Events
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
  const onMouseUp = () => handleEnd();
  const onMouseLeave = () => { if (isDragging) handleEnd(); };

  const rotation = offset.x * 0.1;
  const opacity = Math.max(0, 1 - Math.abs(offset.x) / 500);

  return (
    <div 
      className="absolute inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 10 }}
    >
      <div
        ref={cardRef}
        className="w-full max-w-sm h-[70vh] bg-gray-800 rounded-3xl overflow-hidden shadow-2xl relative select-none cursor-grab active:cursor-grabbing border border-gray-700"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
      >
        <img 
          src={user.avatar} 
          alt={user.name} 
          className="w-full h-full object-cover pointer-events-none"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-90"></div>

        {/* Text Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white pointer-events-none">
          <h2 className="text-3xl font-bold flex items-end gap-2">
            {user.name}, <span className="text-2xl font-normal text-gray-300">{user.age}</span>
          </h2>
          <p className="text-gray-300 text-sm mb-2 opacity-80">{user.location}</p>
          <p className="text-gray-100 text-base line-clamp-2">{user.bio}</p>
        </div>

        {/* Swipe Indicators */}
        {offset.x > 50 && (
          <div className="absolute top-8 left-8 border-4 border-green-500 rounded-lg px-4 py-2 transform -rotate-12 opacity-80">
            <span className="text-green-500 font-bold text-4xl tracking-widest">LIKE</span>
          </div>
        )}
        {offset.x < -50 && (
          <div className="absolute top-8 right-8 border-4 border-red-500 rounded-lg px-4 py-2 transform rotate-12 opacity-80">
            <span className="text-red-500 font-bold text-4xl tracking-widest">NOPE</span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---

const App = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.Discover);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  
  // Swipe Logic State
  const [cards, setCards] = useState<User[]>(MOCK_USERS);
  
  // Chat State
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  // Messages Input
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, activeChatId]);

  const handleSwipe = async (direction: 'left' | 'right') => {
    const swipedUser = cards[cards.length - 1];
    
    // Remove card visually
    setCards(prev => prev.slice(0, -1));

    if (direction === 'right') {
      // It's a match!
      const existingSession = sessions.find(s => s.userId === swipedUser.id);
      
      if (!existingSession) {
        // Generate greeting
        const greeting = await generateGreeting(swipedUser.name, swipedUser.bio);
        
        const newSession: ChatSession = {
          userId: swipedUser.id,
          user: swipedUser,
          lastMessage: greeting,
          unreadCount: 1,
          messages: [{
            id: Date.now().toString(),
            text: greeting,
            sender: MessageSender.Other,
            timestamp: new Date()
          }],
          updatedAt: new Date()
        };
        setSessions(prev => [newSession, ...prev]);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeChatId) return;

    const currentSession = sessions.find(s => s.userId === activeChatId);
    if (!currentSession) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: MessageSender.Me,
      timestamp: new Date()
    };

    // Update UI immediately with user message
    const updatedSessions = sessions.map(session => {
      if (session.userId === activeChatId) {
        return {
          ...session,
          messages: [...session.messages, newUserMessage],
          lastMessage: inputText,
          updatedAt: new Date()
        };
      }
      return session;
    });

    setSessions(updatedSessions);
    setInputText("");
    setIsTyping(true);

    // Get AI Response
    const history = currentSession.messages.map(m => ({
      role: m.sender === MessageSender.Me ? 'user' : 'model',
      content: m.text
    }));

    const responseText = await generateChatResponse(
      currentSession.user.name,
      currentSession.user.bio,
      history,
      inputText
    );

    setIsTyping(false);

    const newAiMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: responseText,
      sender: MessageSender.Other,
      timestamp: new Date()
    };

    setSessions(prev => prev.map(session => {
      if (session.userId === activeChatId) {
        return {
          ...session,
          messages: [...session.messages, newAiMessage],
          lastMessage: responseText,
          updatedAt: new Date()
        };
      }
      return session;
    }));
  };

  // --- Views ---

  const renderDiscover = () => (
    <div className="h-full w-full relative flex flex-col items-center justify-center bg-gray-900">
      <div className="absolute top-6 w-full text-center z-20">
        <h1 className="text-xl font-bold text-white tracking-wide">Discover</h1>
      </div>
      
      {cards.length > 0 ? (
        <div className="relative w-full h-full">
          {cards.map((user, index) => {
            // Only render the top 2 cards for performance
            if (index < cards.length - 2) return null; 
            return (
              <SwipeCard 
                key={user.id} 
                user={user} 
                onSwipe={handleSwipe} 
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center p-8">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-4xl">🎉</span>
          </div>
          <h2 className="text-xl text-white font-semibold">That's everyone!</h2>
          <p className="text-gray-400 mt-2">Check back later for more profiles.</p>
          <button 
            onClick={() => setCards(MOCK_USERS)}
            className="mt-6 px-6 py-2 bg-blue-600 rounded-full text-white font-medium hover:bg-blue-700 transition"
          >
            Reset Stack
          </button>
        </div>
      )}
    </div>
  );

  const renderChatList = () => (
    <div className="h-full w-full bg-gray-900 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white">Messages</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p>No matches yet.</p>
            <p className="text-sm">Swipe right on profiles to start chatting!</p>
          </div>
        ) : (
          sessions.sort((a,b) => b.updatedAt.getTime() - a.updatedAt.getTime()).map(session => (
            <div 
              key={session.userId}
              onClick={() => {
                setActiveChatId(session.userId);
                setActiveView(AppView.ChatRoom);
              }}
              className="flex items-center gap-4 p-4 hover:bg-gray-800 cursor-pointer transition active:bg-gray-700"
            >
              <div className="relative">
                <img src={session.user.avatar} className="w-14 h-14 rounded-full object-cover bg-gray-700" alt={session.user.name} />
                {session.user.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-gray-900 rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-white font-semibold text-base truncate">{session.user.name}</h3>
                  <span className="text-xs text-gray-500">
                    {session.updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-gray-400 text-sm truncate">{session.lastMessage}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderChatRoom = () => {
    const session = sessions.find(s => s.userId === activeChatId);
    if (!session) return null;

    return (
      <div className="h-full w-full bg-black flex flex-col absolute top-0 left-0 z-50">
        {/* Chat Header */}
        <div className="h-14 px-4 bg-gray-900 flex items-center justify-between border-b border-gray-800">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveView(AppView.ChatList)}
              className="text-gray-300 hover:text-white p-1"
            >
              <BackIcon />
            </button>
            <img src={session.user.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
            <div>
              <h3 className="text-white text-sm font-semibold">{session.user.name}</h3>
              <p className="text-xs text-blue-400">{isTyping ? "typing..." : (session.user.isOnline ? "online" : "offline")}</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-950">
          {session.messages.map(msg => {
            const isMe = msg.sender === MessageSender.Me;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-gray-800 text-gray-100 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          {isTyping && (
             <div className="flex justify-start">
               <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-none flex gap-1">
                 <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></span>
                 <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-gray-900 border-t border-gray-800">
          <div className="flex gap-2 items-center bg-gray-800 rounded-full px-4 py-2">
            <input 
              type="text" 
              className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
              placeholder="Message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputText.trim()}
              className={`${inputText.trim() ? 'text-blue-500' : 'text-gray-600'} transition-colors`}
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col bg-black text-white overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {activeView === AppView.Discover && renderDiscover()}
        {activeView === AppView.ChatList && renderChatList()}
        {activeView === AppView.ChatRoom && renderChatRoom()}
      </div>

      {/* Bottom Navigation */}
      {activeView !== AppView.ChatRoom && (
        <div className="h-16 bg-gray-900 border-t border-gray-800 flex justify-around items-center shrink-0 z-40">
          <button 
            onClick={() => setActiveView(AppView.Discover)}
            className="flex flex-col items-center gap-1 w-full h-full justify-center active:scale-95 transition"
          >
            <FlameIcon active={activeView === AppView.Discover} />
          </button>
          
          <button 
            onClick={() => setActiveView(AppView.ChatList)}
            className="flex flex-col items-center gap-1 w-full h-full justify-center active:scale-95 transition"
          >
            <div className="relative">
              <MessageIcon active={activeView === AppView.ChatList} />
              {sessions.length > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {sessions.length}
                </span>
              )}
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
