import React, { useState, useEffect, useRef } from "react";
import { TelemetryNode } from "../types";
import { 
  Flame, 
  Activity, 
  AlertTriangle, 
  ShieldAlert, 
  RotateCcw,
  Sliders, 
  Sparkles, 
  TrendingUp, 
  Wind, 
  Droplet 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function TelemetrySimulator() {
  // Telemetry rolling history state
  const [history, setHistory] = useState<TelemetryNode[]>([]);
  // Simulated operational bounds adjustable by the user
  const [targetTemp, setTargetTemp] = useState<number>(24);
  const [targetSmoke, setTargetSmoke] = useState<number>(12);
  const [targetCO, setTargetCO] = useState<number>(3);
  
  // Simulation speed and override injection
  const [isInjectingThreat, setIsInjectingThreat] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Initialize rolling feed
  useEffect(() => {
    const initialNodes: TelemetryNode[] = [];
    const now = new Date();
    for (let i = 20; i >= 0; i--) {
      const timeStr = new Date(now.getTime() - i * 3000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      initialNodes.push({
        timestamp: timeStr,
        temperature: 20 + Math.random() * 4,
        smokePPM: 8 + Math.random() * 5,
        coLevel: 2 + Math.random() * 1.5,
        status: "NORMAL"
      });
    }
    setHistory(initialNodes);
  }, []);

  // Periodic simulated sensor updates
  useEffect(() => {
    const timer = setInterval(() => {
      setHistory(prev => {
        const lastNode = prev[prev.length - 1];
        if (!lastNode) return prev;

        // Drive current values toward target bounds with slight random noise
        const noiseTemp = (Math.random() - 0.5) * 1.5;
        const noiseSmoke = (Math.random() - 0.5) * 2;
        const noiseCO = (Math.random() - 0.5) * 0.4;

        // Interpolate slowly to targets
        const nextTemp = Math.max(10, Math.min(180, parseFloat((lastNode.temperature + (targetTemp - lastNode.temperature) * 0.25 + noiseTemp).toFixed(1))));
        const nextSmoke = Math.max(0, Math.min(1200, parseFloat((lastNode.smokePPM + (targetSmoke - lastNode.smokePPM) * 0.25 + noiseSmoke).toFixed(1))));
        const nextCO = Math.max(0, Math.min(100, parseFloat((lastNode.coLevel + (targetCO - lastNode.coLevel) * 0.25 + noiseCO).toFixed(1))));

        // Classify the hazard status based on NIST/NFPA fire thresholds
        let calculatedStatus: TelemetryNode["status"] = "NORMAL";
        if (nextTemp > 75 || nextSmoke > 250 || nextCO > 35) {
          calculatedStatus = "CRITICAL";
        } else if (nextTemp > 50 || nextSmoke > 100 || nextCO > 15) {
          calculatedStatus = "ALERT";
        } else if (nextTemp > 35 || nextSmoke > 40 || nextCO > 8) {
          calculatedStatus = "STRESS";
        }

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newNode: TelemetryNode = {
          timestamp: timeStr,
          temperature: nextTemp,
          smokePPM: nextSmoke,
          coLevel: nextCO,
          status: calculatedStatus
        };

        // Maintain fixed queue size of 22 points
        const sliced = prev.slice(1);
        return [...sliced, newNode];
      });
    }, 2500);

    return () => clearInterval(timer);
  }, [targetTemp, targetSmoke, targetCO]);

  // Handle Threat Injection toggling
  const triggerThreatInjection = () => {
    if (!isInjectingThreat) {
      setIsInjectingThreat(true);
      // Drive parameters up rapidly to emulate real forest or building flareups
      setTargetTemp(124);
      setTargetSmoke(650);
      setTargetCO(45);
    } else {
      setIsInjectingThreat(false);
      // Recovery phase
      setTargetTemp(23);
      setTargetSmoke(14);
      setTargetCO(2.5);
    }
  };

  const resetSensors = () => {
    setIsInjectingThreat(false);
    setTargetTemp(22);
    setTargetSmoke(10);
    setTargetCO(2);
  };

  // Get current node indices
  const current = history[history.length - 1] || { temperature: 21, smokePPM: 9, coLevel: 2, status: "NORMAL", timestamp: "" };

  // Calculate SVG line drawing paths based on historical bounds
  const getSvgPathStr = (key: "temperature" | "smokePPM" | "coLevel", scaleMax: number) => {
    if (history.length === 0) return "";
    const width = 500;
    const height = 110;
    const padding = 10;
    
    const points = history.map((node, index) => {
      const x = padding + (index / (history.length - 1)) * (width - 2 * padding);
      // Normalize values relative to max limits
      const normalizedValue = Math.min(1, Math.max(0, node[key] / scaleMax));
      // Invert Y axis for SVG rendering
      const y = height - padding - normalizedValue * (height - 2 * padding);
      return `${x},${y}`;
    });

    return points.join(" ");
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden" id="telemetry-simulator-root">
      
      {/* Decorative cyber grid accent backgrounds */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5 mb-6" id="telemetry-header">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                current.status === "CRITICAL" ? "bg-red-500" : current.status === "ALERT" ? "bg-orange-500" : "bg-emerald-500"
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                current.status === "CRITICAL" ? "bg-red-500" : current.status === "ALERT" ? "bg-orange-500" : "bg-emerald-500"
              }`}></span>
            </span>
            <h2 className="font-heading font-semibold text-lg text-slate-100 tracking-tight">
              Live Telematic Node Simulator
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic ambient safety feed reporting high-frequency multi-sensor variables.
          </p>
        </div>

        {/* Tactical Injectors controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={triggerThreatInjection}
            id="inject-threat-btn"
            className={`cursor-pointer flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-300 ${
              isInjectingThreat 
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/40 hover:bg-amber-500/20" 
                : "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/30"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            {isInjectingThreat ? "Cool Down System" : "Simulate Fire Incident"}
          </button>
          
          <button
            onClick={resetSensors}
            id="reset-sensors-btn"
            title="Reset Sensors"
            className="cursor-pointer p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Critical Alarm Banner overlay */}
      <AnimatePresence>
        {current.status === "CRITICAL" && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 bg-red-950/80 border border-red-500/60 rounded-xl flex items-start gap-3 shadow-lg shadow-red-950/40"
            id="critical-alert-banner"
          >
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">🚨 CRITICAL INCIDENT PROTOCOL INITIALIZED</span>
              <p className="text-xs text-red-200 mt-0.5 leading-relaxed">
                Localized ambient heat exceeded 75°C combined with elevated pyrolysis particulates ({current.smokePPM} PPM). Automated sprinkler pre-charging signaled. Evacuation escape corridors must remain clear.
              </p>
            </div>
            {!isMuted && (
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-red-900/60 text-red-300 border border-red-600/30 shrink-0">
                SIREN ENGAGED
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metric Readings grid cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" id="telemetry-gauge-grid">
        
        {/* Card 1: Ambient Temperature */}
        <div className="bg-slate-950/70 p-4 border border-slate-800/70 rounded-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Channel A: Temperature</span>
            <Activity className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-2xl font-mono font-bold text-slate-100">{current.temperature}</span>
            <span className="text-xs text-slate-400">°C</span>
          </div>
          <div className="mt-4">
            <label className="text-[10px] text-slate-400 flex justify-between mb-1">
              <span>Target: {targetTemp}°C</span>
              <span>Max: 180°C</span>
            </label>
            <input 
              type="range"
              min="10"
              max="180"
              value={targetTemp}
              onChange={(e) => setTargetTemp(Number(e.target.value))}
              className="w-full accent-orange-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          {/* Micro-sparkle chart */}
          <div className="h-10 mt-3 overflow-hidden rounded opacity-85 hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 500 110" className="w-full h-full preserve-aspect-ratio" strokeLinecap="round">
              <polygon 
                points={`10,110 ${getSvgPathStr("temperature", 180)} 490,110`} 
                fill="url(#temperature-grad)" 
                opacity="0.15"
              />
              <polyline
                fill="none"
                stroke="#f97316"
                strokeWidth="2"
                points={getSvgPathStr("temperature", 180)}
              />
              <defs>
                <linearGradient id="temperature-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 2: Smoke particulate PPM */}
        <div className="bg-slate-950/70 p-4 border border-slate-800/70 rounded-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Channel B: Smoke Pyrolysis</span>
            <Flame className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-2xl font-mono font-bold text-slate-100">{current.smokePPM}</span>
            <span className="text-xs text-slate-400">PPM</span>
          </div>
          <div className="mt-4">
            <label className="text-[10px] text-slate-400 flex justify-between mb-1">
              <span>Target: {targetSmoke} PPM</span>
              <span>Max: 1000 PPM</span>
            </label>
            <input 
              type="range"
              min="0"
              max="1000"
              value={targetSmoke}
              onChange={(e) => setTargetSmoke(Number(e.target.value))}
              className="w-full accent-amber-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Micro-sparkle chart */}
          <div className="h-10 mt-3 overflow-hidden rounded opacity-85 hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 500 110" className="w-full h-full preserve-aspect-ratio" strokeLinecap="round">
              <polygon 
                points={`10,110 ${getSvgPathStr("smokePPM", 1000)} 490,110`} 
                fill="url(#smoke-grad)" 
                opacity="0.15"
              />
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                points={getSvgPathStr("smokePPM", 1000)}
              />
              <defs>
                <linearGradient id="smoke-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 3: Carbon Monoxide (CO ppm) */}
        <div className="bg-slate-950/70 p-4 border border-slate-800/70 rounded-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Channel C: Carbon Monoxide</span>
            <Wind className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-2xl font-mono font-bold text-slate-100">{current.coLevel}</span>
            <span className="text-xs text-slate-400">ppm CO</span>
          </div>
          <div className="mt-4">
            <label className="text-[10px] text-slate-400 flex justify-between mb-1">
              <span>Target: {targetCO} ppm</span>
              <span>Max: 80 ppm</span>
            </label>
            <input 
              type="range"
              min="0"
              max="80"
              value={targetCO}
              onChange={(e) => setTargetCO(Number(e.target.value))}
              className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Micro-sparkle chart */}
          <div className="h-10 mt-3 overflow-hidden rounded opacity-85 hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 500 110" className="w-full h-full preserve-aspect-ratio" strokeLinecap="round">
              <polygon 
                points={`10,110 ${getSvgPathStr("coLevel", 80)} 490,110`} 
                fill="url(#co-grad)" 
                opacity="0.15"
              />
              <polyline
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
                points={getSvgPathStr("coLevel", 80)}
              />
              <defs>
                <linearGradient id="co-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

      </div>

      {/* Simulator legend status panels */}
      <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/50 flex flex-col sm:flex-row justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-slate-400" />
          <span className="text-slate-300 font-medium">Active Zone Indexing:</span>
          <span className="font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">ZONE_WEST_SECTOR_4</span>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Normal (&lt;35°C)
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-yellow-500" /> Elevated (&gt;35°C)
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-orange-500" /> Warning (&gt;50°C)
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> Critical (&gt;75°C)
          </span>
        </div>
      </div>

    </div>
  );
}
