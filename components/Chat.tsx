import React, { useState, useEffect, useRef } from 'react';
import { createGenAIClient, MODEL_NAME, toolMap, tools } from '../services/gemini';
import { Message, WidgetData, ServiceSlot, InventoryVehicle } from '../types';
import { SYSTEM_INSTRUCTION, INITIAL_GREETING } from '../constants';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { ServiceWidget } from './widgets/ServiceWidget';
import { TradeInWidget } from './widgets/TradeInWidget';
import { FinanceWidget } from './widgets/FinanceWidget';
import { ComparisonWidget } from './widgets/ComparisonWidget';
import { Content, Part } from '@google/genai';

interface Props {
  onInventoryUpdate?: (vehicles: InventoryVehicle[]) => void;
}

// Simple Markdown Parser Component
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  // 1. Handle Bullet Lists
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inList = false;
  let listItems: React.ReactNode[] = [];

  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  lines.forEach((line, i) => {
    if (line.trim().startsWith('- ')) {
      inList = true;
      listItems.push(
        <li key={`li-${i}`} className="ml-4 list-disc pl-1 mb-1">
          {parseBold(line.replace('- ', ''))}
        </li>
      );
    } else {
      if (inList) {
        elements.push(<ul key={`ul-${i}`} className="mb-2">{listItems}</ul>);
        listItems = [];
        inList = false;
      }
      if (line.trim()) {
        elements.push(
          <p key={`p-${i}`} className="mb-2 last:mb-0">
            {parseBold(line)}
          </p>
        );
      }
    }
  });

  if (inList) {
    elements.push(<ul key={`ul-end`} className="mb-2">{listItems}</ul>);
  }

  return <div>{elements}</div>;
};

export const Chat: React.FC<Props> = ({ onInventoryUpdate }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      role: 'model',
      content: INITIAL_GREETING,
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Gemini Client State
  const clientRef = useRef(createGenAIClient());
  const historyRef = useRef<Content[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const processMessage = async (messageText: string) => {
    if (isLoading || !messageText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const ai = clientRef.current;
      const currentHistory = [...historyRef.current];
      currentHistory.push({ role: 'user', parts: [{ text: userMsg.content }] });

      // First API Call
      let response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: currentHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: tools
        }
      });

      // Handle Tool Calls
      const toolCalls = response.candidates?.[0]?.content?.parts?.filter(p => p.functionCall);
      
      if (toolCalls && toolCalls.length > 0) {
        const functionResponses: Part[] = [];
        
        for (const part of toolCalls) {
          if (!part.functionCall) continue;
          
          const { name, args } = part.functionCall;
          const toolFunc = toolMap[name];
          
          if (toolFunc) {
            console.log(`Executing tool: ${name} with args:`, args);
            const result = toolFunc(args);
            
            let widgetType: WidgetData['type'] | undefined;
            if (name === 'get_service_availability') widgetType = 'service_options';
            if (name === 'get_trade_in_value') widgetType = 'trade_valuation';
            if (name === 'calculate_finance') widgetType = 'finance_estimate';
            if (name === 'compare_repair_vs_trade') widgetType = 'repair_vs_trade';
            
            if (name === 'search_inventory') {
               if (onInventoryUpdate && result.vehicles) {
                 onInventoryUpdate(result.vehicles);
               }
            }

            if (widgetType) {
              setMessages(prev => [...prev, {
                id: Date.now().toString() + '-widget',
                role: 'system',
                content: 'Displaying tool result...',
                timestamp: new Date(),
                widget: { type: widgetType, data: result }
              }]);
            }

            functionResponses.push({
              functionResponse: {
                name: name,
                response: { result: result }
              }
            });
          }
        }

        const functionResponseParts = { parts: functionResponses };
        currentHistory.push({ role: 'model', parts: response.candidates![0].content.parts });
        currentHistory.push({ role: 'function', parts: functionResponses });
        
        const finalResponse = await ai.models.generateContent({
           model: MODEL_NAME,
           contents: currentHistory,
           config: { systemInstruction: SYSTEM_INSTRUCTION }
        });

        const finalText = finalResponse.candidates?.[0]?.content?.parts?.[0]?.text || "";
        
        // Parse [OPTIONS: A | B]
        const { cleanText, options } = parseOptions(finalText);

        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'model',
          content: cleanText,
          quickReplies: options,
          timestamp: new Date()
        }]);

        currentHistory.push({ role: 'model', parts: [{ text: finalText }] });
        historyRef.current = currentHistory;

      } else {
        const text = response.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
        const { cleanText, options } = parseOptions(text);
        
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'model',
          content: cleanText,
          quickReplies: options,
          timestamp: new Date()
        }]);

        currentHistory.push({ role: 'model', parts: [{ text }] });
        historyRef.current = currentHistory;
      }

    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "I apologize, but I encountered a temporary error. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to parse Quick Replies
  const parseOptions = (text: string) => {
    const optionsRegex = /\[OPTIONS: (.*?)\]/;
    const match = text.match(optionsRegex);
    let options: string[] | undefined;
    let cleanText = text;

    if (match) {
      options = match[1].split('|').map(o => o.trim());
      cleanText = text.replace(optionsRegex, '').trim();
    }
    return { cleanText, options };
  };

  const handleSendMessage = () => {
    if (!input.trim()) return;
    const msg = input;
    setInput('');
    processMessage(msg);
  };

  const handleServiceBooking = (slot: ServiceSlot) => {
    processMessage(`Please book appointment ID "${slot.id}" scheduled for ${slot.date} at ${slot.time} with ${slot.advisor}.`);
  };

  const renderWidget = (widget: WidgetData) => {
    switch (widget.type) {
      case 'service_options':
        return <ServiceWidget data={widget.data} onConfirm={handleServiceBooking} disabled={isLoading} />;
      case 'trade_valuation':
        return <TradeInWidget data={widget.data} />;
      case 'finance_estimate':
        return <FinanceWidget data={widget.data} />;
      case 'repair_vs_trade':
        return <ComparisonWidget data={widget.data} />;
      default:
        return null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {messages.map((msg, index) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'model' ? 'bg-blue-600 text-white' : 
              msg.role === 'system' ? 'bg-purple-100 text-purple-600' :
              'bg-slate-200 text-slate-600'
            }`}>
              {msg.role === 'model' ? <Bot className="w-5 h-5" /> : 
               msg.role === 'system' ? <Sparkles className="w-5 h-5" /> :
               <User className="w-5 h-5" />}
            </div>

            {/* Content Bubble */}
            <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              
              {/* Text Content */}
              {msg.content && msg.role !== 'system' && (
                <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-slate-100 text-slate-800 rounded-tl-none'
                }`}>
                  <MarkdownRenderer content={msg.content} />
                </div>
              )}

              {/* Widget Rendering */}
              {msg.widget && (
                <div className="mt-2 w-full">
                  {renderWidget(msg.widget)}
                </div>
              )}

              {/* Quick Replies (Only show for the last message) */}
              {msg.quickReplies && index === messages.length - 1 && !isLoading && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {msg.quickReplies.map((reply) => (
                    <button
                      key={reply}
                      onClick={() => processMessage(reply)}
                      className="px-3 py-1.5 bg-white border border-blue-200 text-blue-600 text-xs font-medium rounded-full hover:bg-blue-50 transition-colors shadow-sm"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
              
              {/* Timestamp */}
              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-sm ml-12">
            <Loader2 className="w-4 h-4 animate-spin" />
            Thinking...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all shadow-sm">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-slate-800 placeholder:text-slate-400 outline-none"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className={`ml-2 p-2 rounded-full transition-all ${
              input.trim() && !isLoading 
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400">
                Powered by Gemini 2.5 Flash • AutoAssist AI
            </p>
        </div>
      </div>
    </div>
  );
};