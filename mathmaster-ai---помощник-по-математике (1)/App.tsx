
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Message, UserStats, FREE_LIMIT, PREMIUM_PRICE, OWNER_CONTACT } from './types';
import { solveMathProblem } from './services/geminiService';
import { 
  PaperAirplaneIcon, 
  CameraIcon, 
  LockClosedIcon, 
  CheckBadgeIcon,
  InformationCircleIcon,
  TrashIcon,
  AcademicCapIcon,
  XMarkIcon,
  UserCircleIcon,
  CreditCardIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('math_bot_stats');
    if (saved) return JSON.parse(saved);
    
    // Генерируем новый ID при первом входе
    return { 
      userId: Math.floor(100000 + Math.random() * 900000).toString(),
      freeTasksUsed: 0, 
      isPremium: false 
    };
  });
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showCabinet, setShowCabinet] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('math_bot_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !selectedImage) || isLoading) return;

    if (!stats.isPremium && stats.freeTasksUsed >= FREE_LIMIT) {
      setShowPremiumModal(true);
      return;
    }

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      imageUrl: selectedImage || undefined,
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await solveMathProblem(input, newUserMessage.imageUrl);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
      
      if (!stats.isPremium) {
        setStats(prev => ({ ...prev, freeTasksUsed: prev.freeTasksUsed + 1 }));
      }
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: "Произошла ошибка. Пожалуйста, попробуйте еще раз.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePremium = () => {
    setStats(prev => ({ ...prev, isPremium: !prev.isPremium }));
  };

  const clearChat = () => {
    if (window.confirm("Очистить историю чата?")) {
      setMessages([]);
      setShowCabinet(false);
    }
  };

  const progressPercentage = Math.min((stats.freeTasksUsed / FREE_LIMIT) * 100, 100);

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto bg-white shadow-2xl relative overflow-hidden">
      {/* Header */}
      <header className="bg-indigo-600 p-4 text-white flex justify-between items-center shadow-md z-20 shrink-0">
        <div className="flex items-center space-x-2">
          <AcademicCapIcon className="h-7 w-7" />
          <div>
            <h1 className="font-bold text-base md:text-lg leading-tight">MathMaster AI</h1>
            <p className="text-[10px] text-indigo-100 italic">Помощник в учебе</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {stats.isPremium && (
            <div className="hidden sm:flex items-center space-x-1 bg-yellow-400/20 px-2 py-0.5 rounded border border-yellow-400/30">
              <CheckBadgeIcon className="h-4 w-4 text-yellow-400" />
              <span className="text-[10px] font-bold text-yellow-100">PREMIUM</span>
            </div>
          )}
          <button 
            onClick={() => setShowCabinet(true)}
            className="flex items-center space-x-1 p-1.5 hover:bg-indigo-500 rounded-lg transition-colors bg-indigo-700/50"
          >
            <UserCircleIcon className="h-6 w-6" />
            <span className="text-xs font-medium pr-1">Кабинет</span>
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4 bg-gray-50 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="text-center py-10 px-6">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-indigo-600">
              <InformationCircleIcon className="h-10 w-10" />
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">Начнем учиться? 👋</h2>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Пришли мне текст задачи или фото страницы. Я решу её по шагам и объясню логику.
            </p>
          </div>
        )}
        
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} w-full overflow-hidden`}>
            <div className={`max-w-[85%] md:max-w-[80%] rounded-2xl p-3 md:p-4 shadow-sm relative ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
            }`}>
              {m.imageUrl && (
                <div className="mb-3 rounded-lg overflow-hidden border border-black/5 bg-black/5">
                  <img src={m.imageUrl} alt="Задание" className="max-h-64 w-full object-contain" />
                </div>
              )}
              <div className="markdown-content prose prose-sm max-w-none break-words overflow-x-hidden">
                {m.role === 'bot' ? (
                  <ReactMarkdown 
                    remarkPlugins={[remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                  >
                    {m.content}
                  </ReactMarkdown>
                ) : (
                  <div className="whitespace-pre-wrap text-sm md:text-base">{m.content}</div>
                )}
              </div>
              <div className={`text-[9px] mt-1 opacity-50 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 p-3 md:p-4 rounded-2xl shadow-sm">
              <div className="flex space-x-2 items-center">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.4s]"></div>
                </div>
                <span className="text-xs text-gray-400 font-medium">Решаю задачу...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-1 w-full" />
      </div>

      {/* Input Area */}
      <footer className="p-3 md:p-4 bg-white border-t border-gray-100 shrink-0">
        <form onSubmit={handleSendMessage} className="flex items-end space-x-2">
          <div className="flex-1 bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all overflow-hidden">
            {selectedImage && (
              <div className="p-2 border-b border-gray-200 bg-white/80 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="relative h-10 w-10">
                    <img src={selectedImage} className="h-full w-full object-cover rounded border" alt="Preview" />
                  </div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Фото прикреплено</span>
                </div>
                <button type="button" onClick={() => setSelectedImage(null)} className="p-1 text-gray-400 hover:text-red-500">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            )}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Введите условие..."
              className="w-full p-3 bg-transparent border-none focus:ring-0 text-sm md:text-base resize-none min-h-[44px] max-h-32"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
          </div>
          
          <div className="flex space-x-1">
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()} 
              className="p-3 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
            >
              <CameraIcon className="h-6 w-6" />
            </button>
            
            <button 
              type="submit" 
              disabled={(!input.trim() && !selectedImage) || isLoading} 
              className={`p-3 rounded-full transition-all ${
                (!input.trim() && !selectedImage) || isLoading 
                  ? 'bg-gray-100 text-gray-300' 
                  : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 active:scale-95'
              }`}
            >
              <PaperAirplaneIcon className="h-6 w-6" />
            </button>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
        </form>
      </footer>

      {/* User Cabinet Modal */}
      {showCabinet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-200">
            {/* Cabinet Header */}
            <div className="bg-indigo-600 p-6 text-white relative">
              <button 
                onClick={() => setShowCabinet(false)}
                className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
              <div className="flex flex-col items-center">
                <div className="bg-white/20 p-3 rounded-full mb-3">
                  <UserCircleIcon className="h-12 w-12" />
                </div>
                <h3 className="text-xl font-bold">Личный кабинет</h3>
                <p className="text-indigo-100 text-xs font-mono tracking-wider">ID: {stats.userId}</p>
              </div>
            </div>

            {/* Cabinet Body */}
            <div className="p-6 space-y-6">
              {/* Subscription Status */}
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-medium text-gray-500">Статус:</span>
                  {stats.isPremium ? (
                    <span className="bg-yellow-100 text-yellow-700 text-[10px] font-black px-2 py-1 rounded-full flex items-center border border-yellow-200">
                      <CheckBadgeIcon className="h-3 w-3 mr-1" /> PREMIUM
                    </span>
                  ) : (
                    <span className="bg-gray-200 text-gray-600 text-[10px] font-black px-2 py-1 rounded-full border border-gray-300">БАЗОВЫЙ</span>
                  )}
                </div>

                {!stats.isPremium && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                      <span className="text-indigo-600">Лимит задач</span>
                      <span className="text-gray-400">{stats.freeTasksUsed} / {FREE_LIMIT}</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${progressPercentage > 80 ? 'bg-orange-500' : 'bg-indigo-600'}`}
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {!stats.isPremium && (
                  <a 
                    href={`https://t.me/${OWNER_CONTACT.replace('@', '')}?text=Привет!%20Хочу%20оплатить%20Premium.%20Мой%20ID:%20${stats.userId}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between w-full p-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors"
                  >
                    <div className="flex items-center text-sm">
                      <CreditCardIcon className="h-5 w-5 mr-3" />
                      <span>Купить Premium за {PREMIUM_PRICE} ₽</span>
                    </div>
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  </a>
                )}
                
                <button 
                  onClick={clearChat}
                  className="flex items-center justify-center w-full p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm font-medium"
                >
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Очистить историю
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Premium Limit Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
            <div className="bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <LockClosedIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Лимит исчерпан</h3>
            <p className="text-gray-500 text-sm mb-6">
              Вы решили {FREE_LIMIT} задач. Чтобы продолжить, напишите администратору ваш ID: <span className="font-bold text-indigo-600">{stats.userId}</span>
            </p>
            <a 
              href={`https://t.me/${OWNER_CONTACT.replace('@', '')}?text=Привет!%20Лимит%20задач%20исчерпан.%20Мой%20ID:%20${stats.userId}`} 
              target="_blank" 
              rel="noreferrer" 
              className="block w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-colors"
            >
              Написать администратору
            </a>
            <button 
              onClick={() => setShowPremiumModal(false)} 
              className="mt-4 text-sm text-gray-400 hover:text-gray-600"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {/* Secret Dev Switcher */}
      <div className="absolute top-1 left-1 opacity-0 hover:opacity-20 z-[60]">
        <button onClick={togglePremium} className="text-[8px] bg-black text-white px-1 py-0.5 rounded">
          {stats.isPremium ? "TO FREE" : "TO PREMIUM"}
        </button>
      </div>
    </div>
  );
}
