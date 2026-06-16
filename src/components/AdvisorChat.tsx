import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, AmbientParams } from "../types";
import { 
  Send, 
  User, 
  Compass, 
  HelpCircle, 
  Flame, 
  Sparkles, 
  Layers, 
  Zap,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdvisorChatProps {
  ambientParams: AmbientParams;
}

const QUICK_CHIPS = [
  { label: "Grease Fire Protocols", prompt: "Explain critical grease fire tactics. How do I put one out safely?" },
  { label: "Zone 1 Defense Space", prompt: "What are the rules for creating Zone 1 defensible space around my house?" },
  { label: "Class ABC Extinguishers", prompt: "Explain what Class A, B, C, D and K fire extinguishers are and when to use them." },
  { label: "High Wind Fire Threat", prompt: "How do winds above 30 km/h affect local brush propagation vectors?" }
];

export default function AdvisorChat({ ambientParams }: AdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome message from Ignacio 'Ember' Vance
  useEffect(() => {
    setMessages([
      {
        id: "welcome-msg",
        role: "model",
        content: `Greetings. I am Commander Ignacio 'Ember' Vance, Fire Protection Analyst and safety coordinator. 
I have reviewed your local environmental parameters: Ambient temperature is **${ambientParams.temp}°C**, relative humidity is **${ambientParams.humidity}%**, and wind vectors sit at **${ambientParams.wind} km/h** from ${ambientParams.vegetation}.

This creates a localized fire propagation state. Ask me anything regarding property defense, containment rules, electrical/chemical safety procedures, or emergency response.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [ambientParams.temp, ambientParams.humidity, ambientParams.wind, ambientParams.vegetation]);

  // Keep scroll baseline synced
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "usrmsg-" + Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const response = await fetch("/api/advisor-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content
          })),
          backgroundParams: ambientParams
        })
      });

      if (!response.ok) {
        throw new Error("Chat link response failed with status " + response.status);
      }

      const data = await response.json();
      
      const responseMsg: ChatMessage = {
        id: "modelmsg-" + Date.now(),
        role: "model",
        content: data.content || "Connection lost. Please review active fire-breaks and double-check instructions.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, responseMsg]);

    } catch (e: any) {
      console.error(e);
      const errorMsg: ChatMessage = {
        id: "errmsg-" + Date.now(),
        role: "model",
        content: `Unable to establish uplink. Restoring telemetry simulation backups: Always cut back tall grasses, maintain 100 feet of clean defensive space around your property, and never throw water on electrical sockets or oil pans.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl h-[560px] flex flex-col justify-between overflow-hidden" id="advisor-chat-root">
      
      {/* Advisor Header block */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          {/* Commander icon element */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-orange-600/10 border border-orange-500/40 flex items-center justify-center font-heading font-extrabold text-[#f97316] text-sm shadow-md shadow-orange-950/20">
              IV
            </div>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-slate-900" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
              Commander Ignacio Vance
              <span className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-950 text-orange-400 border border-slate-800 uppercase tracking-widest leading-none">Marshal AI</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-none">
              Senior Incident Commander & Wildfire Specialist
            </p>
          </div>
        </div>
        
        {/* Signal state indicator */}
        <div className="text-right flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wide">Live Uplink</span>
        </div>
      </div>

      {/* Messages layout frame */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4 scrollbar-thin scrollbar-thumb-slate-800" id="chat-messages-container">
        {messages.map((msg, index) => (
          <div 
            key={msg.id || index}
            className={`flex gap-3 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Small icon helper */}
            <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold leading-none ${
              msg.role === "user" 
                ? "bg-slate-800 text-slate-300 border border-slate-700/60" 
                : "bg-orange-950/40 text-orange-400 border border-orange-900/50"
            }`}>
              {msg.role === "user" ? <User className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
            </div>

            {/* Bubble details */}
            <div className="flex flex-col">
              <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#1e1b4b]/60 text-slate-200 border border-slate-700/60 rounded-tr-none"
                  : "bg-slate-950/70 text-slate-300 border border-slate-800 rounded-tl-none"
              }`}>
                {/* Parse Markdown highlights quickly (safely replacing ** bold markers in simple UI style helper) */}
                {msg.content.split("\n").map((para, pIdx) => {
                  const processed = para.split("**").map((chunk, cIdx) => {
                    if (cIdx % 2 === 1) return <strong key={cIdx} className="text-orange-400 font-semibold">{chunk}</strong>;
                    return chunk;
                  });
                  return (
                    <p key={pIdx} className={pIdx > 0 ? "mt-2" : ""}>
                      {processed}
                    </p>
                  );
                })}
              </div>
              <span className={`text-[9px] font-mono text-slate-500 mt-1 ${
                msg.role === "user" ? "text-right" : "text-left"
              }`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="w-7 h-7 rounded-full bg-slate-950 text-orange-400 border border-slate-800 flex items-center justify-center shrink-0">
              <Flame className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <div className="bg-slate-950/70 p-3 rounded-2xl rounded-tl-none border border-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-orange-300 animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="text-[10px] text-slate-400 ml-1.5 font-medium">Uplinking to Commander Vance...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      {messages.length === 1 && (
        <div className="mb-3 border-t border-slate-800/60 pt-3 shrink-0" id="quick-prompt-chips-group">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-orange-400" /> Suggested Fire-Marshal Directives
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            {QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip.prompt)}
                className="cursor-pointer whitespace-nowrap text-[11px] font-medium text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-full transition-colors shrink-0"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Send Message Input layout form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="flex items-center gap-2 shrink-0 border-t border-slate-800/80 pt-4"
        id="advisor-chat-form"
      >
        <input 
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Query Commander Vance on fire clearing, materials, ABCs..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 outline-none hover:border-slate-700 focus:border-orange-500 transition-colors"
        />
        <button
          type="submit"
          id="chat-send-btn"
          disabled={!inputValue.trim() || loading}
          className="cursor-pointer p-2.5 bg-orange-600 hover:bg-orange-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl transition-all shadow-lg hover:shadow-orange-950/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
}
