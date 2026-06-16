import React, { useState, useEffect, useRef } from "react";
import { PRESETS } from "../presets";
import { AmbientParams, AdvancedScanResult, GeminiFireAssessment } from "../types";
import { 
  Camera, 
  Upload, 
  Flame, 
  AlertOctagon, 
  Activity, 
  FolderOpen, 
  Gauge, 
  Shuffle, 
  CheckCircle, 
  ShieldAlert, 
  FileText, 
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Zap,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Robust mathematical modeling for Fosberg Fire Weather Index (FWI)
// Calculates potential wildfire spread rate using temperature, relative humidity, and wind velocity vectors
const calculateFosbergIndex = (temp: number, rh: number, wind: number): number => {
  // 1. Calculate equilibrium moisture content (%)
  let emc = 0;
  if (rh < 10) {
    emc = 0.03229 + 0.281073 * rh - 0.000578 * rh * rh;
  } else if (rh <= 50) {
    emc = 2.22749 + 0.160107 * rh - 0.0124 * rh * rh + 0.00012 * rh * rh * rh;
  } else {
    emc = 21.082 - 0.52 * rh + 0.0054 * rh * rh - 0.000013 * rh * rh * rh;
  }

  // 2. Compute fuel recovery parameter
  const fuelParam = emc / 30;
  const f = 1 - 2 * fuelParam + 1.5 * Math.pow(fuelParam, 2) - 0.5 * Math.pow(fuelParam, 3);
  
  // 3. Scale with wind velocity (converted from km/h to mph for index standard consistency)
  const windMph = wind * 0.621371;
  const rawIndex = (f * Math.sqrt(1 + Math.pow(windMph, 2))) / 0.3002;
  
  return Math.max(0, Math.min(100, Math.round(rawIndex * 10) / 10));
};

export default function ThermalScanner() {
  // Preset select or custom selection state
  const [selectedPresetId, setSelectedPresetId] = useState<string>("wildfire-pine");
  const [activeImage, setActiveImage] = useState<string>(PRESETS[0].url);
  
  // Local meteorology state
  const [ambient, setAmbient] = useState<AmbientParams>({ ...PRESETS[0].defaultParams });
  
  // Calculated index
  const [fosbergIndex, setFosbergIndex] = useState<number>(0);

  // File states
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Optical snapshot stream variables
  const [useCamera, setUseCamera] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Scan state managers
  const [scanning, setScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<GeminiFireAssessment | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // Dynamically recalculate the Fosberg spread indicator on state changes
  useEffect(() => {
    const fwi = calculateFosbergIndex(ambient.temp, ambient.humidity, ambient.wind);
    setFosbergIndex(fwi);
  }, [ambient.temp, ambient.humidity, ambient.wind]);

  // Adjust meteorology values automatically when presets change
  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = PRESETS.find(p => p.id === presetId);
    if (preset) {
      setActiveImage(preset.url);
      setAmbient({ ...preset.defaultParams });
      // Reset prior scan details to clear old visual highlights
      setScanResult(null);
      setScanError(null);
    }
  };

  // Drag and drop trigger managers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setScanError("Selected file must be a standard raster image (JPEG/PNG/HEIC).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        setActiveImage(e.target.result);
        setSelectedPresetId(""); // custom image selection
        setScanResult(null);
        setScanError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Direct optical webcam camera snapshot methods
  const activateCamera = async () => {
    setUseCamera(true);
    setScanError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: "environment" } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error(err);
      setUseCamera(false);
      setScanError("Camera access denied or device unavailable. Please verify frame authorizations.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setUseCamera(false);
  };

  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setActiveImage(dataUrl);
        setSelectedPresetId("");
        setScanResult(null);
        stopCamera();
      }
    }
  };

  // Submit scan payload to Express backend API route
  const startThreatAnalysis = async () => {
    if (!activeImage) return;

    setScanning(true);
    setScanResult(null);
    setScanError(null);

    try {
      const activePreset = PRESETS.find(p => p.id === selectedPresetId);
      const payload = {
        scenario: activePreset ? activePreset.name : "Custom User Uploaded Image",
        temp: ambient.temp,
        humidity: ambient.humidity,
        wind: ambient.wind,
        moisture: ambient.moisture,
        vegetation: ambient.vegetation,
        fwi: fosbergIndex,
        image: activeImage
      };

      const response = await fetch("/api/fire/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Local analysis server responded with error status: " + response.status);
      }

      const data = await response.json();
      setScanResult(data);

    } catch (err: any) {
      console.error("Optical analysis failed:", err);
      setScanError("Inspection uplink failed. " + err.message);
    } finally {
      setScanning(false);
    }
  };

  // Helper values for Fosberg level metrics
  const getFosbergCategory = (score: number) => {
    if (score >= 70) return { label: "CRITICAL RAPID BURNOUT", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/30" };
    if (score >= 45) return { label: "HIGH EXTENSION ESCAPE", color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/30" };
    if (score >= 20) return { label: "MODERATE DRIFT RISK", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" };
    return { label: "SAFE / LOW COMBUSTION SPREAD", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/30" };
  };

  const fwiMeta = getFosbergCategory(fosbergIndex);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="thermal-scanner-wrapper">
      
      {/* LEFT COLUMN: Input selectors, meteorology parameters, and image targets (Col: 7/12) */}
      <div className="lg:col-span-7 space-y-6" id="thermal-scanner-left">
        
        {/* Preset selections */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <span className="text-[10px] font-bold font-mono tracking-wider text-orange-400 bg-orange-950/40 border border-orange-900/50 px-2.5 py-1 rounded-md uppercase">Scenario Calibration Presets</span>
          <h3 className="font-heading font-semibold text-base text-slate-100 mt-3 mb-4">
            Select High-Fidelity Threat Environment
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" id="presets-grid">
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                onClick={() => handlePresetSelect(preset.id)}
                className={`cursor-pointer group flex flex-col text-left p-2.5 rounded-xl border text-xs transition-all duration-350 relative ${
                  selectedPresetId === preset.id
                    ? "bg-slate-850 border-[#f97316]/50 shadow-lg shadow-orange-950/20"
                    : "bg-slate-950 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900"
                }`}
              >
                <div className="aspect-video w-full overflow-hidden rounded-md mb-2 bg-slate-900 select-none relative">
                  {/* Micro SVG preview */}
                  <img 
                    src={preset.url} 
                    alt={preset.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350 pointer-events-none"
                  />
                  {selectedPresetId === preset.id && (
                    <div className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#f97316] shadow-md shadow-[#f97316]" />
                  )}
                </div>
                <span className="font-semibold text-slate-200 truncate leading-tight group-hover:text-slate-100">{preset.name}</span>
                <span className="text-[10px] text-slate-400 truncate mt-0.5">{preset.defaultParams.vegetation}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Image Canvas with dropzone or camera snapshot block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 tracking-tight flex items-center gap-2">
                <Camera className="w-4 h-4 text-orange-400" />
                Optical Threat Acquisition Chamber
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Upload images, snap from camera, or analyze calibrated vector presets.
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={useCamera ? stopCamera : activateCamera}
                className={`cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  useCamera 
                    ? "bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/25" 
                    : "bg-slate-800 border-slate-700/60 text-slate-200 hover:bg-slate-700"
                }`}
                id="camera-stream-toggle"
              >
                <Camera className="w-3.5 h-3.5" />
                {useCamera ? "Kill Stream" : "Active Camera"}
              </button>

              <button
                onClick={triggerFileSelect}
                className="cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700/60 text-slate-200 hover:bg-slate-700"
                id="file-trigger-btn"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload File
              </button>
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* Interactive display container */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`aspect-video w-full rounded-xl border relative overflow-hidden transition-all flex items-center justify-center ${
              dragActive 
                ? "border-orange-500 bg-orange-950/20" 
                : "border-slate-800 bg-slate-950/50"
            }`}
            id="optical-aq-chamber"
          >
            {useCamera ? (
              <div className="w-full h-full relative flex items-center justify-center">
                <video 
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                {/* HUD camera overlay target lines */}
                <div className="absolute inset-8 border border-cyan-400/20 rounded pointer-events-none flex items-center justify-center">
                  <div className="w-8 h-8 border-t-2 border-l-2 border-cyan-400 absolute top-0 left-0" />
                  <div className="w-8 h-8 border-t-2 border-r-2 border-cyan-400 absolute top-0 right-0" />
                  <div className="w-8 h-8 border-b-2 border-l-2 border-cyan-400 absolute bottom-0 left-0" />
                  <div className="w-8 h-8 border-b-2 border-r-2 border-cyan-400 absolute bottom-0 right-0" />
                  <div className="text-[10px] font-mono tracking-widest text-cyan-400/60 px-3 py-1 bg-slate-950/80 rounded border border-cyan-400/20 flex items-center gap-1.5 uppercase">
                    <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                    Optical Target Lock
                  </div>
                </div>
                <button
                  onClick={captureSnapshot}
                  className="cursor-pointer absolute bottom-4 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-mono tracking-wider rounded-lg uppercase shadow-lg shadow-cyan-950/40 flex items-center gap-2 border border-cyan-400/50"
                >
                  <Camera className="w-4 h-4 text-white" />
                  Capture Sample Frame
                </button>
              </div>
            ) : (
              <div className="w-full h-full relative group">
                <img 
                  src={activeImage} 
                  alt="Fire Detection analysis subject" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center select-none"
                />
                
                {/* Animated Scanner Laser Sweep lines */}
                {scanning && (
                  <motion.div 
                    initial={{ y: "0%" }}
                    animate={{ y: ["0%", "100%", "0%"] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_15px_rgba(239,68,68,0.8)] pointer-events-none z-10"
                  />
                )}

                {/* HUD scanning indicators overlay */}
                <div className="absolute top-3 left-3 flex gap-2 pointer-events-none">
                  <span className="text-[10px] font-mono font-bold tracking-wider bg-slate-950/80 text-orange-400 px-2.5 py-1 rounded border border-slate-800/80 flex items-center gap-1.5 uppercase">
                    <Gauge className="w-3 h-3 text-orange-400 shrink-0" />
                    CALIBRATION: {selectedPresetId ? "PRESET_FILE" : "INPUT_SOURCE"}
                  </span>
                  {scanResult && (
                    <span className={`text-[10px] font-mono font-bold tracking-wider px-2.5 py-1 rounded border uppercase flex items-center gap-1.5 ${
                      scanResult.fireDetected 
                        ? "bg-red-500/20 text-red-400 border-red-500/40" 
                        : "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                    }`}>
                      {scanResult.fireDetected ? "ALERT: SIGNAL KNOWN" : "STABLE: ZERO EMISSIONS"}
                    </span>
                  )}
                </div>

                {/* Cyber display corner brackets */}
                <div className="absolute inset-4 border border-slate-700/10 pointer-events-none rounded transition-colors group-hover:border-slate-600/30">
                  <div className="w-4 h-4 border-t border-l border-slate-400 absolute top-0 left-0" />
                  <div className="w-4 h-4 border-t border-r border-slate-400 absolute top-0 right-0" />
                  <div className="w-4 h-4 border-b border-l border-slate-400 absolute bottom-0 left-0" />
                  <div className="w-4 h-4 border-b border-r border-slate-400 absolute bottom-0 right-0" />
                </div>
              </div>
            )}
          </div>

          {/* Trigger Scan submission */}
          <div className="mt-5 flex gap-3">
            <button
              onClick={startThreatAnalysis}
              disabled={scanning || useCamera}
              className="cursor-pointer flex-1 py-3 bg-[#ea580c] hover:bg-[#d97706] disabled:bg-slate-800 disabled:text-slate-500 disabled:border-transparent text-white font-bold text-xs tracking-wider uppercase rounded-xl shadow-lg shadow-orange-950/20 transition-all flex items-center justify-center gap-2 border border-orange-400/30"
              id="analyze-threat-btn"
            >
              {scanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  Delineating Heat Signatures...
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4 text-white" />
                  Initiate Gemini Fire Assessment
                </>
              )}
            </button>
          </div>
        </div>

        {/* Ambient meteorology modifiers */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4 mb-5">
            <SlidersHorizontal className="w-4 h-4 text-orange-400" />
            <h3 className="font-heading font-semibold text-sm text-slate-100">
              Interactive Environmental Parameter Overrides
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4" id="ambient-sliders-grid">
            
            {/* Slide: Temperature */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Ambient Temp</span>
                <span className="font-mono text-slate-200">{ambient.temp}°C</span>
              </div>
              <input 
                type="range"
                min="0"
                max="55"
                value={ambient.temp}
                onChange={(e) => setAmbient(p => ({ ...p, temp: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#ea580c]"
              />
            </div>

            {/* Slide: Humidity */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Background Humidity</span>
                <span className="font-mono text-slate-200">{ambient.humidity}%</span>
              </div>
              <input 
                type="range"
                min="5"
                max="95"
                value={ambient.humidity}
                onChange={(e) => setAmbient(p => ({ ...p, humidity: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#ea580c]"
              />
            </div>

            {/* Slide: Wind Speed */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Wind Velocity Vector</span>
                <span className="font-mono text-slate-200">{ambient.wind} km/h</span>
              </div>
              <input 
                type="range"
                min="0"
                max="75"
                value={ambient.wind}
                onChange={(e) => setAmbient(p => ({ ...p, wind: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#ea580c]"
              />
            </div>

            {/* Slide: Fuel Moisture */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Dead Fuel Moisture (10-hr)</span>
                <span className="font-mono text-slate-200">{ambient.moisture}%</span>
              </div>
              <input 
                type="range"
                min="2"
                max="30"
                value={ambient.moisture}
                onChange={(e) => setAmbient(p => ({ ...p, moisture: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#ea580c]"
              />
            </div>

            {/* Slide: Vegetation Fuel classification */}
            <div className="sm:col-span-2">
              <label className="text-xs text-slate-400 block mb-1.5">Fuel Bed Type / Canopy Coverage</label>
              <select
                value={ambient.vegetation}
                onChange={(e) => setAmbient(p => ({ ...p, vegetation: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-[#ea580c] outline-none"
              >
                <option value="Pine/Conifer Forest">Pine/Conifer Forest (Extreme volatility crown fire risk)</option>
                <option value="Dry Grassland">Dry Grassland (Rapid fine fuel spread vectors)</option>
                <option value="Dry Brush">Dry Brush & Chaparral (High surface caloric heat index)</option>
                <option value="Hardwood Forest">Hardwood Forest (Dense organic understory, slower ignition)</option>
                <option value="Urban/Residential">Urban/Residential (Interfacing structure fuels, electrical hazards)</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Real-Time calculated FWI Gauge, Gemini Optical Scan Outputs (Col: 5/12) */}
      <div className="lg:col-span-5 space-y-6" id="thermal-scanner-right">
        
        {/* Wildfire Index Calculator Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden" id="fosberg-index-panel">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#ea580c]/5 rounded-full blur-3xl pointer-events-none" />
          
          <span className="text-[10px] font-bold font-mono tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-900/50 px-2.5 py-1 rounded-md uppercase">Meteorological Weather Index</span>
          <h3 className="font-heading font-semibold text-sm text-slate-100 mt-3 mb-2 flex items-center gap-1.5">
            Fosberg Fire Weather Index (FWI)
            <span className="text-slate-500 cursor-help" title="Fosberg index tracks critical rate of spread. Combines wind drag factor with ambient fuel dryness.">
              <Info className="w-3.5 h-3.5" />
            </span>
          </h3>

          <div className="flex items-center gap-5 my-4" id="fwi-numerical-display">
            {/* Visual Circular Gauge with SVG drawing progress */}
            <div className="relative w-24 h-24 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="48" 
                  cy="48" 
                  r="38" 
                  stroke="#1e293b" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="38" 
                  stroke={fosbergIndex > 70 ? "#ef4444" : fosbergIndex > 45 ? "#f97316" : fosbergIndex > 20 ? "#f59e0b" : "#10b981"} 
                  strokeWidth="8" 
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={(1 - fosbergIndex / 100) * (2 * Math.PI * 38)}
                  strokeLinecap="round"
                  fill="transparent" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-mono font-bold text-slate-100">{fosbergIndex}</span>
                <span className="text-[9px] font-mono font-semibold text-slate-400">FWI</span>
              </div>
            </div>

            {/* Index textual analysis descriptors */}
            <div className="flex-1">
              <div className={`text-xs font-bold leading-normal uppercase ${fwiMeta.color}`}>
                {fwiMeta.label}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {fosbergIndex > 70 
                  ? "Drought severity index and high winds will push wildfires to jump safety perimeters instantly. High crowning potential."
                  : fosbergIndex > 45
                  ? "Surface combustibles dryout enables intense runs. Retain defensive barrier hydration zones."
                  : fosbergIndex > 20
                  ? "Average risk of wind-driven drift. Control sparks or localized fire activity thoroughly."
                  : "Fuels hold stable moisture levels. Low wildfire initiation threshold, safety clearances still apply."}
              </p>
            </div>
          </div>
        </div>

        {/* Gemini Threat Scanner Result outputs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl min-h-[350px] flex flex-col justify-between" id="scan-results-box">
          
          <AnimatePresence mode="wait">
            
            {/* Case: Scanning is in progress */}
            {scanning && (
              <motion.div 
                key="scanning-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center py-10"
              >
                <div className="relative w-14 h-14 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 border-t-orange-500 animate-spin" />
                  <Flame className="w-6 h-6 text-orange-400 absolute inset-0 m-auto animate-pulse" />
                </div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Running Hyper-Spectral Scan</h4>
                <p className="text-[11px] text-slate-400 mt-2 max-w-xs leading-relaxed">
                  Uplinking visual data to Gemini 3.5 Flash thermal signature network... Evaluating flame oxidation profiles, fuel index moisture models, and tactical evacuation routes.
                </p>
              </motion.div>
            )}

            {/* Case: Connection failure or scanning error occurred */}
            {scanError && (
              <motion.div 
                key="error-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 p-4 bg-red-950/30 border border-red-500/20 rounded-xl flex items-start gap-3 my-6"
              >
                <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-wide">Optical Acquisition Anomaly</h4>
                  <p className="text-[11px] text-red-200 mt-1 leading-relaxed">
                    {scanError}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Case: Core Analysis Results are loaded */}
            {scanResult && !scanning && (
              <motion.div 
                key="result-state"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Authoritative alert banner */}
                <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                  ["extreme", "critical", "high"].includes(String(scanResult.riskLevel).toLowerCase())
                    ? "bg-red-950/80 border-red-500/50 text-red-100" 
                    : "bg-emerald-950/80 border-emerald-500/50 text-emerald-100"
                }`}>
                  {["extreme", "critical", "high"].includes(String(scanResult.riskLevel).toLowerCase()) ? (
                    <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-mono font-bold tracking-widest opacity-80 uppercase">AI RISK ASSESSMENT</span>
                      <span className="text-[10px] font-mono font-bold text-orange-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {scanResult.confidence} Confidence
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold uppercase tracking-wide mt-1 leading-snug">
                      {scanResult.riskLevel} Level Threat
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed bg-black/30 p-2 rounded border border-slate-800/40">
                      <strong>Evacuation Advisor:</strong> {scanResult.evacuationRequirement}
                    </p>
                  </div>
                </div>

                {/* Sub classification metrics and model tags */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-1">Spread Probability</span>
                    <span className="font-mono font-semibold text-slate-200 capitalize">{scanResult.fireSpreadProbability}</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-1">Expected Fire Behavior</span>
                    <span className="font-sans text-slate-300 leading-normal block max-h-[85px] overflow-y-auto text-[11px]">
                      {scanResult.expectedBehavior}
                    </span>
                  </div>
                </div>

                {/* Detailed Narrative Summary */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase mb-1">
                    <FileText className="w-3.5 h-3.5 text-cyan-400" />
                    AI Incident Summary
                  </span>
                  <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-850 text-[11px] text-slate-350 leading-relaxed max-h-[140px] overflow-y-auto">
                    {scanResult.incidentSummary}
                  </div>
                </div>

                {/* List of critical factors */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase mb-1.5">
                    <AlertOctagon className="w-3.5 h-3.5 text-red-500" />
                    Critical Risk Factors
                  </span>
                  <ul className="space-y-1.5">
                    {scanResult.criticalFactors?.map((factor, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300 leading-normal">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0 mt-1.5 animate-pulse" />
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* List of recommended actions */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase mb-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Tactical Preparedness Actions
                  </span>
                  <ul className="space-y-1.5">
                    {scanResult.recommendedActions?.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300 leading-normal">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Demonstration watermark details */}
                {scanResult.simulation && (
                  <div className="text-[10px] text-slate-500 font-mono text-center flex items-center justify-center gap-1 py-1 border-t border-slate-800/40">
                    <Zap className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                    SIMULATED RESULTS (RUNNING IN DEMO MODE)
                  </div>
                )}
              </motion.div>
            )}

            {/* Case: Default initial screen overlay */}
            {!scanResult && !scanning && !scanError && (
              <motion.div 
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center py-12"
              >
                <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center mb-4 shadow">
                  <Flame className="w-5 h-5 text-orange-400/60 animate-pulse" />
                </div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Active Diagnosis Diagnostic Block</h4>
                <p className="text-[11px] text-slate-400 mt-2 max-w-xs leading-relaxed">
                  Await ingestion coordinates. Select a high-fidelity preset or upload an image, calibrate meteorology, then click <strong className="text-orange-400 font-semibold">'Initiate Gemini Fire Assessment'</strong> above.
                </p>
                <ChevronRight className="w-4 h-4 text-slate-600 mt-4 animate-bounce" />
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
