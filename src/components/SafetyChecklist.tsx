import React, { useState, useEffect } from "react";
import { EvacuationTask } from "../types";
import { 
  ClipboardCheck, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  Home, 
  Briefcase, 
  FlameKindling,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const DEFAULT_TASKS: EvacuationTask[] = [
  // Zone defensive space tasks
  { id: "task-1", category: "defense", title: "Clear Dry Leaves and Pine Needles", description: "Clear pine needles, dead leaves and debris from gutters, roofs, and within 5 feet of structures (Zone 0).", checked: false },
  { id: "task-2", category: "defense", title: "Defensive Zone Fuel Thinning", description: "Prune tree limbs up to 10 feet from ground level and space out bushes within 30 feet of your dwelling (Zone 1).", checked: false },
  { id: "task-3", category: "defense", title: "Lawn & Grass Hydration", description: "Keep lawns irrigated, weed-whacked down to 4 inches, and water green belts regularly during fire periods.", checked: false },
  
  // Evac go-bag lists
  { id: "task-4", category: "evac_kit", title: "Assemble Critical Medical Records", description: "Preserve scanned copies of birth certs, IDs, deeds, and a list of medical conditions in a heatproof packet.", checked: false },
  { id: "task-5", category: "evac_kit", title: "Pack Emergency Water & Rations", description: "Ensure 3 gallons of double-filtered water per person plus three days of high-calorie shelf-stable foods.", checked: false },
  { id: "task-6", category: "evac_kit", title: "Suppressant Gear/Supplies", description: "Store a spare particulate N95 respirator mask, heavy leather work gloves, and a robust battery flashlight.", checked: false },
  
  // Drills
  { id: "task-7", category: "drill", title: "Map Two Exit Escape Routes", description: "Physically walk the household and design two distinct exit roadways out of the community.", checked: false },
  { id: "task-8", category: "drill", title: "Fire Extinguisher Protocol Review", description: "Train family members on the P.A.S.S. method (Pull, Aim, Squeeze, Sweep) with an active pressure Class ABC unit.", checked: false },
  { id: "task-9", category: "drill", title: "Set Emergency Contact Nodes", description: "Designate an out-of-town relative as a shared contact checkpoint to coordinate location statuses.", checked: false }
];

export default function SafetyChecklist() {
  const [tasks, setTasks] = useState<EvacuationTask[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "defense" | "evac_kit" | "drill">("all");
  
  // New task form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCat, setNewCat] = useState<"defense" | "evac_kit" | "drill">("defense");

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("fire_defense_tasks");
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        setTasks(DEFAULT_TASKS);
      }
    } else {
      setTasks(DEFAULT_TASKS);
    }
  }, []);

  // Sync to local storage
  const saveTasks = (updatedTasks: EvacuationTask[]) => {
    setTasks(updatedTasks);
    localStorage.setItem("fire_defense_tasks", JSON.stringify(updatedTasks));
  };

  const handleToggle = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, checked: !t.checked } : t);
    saveTasks(updated);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: EvacuationTask = {
      id: "task-" + Date.now(),
      category: newCat,
      title: newTitle.trim(),
      description: newDesc.trim() || "User added custom contingency checkpoint.",
      checked: false
    };

    saveTasks([...tasks, newTask]);
    setNewTitle("");
    setNewDesc("");
  };

  const handleDeleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
  };

  const handleRestoreDefaults = () => {
    if (confirm("Reset current checklist tracking steps to recommended civil safety standards?")) {
      saveTasks(DEFAULT_TASKS);
    }
  };

  // Filter computations
  const filteredTasks = tasks.filter(t => activeTab === "all" || t.category === activeTab);
  const checkedCount = tasks.filter(t => t.checked).length;
  const progressRatio = tasks.length > 0 ? Math.round((checkedCount / tasks.length) * 100) : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative" id="safety-checklist-root">
      
      {/* Tracker metrics */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="font-heading font-semibold text-lg text-slate-100 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            Fire Action & Defensive Clearing Planner
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Establish defensible fuel breaks, go-bag preparedness checklists, and response protocols.
          </p>
        </div>

        <button
          onClick={handleRestoreDefaults}
          id="restore-checklist-btn"
          className="cursor-pointer flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700/60 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Standards
        </button>
      </div>

      {/* Progress tracker visualization */}
      <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800/40 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-center text-xs text-slate-300 font-medium mb-1.5">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Preparedness Completion Status
            </span>
            <span className="font-mono">{checkedCount} of {tasks.length} ({progressRatio}%)</span>
          </div>
          {/* Custom progress rail */}
          <div className="w-full bg-slate-850 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
            progressRatio > 80 
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" 
              : progressRatio > 40 
              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
              : "bg-red-500/10 text-red-400 border border-red-500/10"
          }`}>
            Risk Level: {progressRatio > 80 ? "HIGH SECURED" : progressRatio > 40 ? "MODERATE COHESIVE" : "UNPREPARED EXPOSURE"}
          </span>
        </div>
      </div>

      {/* Tabs list filter selection */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 mb-6">
        <button
          onClick={() => setActiveTab("all")}
          className={`cursor-pointer px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
            activeTab === "all" ? "bg-slate-800 text-slate-100 font-semibold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          All Checkpoints ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab("defense")}
          className={`cursor-pointer px-4 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
            activeTab === "defense" ? "bg-emerald-600 text-white font-semibold shadow-inner" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          Defensible Space (Zone 0-2)
        </button>
        <button
          onClick={() => setActiveTab("evac_kit")}
          className={`cursor-pointer px-4 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
            activeTab === "evac_kit" ? "bg-cyan-600 text-white font-semibold shadow-inner" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          Go-Bag Resources
        </button>
        <button
          onClick={() => setActiveTab("drill")}
          className={`cursor-pointer px-4 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
            activeTab === "drill" ? "bg-amber-600 text-white font-semibold shadow-inner" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <FlameKindling className="w-3.5 h-3.5" />
          Tactical Drills
        </button>
      </div>

      {/* Checkbox tasks collection */}
      <div className="space-y-2 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800" id="safety-checklist-scroller">
        <AnimatePresence initial={false}>
          {filteredTasks.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8 text-slate-500 text-xs text-semibold"
            >
              No checkpoints loaded for this filter category. Use the Form below to append your custom ones.
            </motion.div>
          ) : (
            filteredTasks.map(task => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                onClick={() => handleToggle(task.id)}
                className={`group p-3.5 bg-slate-950/40 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  task.checked 
                    ? "border-emerald-500/30 bg-emerald-950/2" 
                    : "border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/70"
                }`}
              >
                {/* Visual Checkbox element */}
                <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  task.checked 
                    ? "bg-emerald-500 border-emerald-500 text-slate-950 font-bold" 
                    : "border-slate-700"
                }`}>
                  {task.checked && (
                    <svg className="w-3 h-3 stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>

                {/* Task textual information */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-xs font-semibold tracking-wide ${
                      task.checked ? "text-slate-400 line-through" : "text-slate-200"
                    }`}>
                      {task.title}
                    </h4>
                    <span className={`text-[9px] font-mono font-medium uppercase px-2 py-0.5 rounded ${
                      task.category === "defense" 
                        ? "bg-emerald-500/10 text-emerald-400" 
                        : task.category === "evac_kit" 
                        ? "bg-cyan-500/10 text-cyan-400" 
                        : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {task.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {/* Remove button */}
                <button
                  onClick={(e) => handleDeleteTask(task.id, e)}
                  title="Remove item"
                  className="cursor-pointer opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-slate-800 text-slate-500 hover:text-red-400 transition-all shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Append custom new goal safety task Form */}
      <form onSubmit={handleAddTask} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80" id="safety-checklist-append-form">
        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase mb-3">
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          Add Custom Safety Directive
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <input 
            type="text"
            required
            placeholder="Directive Heading (e.g. Test Smoke Alarms)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-emerald-500 text-xs text-slate-200 outline-none transition-colors"
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 outline-none"
          >
            <option value="defense">Defensible Clearing</option>
            <option value="evac_kit">Emergency Go-Bag</option>
            <option value="drill">Household Drill Plan</option>
          </select>
        </div>
        <div className="flex gap-2 items-center">
          <input 
            type="text"
            placeholder="Add descriptive instructions (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-emerald-500 text-xs text-slate-200 outline-none transition-colors"
          />
          <button
            type="submit"
            id="checklist-submit-btn"
            className="cursor-pointer px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs tracking-wide uppercase shadow-lg shadow-emerald-900/10 transition-colors shrink-0"
          >
            Append Task
          </button>
        </div>
      </form>

    </div>
  );
}
