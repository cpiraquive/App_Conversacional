import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  error: string;
  pdfUrl: string;
}

const SparkleIcon: React.FC = () => (
    <>
    <style>{`
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    .shimmer-effect {
      animation: shimmer 3s infinite linear;
      background: linear-gradient(90deg, #4285F4 25%, #9b72cb 50%, #d96570 75%);
      background-size: 200% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    `}</style>
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shimmer-effect flex-shrink-0">
        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="url(#sparkle-gradient)" />
        <path d="M12.5 7.5L13.29 9.71L15.5 10.5L13.29 11.29L12.5 13.5L11.71 11.29L9.5 10.5L11.71 9.71L12.5 7.5Z" fill="url(#sparkle-gradient)" />
        <path d="M7.5 12.5L8.29 14.71L10.5 15.5L8.29 16.29L7.5 18.5L6.71 16.29L4.5 15.5L6.71 14.71L7.5 12.5Z" fill="url(#sparkle-gradient)" />
        <defs>
            <linearGradient id="sparkle-gradient" gradientTransform="rotate(45)">
                <stop offset="0%" stopColor="#4285F4" />
                <stop offset="50%" stopColor="#9b72cb" />
                <stop offset="100%" stopColor="#d96570" />
            </linearGradient>
        </defs>
    </svg>
    </>
);

const ChatMessage: React.FC<{ message: Message, pdfUrl: string }> = ({ message, pdfUrl }) => {
  const isModel = message.role === 'model';

  const sourceRegex = /\(Fuente: Página (\d+)\)$/;
  const match = message.text.match(sourceRegex);

  const mainText = match ? message.text.replace(sourceRegex, '').trim() : message.text;
  const pageNumber = match ? match[1] : null;

  return (
    <div className={`flex w-full ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div className="flex flex-col">
        <div
          className={`max-w-md md:max-w-lg lg:max-w-xl p-4 rounded-2xl shadow-md ${
            isModel ? 'bg-slate-700 text-white rounded-bl-none' : 'bg-indigo-600 text-white rounded-br-none'
          }`}
        >
          <p className="whitespace-pre-wrap">{mainText}</p>
        </div>
        {pageNumber && isModel && (
           <p className="mt-1.5 px-2 text-xs text-gray-400 text-left">
             <a 
               href={`${pdfUrl}#page=${pageNumber}`}
               target="_blank"
               rel="noopener noreferrer"
               className="hover:underline text-blue-400 flex items-center gap-1"
             >
              <span>Fuente: Página {pageNumber}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
             </a>
           </p>
        )}
      </div>
    </div>
  );
};

const TypingIndicator: React.FC = () => (
    <div className="flex justify-start">
        <div className="max-w-md p-4 rounded-2xl bg-slate-700 text-white rounded-bl-none flex items-center space-x-2">
            <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
        </div>
    </div>
);


const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isLoading, error, pdfUrl }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto">
      <main className="flex-1 overflow-y-auto p-6 flex flex-col justify-end">
        {messages.length === 0 && !isLoading && (
            <div className="text-center mb-auto pt-20">
                 <h1 className="text-5xl font-medium" style={{color: '#c4d7ff'}}>
                    <span className="bg-gradient-to-r from-[#8ab4f8] to-[#c4d7ff] bg-clip-text text-transparent">
                        Hola.
                    </span>
                </h1>
                <p className="text-5xl font-medium text-gray-500 mt-2">¿En qué puedo ayudarte hoy?</p>
            </div>
        )}
        <div className="space-y-6">
            {messages.map((msg, index) => (
              <ChatMessage key={index} message={msg} pdfUrl={pdfUrl} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
        </div>
      </main>
      
      <footer className="p-4 w-full flex-shrink-0">
        {error && <p className="pb-2 text-red-400 text-sm text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="flex items-center space-x-3 bg-[#333539] rounded-full p-3 shadow-lg">
          <SparkleIcon />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pregúntale a B-Secure..."
            className="flex-1 w-full bg-transparent text-white placeholder-gray-400 focus:outline-none text-lg"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="flex-shrink-0 bg-gray-600 text-white rounded-full p-2 hover:bg-gray-500 disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </form>
         <p className="text-center text-gray-500 text-xs mt-3">
            B-Secure FAQ Chatbot | Powered by <span className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Gemini</span>
        </p>
      </footer>
    </div>
  );
};

export default ChatWindow;