import React, { useState, useEffect } from "react";
import ThermalScanner from "./components/ThermalScanner";
import TelemetrySimulator from "./components/TelemetrySimulator";
import AdvisorChat from "./components/AdvisorChat";
import SafetyChecklist from "./components/SafetyChecklist";
import EarthtechVideoPlayer from "./components/EarthtechVideoPlayer";
import { 
  Flame, 
  Activity, 
  ShieldCheck, 
  MessageSquare,
  ClipboardList, 
  Clock, 
  Settings,
  HelpCircle,
  Database,
  Radio,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AmbientParams } from "./types";
import { PRESETS } from "./presets";

export default function App() {
  const [activeTab, setActiveTab] = useState<"scanner" | "chat" | "node" | "planner">("scanner");
  const [currentTime, setCurrentTime] = useState<string>("");
  const [systemAlert, setSystemAlert] = useState<boolean>(false);
  
  // Shared meteorological params centered at root to synchronize advisor insights
  const [sharedAmbient, setSharedAmbient] = useState<AmbientParams>({ ...PRESETS[0].defaultParams });

  // Running local/UTC clock dynamic reporting
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#070a0f] text-slate-100 font-sans flex flex-col selection:bg-orange-500 selection:text-slate-900" id="app-viewport">
      
      {/* Visual cyber mesh layer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.06),rgba(255,255,255,0))] pointer-events-none" />

      {/* Main dashboard header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 lg:px-8 py-3.5" id="app-header-node">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo brand and subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-550/30 flex items-center justify-center animate-pulse shadow-inner">
              <Flame className="w-5.5 h-5.5 text-orange-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-extrabold text-[#f97316] text-lg tracking-tight uppercase">
                  Ignis Intelligence
                </h1>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-850">
                  v3.5.2
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">
                Fire Risk Assessment & Incident Diagnostic Portal
              </p>
            </div>
          </div>

          {/* Running UTC telematic coordinate meters */}
          <div className="flex items-center gap-4 flex-wrap text-slate-400" id="header-telematic-meters">
            
            {/* Clock meter */}
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono font-medium">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentTime || "Synchronizing..."}</span>
            </div>

            {/* Connection Status pill */}
            <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono font-medium">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <span>UPLINKED</span>
            </div>

          </div>

        </div>
      </header>

      {/* Earthtech High-Visual Telemetry Video Stream (Full-Width, Full-Screen support) */}
      <EarthtechVideoPlayer />

      {/* Main Core Platform wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6" id="app-main">
        
        {/* Dynamic educational announcement panel */}
        <div className="bg-slate-905 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden" id="safety-announcement-banner">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/2 to-transparent pointer-events-none" />
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5.5 h-5.5 text-[#10b981] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">CIVIL SAFETY COMPLIANCE REMINDER</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Ensure property defensive circles are cleared. Never overload electrical sockets. Keep Class ABC dry chemical suppression devices pressurized and mounted on each floor.
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2.5 py-1 rounded border border-slate-850">
              NATIONAL PROTOCOL CODE 11.21
            </span>
          </div>
        </div>

        {/* Tactical visual route tab row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-2 shrink-0">
          
          <div className="flex flex-wrap gap-1 p-1 bg-slate-950 rounded-xl border border-slate-850" id="tabs-navigation-panel">
            <button
              onClick={() => setActiveTab("scanner")}
              className={`cursor-pointer px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 ${
                activeTab === "scanner" 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/25" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Flame className="w-4 h-4" />
              Thermal Spectrum Scanner
            </button>

            <button
              onClick={() => setActiveTab("chat")}
              className={`cursor-pointer px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 ${
                activeTab === "chat" 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/25" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Tactical AI Chat Advisor
            </button>

            <button
              onClick={() => setActiveTab("node")}
              className={`cursor-pointer px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 ${
                activeTab === "node" 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/25" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity className="w-4 h-4" />
              Sensor telemetry Feed
            </button>

            <button
              onClick={() => setActiveTab("planner")}
              className={`cursor-pointer px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 ${
                activeTab === "planner" 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/25" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              Preparedness Planner
            </button>
          </div>

          {/* Current system activity logs line */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Radio className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            <span className="font-mono text-[10px] uppercase font-semibold">FEED: STABLE_ATMOSPHERIC_BASELINE</span>
          </div>

        </div>

        {/* Dashboard Dynamic Panel Transition Space */}
        <div className="flex-1" id="active-panel-space">
          <AnimatePresence mode="wait">
            {activeTab === "scanner" && (
              <motion.div
                key="scanner-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <ThermalScanner />
              </motion.div>
            )}

            {activeTab === "chat" && (
              <motion.div
                key="chat-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <AdvisorChat ambientParams={sharedAmbient} />
              </motion.div>
            )}

            {activeTab === "node" && (
              <motion.div
                key="node-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <TelemetrySimulator />
              </motion.div>
            )}

            {activeTab === "planner" && (
              <motion.div
                key="planner-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <SafetyChecklist />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Cyber footer info strip */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-8 mt-12 shrink-0 text-xs text-slate-500" id="app-footer-node">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-slate-800" />
            <span>© {new Date().getFullYear()} IGNIS Fire-Risk Diagnostics. All structural fire codes simulated.</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-help flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" /> API Endpoint Checked
            </span>
            <span className="hover:text-slate-400 cursor-help flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Class-ABC Certified
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
