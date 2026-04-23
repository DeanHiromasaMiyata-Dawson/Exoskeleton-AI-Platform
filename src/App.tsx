import React, { useState } from "react";
import {
  ShieldAlert,
  Target,
  Activity,
  BrainCircuit,
  Bell,
  UserCircle,
  CheckCircle,
  TriangleAlert,
  Zap,
  ArrowUpRight,
  Waves, // Good for BVP signals
  ZapIcon, // Good for EDA/GSR
} from "lucide-react";

// --- TYPES ---

type WorkerStatus = "NORMAL" | "CAUTION" | "ALERT";

interface Worker {
  id: string;
  name: string;
  pulse: number;
  bvp: number;
  eda: number;
  frustration: number;
  mental: number;
  status: WorkerStatus;
  trendFrustration: number[];
  trendMental: number[];
}

// --- MOCK DATA (Simulating your "Clean 15" analysis) ---

const WORKER_DATA: Worker[] = [
  {
    id: "A",
    name: "Worker A",
    pulse: 72,
    bvp: 45.2,
    eda: 0.85,
    frustration: 2,
    mental: 3,
    status: "NORMAL",
    trendFrustration: [20, 25, 22, 30, 28, 25, 22, 20],
    trendMental: [30, 35, 40, 38, 35, 32, 30, 28],
  },
  {
    id: "B",
    name: "Worker B",
    pulse: 88,
    bvp: 120.5,
    eda: 4.2,
    frustration: 6,
    mental: 5,
    status: "CAUTION",
    trendFrustration: [40, 50, 65, 70, 60, 55, 50, 45],
    trendMental: [40, 45, 55, 60, 58, 55, 50, 48],
  },
  {
    id: "C",
    name: "Worker C",
    pulse: 68,
    bvp: 38.9,
    eda: 0.52,
    frustration: 2,
    mental: 2,
    status: "NORMAL",
    trendFrustration: [15, 20, 18, 22, 20, 18, 15, 15],
    trendMental: [20, 22, 25, 24, 22, 20, 18, 18],
  },
  {
    id: "D",
    name: "Worker D",
    pulse: 95,
    bvp: 145.2,
    eda: 8.45,
    frustration: 9,
    mental: 8,
    status: "ALERT",
    trendFrustration: [40, 55, 70, 85, 95, 90, 80, 85],
    trendMental: [50, 60, 75, 80, 85, 80, 75, 78],
  },
  {
    id: "E",
    name: "Worker E",
    pulse: 70,
    bvp: 42.1,
    eda: 1.12,
    frustration: 3,
    mental: 3,
    status: "NORMAL",
    trendFrustration: [25, 30, 28, 35, 32, 30, 28, 25],
    trendMental: [30, 32, 35, 38, 35, 32, 30, 30],
  },
];

// --- SUB-COMPONENTS ---

const WorkerRow: React.FC<{
  worker: Worker;
  isSelected: boolean;
  onClick: () => void;
}> = ({ worker, isSelected, onClick }) => {
  const colors = {
    NORMAL: "border-emerald-100 bg-emerald-50/30 text-emerald-600",
    CAUTION: "border-amber-100 bg-amber-50/30 text-amber-600",
    ALERT: "border-rose-100 bg-rose-50/30 text-rose-600",
  };

  return (
    <div
      onClick={onClick}
      className={`p-4 mb-3 border-2 rounded-2xl transition-all cursor-pointer hover:shadow-md bg-white 
        ${isSelected ? "border-blue-500 shadow-lg scale-[1.02]" : colors[worker.status].split(" ")[0]}`}
    >
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold text-slate-800">{worker.name}</span>
        <span
          className={`text-[10px] font-black px-2 py-0.5 rounded border border-current ${colors[worker.status]}`}
        >
          {worker.status}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Pulse", worker.pulse],
          ["BVP", worker.bvp],
          ["EDA", worker.eda.toFixed(2)],
        ].map(([label, val]) => (
          <div key={label as string}>
            <div className="text-[10px] text-slate-400 font-bold uppercase">
              {label}
            </div>
            <div className="text-lg font-extrabold text-slate-800">{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PhysiologicalCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  color: string;
}> = ({ icon, label, value, unit, color }) => (
  <div
    className={`p-6 mb-4 border-2 rounded-3xl transition-all duration-300 ${color}`}
  >
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
      <span className="font-bold text-slate-600">{label}</span>
    </div>
    <div className="text-center">
      <div className="text-6xl font-black text-slate-900 leading-none">
        {value}
      </div>
      <div className="text-sm font-semibold text-slate-400 mt-2 uppercase tracking-wide">
        {unit}
      </div>
    </div>
  </div>
);

const FeedbackItem: React.FC<{
  worker: string;
  level: "HIGH" | "MEDIUM" | "LOW";
  msg: string;
  note: string;
}> = ({ worker, level, msg, note }) => {
  const levels = {
    HIGH: "bg-rose-500",
    MEDIUM: "bg-amber-500",
    LOW: "bg-blue-500",
  };
  return (
    <div className="relative pl-4 mb-6 border-l-4 border-slate-200">
      <div className="flex justify-between items-start mb-1">
        <span className="font-bold text-slate-800">{worker}</span>
        <span
          className={`text-[10px] text-white font-bold px-2 py-0.5 rounded ${levels[level]}`}
        >
          {level}
        </span>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed mb-2">{msg}</p>
      <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 italic">
        <CheckCircle size={12} /> {note}
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  // CHANGED: Defaulting to Worker A (index 0)
  const [selectedWorker, setSelectedWorker] = useState<Worker>(WORKER_DATA[0]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      <header className="bg-slate-950 text-white p-8 pb-40">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-blue-600 p-5 rounded-[2rem] text-white shadow-2xl shadow-blue-500/20">
              <ShieldAlert size={40} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight">
                Exoskeleton Safety Monitor
              </h1>
              <p className="text-slate-400 text-lg font-medium opacity-80">
                AI-Powered Psychosocial Risk Assessment
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-2xl border border-white/5">
            <div className="text-right">
              <div className="text-[10px] font-bold text-slate-500 uppercase">
                System Status
              </div>
              <div className="text-sm font-bold text-emerald-400">
                NOMINAL OPERATION
              </div>
            </div>
            <CheckCircle className="text-emerald-400" size={24} />
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 -mt-24">
        {/* TOP STATS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          {[
            [Target, "Workers", "5", "blue"],
            [CheckCircle, "Normal", "3", "green"],
            [TriangleAlert, "Caution", "1", "orange"],
            [ShieldAlert, "Alert", "1", "red"],
          ].map(([Icon, t, v, c]: any) => (
            <div
              key={t}
              className={`bg-white p-5 rounded-3xl border-2 flex items-center gap-4 shadow-sm border-${c}-100`}
            >
              <div className={`p-3 rounded-2xl bg-${c}-50 text-${c}-600`}>
                <Icon size={28} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {t}
                </p>
                <p className="text-3xl font-black text-slate-900">{v}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* COLUMN 1: WORKER LIST */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <UserCircle className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                Worker Status
              </h2>
            </div>
            {WORKER_DATA.map((w) => (
              <WorkerRow
                key={w.id}
                worker={w}
                isSelected={selectedWorker.id === w.id}
                onClick={() => setSelectedWorker(w)}
              />
            ))}
          </section>

          {/* COLUMN 2: PHYSIOLOGICAL FOCUS */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <Activity className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                Physiological
              </h2>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl text-center mb-6 font-bold text-slate-600 border border-slate-100 uppercase text-xs tracking-widest">
              {selectedWorker.name}{" "}
              <span className="text-slate-400 ml-2">Active Monitor</span>
            </div>
            <PhysiologicalCard
              icon={<Activity className="text-rose-500" />}
              label="Pulse Rate"
              value={selectedWorker.pulse.toString()}
              unit="bpm"
              color="bg-rose-50/50 border-rose-100"
            />
            <PhysiologicalCard
              icon={<Waves className="text-indigo-500" />}
              label="BVP Signal"
              value={selectedWorker.bvp.toString()}
              unit="mmHg"
              color="bg-indigo-50/50 border-indigo-100"
            />
            <PhysiologicalCard
              icon={<Zap className="text-emerald-500" />}
              label="EDA Response"
              value={selectedWorker.eda.toFixed(2)}
              unit="µS"
              color="bg-emerald-50/50 border-emerald-100"
            />
          </section>

          {/* COLUMN 3: AI PREDICTION */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <BrainCircuit className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                AI Prediction
              </h2>
            </div>

            <div className="p-6 bg-rose-50/30 rounded-[2rem] border border-rose-100 mb-4">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em]">
                  Frustration
                </span>
                <span className="text-4xl font-black text-rose-600">
                  {selectedWorker.frustration}
                  <span className="text-xl text-rose-300">/10</span>
                </span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-500"
                  style={{ width: `${selectedWorker.frustration * 10}%` }}
                ></div>
              </div>
            </div>

            <div className="p-6 bg-indigo-50/30 rounded-[2rem] border border-indigo-100 mb-8">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">
                  Mental Demand
                </span>
                <span className="text-4xl font-black text-indigo-600">
                  {selectedWorker.mental}
                  <span className="text-xl text-indigo-300">/10</span>
                </span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${selectedWorker.mental * 10}%` }}
                ></div>
              </div>
            </div>

            <div className="p-6 border-2 border-slate-50 rounded-[2rem]">
              <h3 className="font-bold text-slate-800 mb-6 text-sm">
                24-Hour Trends
              </h3>
              <div className="mb-6">
                <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">
                  Frustration
                </p>
                <div className="h-16 flex items-end gap-1.5 px-1">
                  {selectedWorker.trendFrustration.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-t-sm transition-all duration-500 ${h > 75 ? "bg-rose-500" : "bg-rose-300"}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">
                  Mental Demand
                </p>
                <div className="h-16 flex items-end gap-1.5 px-1">
                  {selectedWorker.trendMental.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-t-sm transition-all duration-500 ${h > 75 ? "bg-indigo-500" : "bg-indigo-300"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* COLUMN 4: FEEDBACK & LOGS */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <Bell className="text-orange-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">Feedback</h2>
            </div>
            <FeedbackItem
              worker={selectedWorker.name}
              level={
                selectedWorker.status === "ALERT"
                  ? "HIGH"
                  : selectedWorker.status === "CAUTION"
                    ? "MEDIUM"
                    : "LOW"
              }
              msg={
                selectedWorker.status === "ALERT"
                  ? "Critical frustration peak. Recommend immediate switch."
                  : "Worker states within acceptable safety bounds."
              }
              note="AI Assistant active"
            />
            <FeedbackItem
              worker="System"
              level="LOW"
              msg="Dataset synchronized with Cleaned-15 repository."
              note="Sync successful"
            />

            <button className="w-full mt-4 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 group">
              View Analytics{" "}
              <ArrowUpRight
                size={18}
                className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
              />
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
