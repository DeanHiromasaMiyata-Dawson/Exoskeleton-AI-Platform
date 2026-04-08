import React from "react";
import {
  ShieldAlert,
  Target,
  HeartPulse,
  Activity,
  BrainCircuit,
  Bell,
  UserCircle,
  CheckCircle,
  TriangleAlert,
  Zap,
  ArrowUpRight,
} from "lucide-react";

// --- SUB-COMPONENTS ---

const WorkerRow: React.FC<{
  name: string;
  hr: number;
  stress: number;
  risk: number;
  status: "NORMAL" | "CAUTION" | "ALERT";
}> = ({ name, hr, stress, risk, status }) => {
  const colors = {
    NORMAL: "border-emerald-100 bg-emerald-50/30 text-emerald-600",
    CAUTION: "border-amber-100 bg-amber-50/30 text-amber-600",
    ALERT: "border-rose-100 bg-rose-50/30 text-rose-600",
  };
  return (
    <div
      className={`p-4 mb-3 border-2 rounded-2xl transition-all hover:shadow-md bg-white ${colors[status].split(" ")[0]}`}
    >
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold text-slate-800">{name}</span>
        <span
          className={`text-[10px] font-black px-2 py-0.5 rounded border border-current ${colors[status]}`}
        >
          {status}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["HR", hr],
          ["Stress", stress],
          ["Risk", risk],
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
  <div className={`p-6 mb-4 border-2 rounded-3xl ${color}`}>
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

function App() {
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
          {/* COLUMN 1 */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <UserCircle className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                Worker Status
              </h2>
            </div>
            <WorkerRow
              name="Worker A"
              hr={72}
              stress={3.2}
              risk={2}
              status="NORMAL"
            />
            <WorkerRow
              name="Worker B"
              hr={88}
              stress={6.8}
              risk={6}
              status="CAUTION"
            />
            <WorkerRow
              name="Worker C"
              hr={68}
              stress={2.9}
              risk={3}
              status="NORMAL"
            />
            <WorkerRow
              name="Worker D"
              hr={95}
              stress={8.5}
              risk={8}
              status="ALERT"
            />
            <WorkerRow
              name="Worker E"
              hr={70}
              stress={3.0}
              risk={2}
              status="NORMAL"
            />
          </section>

          {/* COLUMN 2 */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <HeartPulse className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                Physiological
              </h2>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl text-center mb-6 font-bold text-slate-600 border border-slate-100">
              Worker D{" "}
              <span className="text-slate-400 font-medium ml-2">
                Currently Monitored
              </span>
            </div>
            <PhysiologicalCard
              icon={<HeartPulse className="text-rose-500" />}
              label="Heart Rate"
              value="95"
              unit="bpm"
              color="bg-rose-50/50 border-rose-100"
            />
            <PhysiologicalCard
              icon={<Activity className="text-indigo-500" />}
              label="Stress Index"
              value="8.5"
              unit="out of 10"
              color="bg-indigo-50/50 border-indigo-100"
            />
            <PhysiologicalCard
              icon={<Zap className="text-amber-500" />}
              label="Fatigue Level"
              value="High"
              unit="current state"
              color="bg-amber-50/50 border-amber-100"
            />
          </section>

          {/* COLUMN 3 */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <BrainCircuit className="text-blue-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">
                AI Prediction
              </h2>
            </div>
            <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 mb-8">
              <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Risk Score
                </span>
                <span className="text-6xl font-black text-rose-600">
                  8<span className="text-2xl text-slate-300">/10</span>
                </span>
              </div>
              <div className="h-4 bg-slate-200 rounded-full overflow-hidden flex gap-1">
                <div className="h-full bg-emerald-400 w-1/3"></div>
                <div className="h-full bg-amber-400 w-1/3"></div>
                <div className="h-full bg-rose-500 w-1/3"></div>
              </div>
              <div className="flex justify-between text-[8px] font-black text-slate-400 mt-3 uppercase tracking-widest">
                <span>Low</span>
                <span>Moderate</span>
                <span>High</span>
              </div>
            </div>
            <div className="p-6 border-2 border-slate-50 rounded-[2rem]">
              <h3 className="font-bold text-slate-800 mb-6 flex justify-between items-center">
                24-Hour Trend{" "}
                <ArrowUpRight size={16} className="text-rose-500" />
              </h3>
              <div className="h-32 flex items-end gap-1.5 px-1">
                {[30, 45, 35, 55, 65, 90, 80, 70, 85].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className={`flex-1 rounded-t-lg transition-all ${h > 75 ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]" : h > 50 ? "bg-amber-400" : "bg-emerald-400"}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* COLUMN 4 */}
          <section className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-8 px-2">
              <Bell className="text-orange-600" size={28} />
              <h2 className="text-xl font-black text-slate-800">Feedback</h2>
            </div>
            <FeedbackItem
              worker="Worker D"
              level="HIGH"
              msg="Elevated stress levels detected. Immediate 15-minute break recommended."
              note="Supervisor notified"
            />
            <FeedbackItem
              worker="Worker B"
              level="MEDIUM"
              msg="Heart rate trending upward. Continue monitoring for 30 minutes."
              note="Auto-monitoring active"
            />
            <FeedbackItem
              worker="All Workers"
              level="LOW"
              msg="Scheduled ergonomic assessment in 2 hours. Prepare workstations."
              note="Team notification sent"
            />

            <button className="w-full mt-4 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 group">
              View All Recommendations{" "}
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

export default App;
