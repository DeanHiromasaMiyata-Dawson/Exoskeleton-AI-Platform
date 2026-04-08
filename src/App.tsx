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
  AlertTriangle,
} from "lucide-react";

// A reusable component for the status summary cards in the main header
const HeaderKpiCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: string;
  color: "blue" | "green" | "orange" | "red";
}> = ({ icon, title, value, color }) => {
  // Tailwind color dynamic mapping
  const colors = {
    blue: "border-blue-500 text-blue-600 bg-blue-50",
    green: "border-emerald-500 text-emerald-600 bg-emerald-50",
    orange: "border-amber-500 text-amber-600 bg-amber-50",
    red: "border-rose-500 text-rose-600 bg-rose-50",
  };

  const selectedColor = colors[color];

  return (
    <div
      className={`flex items-center gap-4 p-4 border-2 rounded-2xl shadow-sm ${selectedColor}`}
    >
      <div className={`p-3 rounded-lg flex items-center justify-center`}>
        {icon}
      </div>
      <div>
        <div className="text-xs font-semibold tracking-wider uppercase text-slate-500">
          {title}
        </div>
        <div className="text-4xl font-extrabold text-slate-900 mt-1">
          {value}
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    // MAIN LAYOUT: Main background is light slate, Header has the dark navy color.
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900">
      {/* 1. DARK NAVY HEADER SECTION */}
      <header className="bg-slate-950 text-white p-8 pb-32">
        <div className="max-w-[1700px] mx-auto flex items-start justify-between">
          <div className="flex items-center gap-5">
            {/* The Main Logo Icon */}
            <div className="bg-blue-600 p-5 rounded-2xl text-white shadow-xl">
              <ShieldAlert size={36} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">
                Exoskeleton Safety Monitor
              </h1>
              <p className="mt-1 text-slate-400 text-lg">
                AI-Powered Real-Time Psychosocial Risk Assessment Dashboard
              </p>
            </div>
          </div>

          {/* Main User/Status Info placeholder (like where "Active Workers" might go in a final design) */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">
              SYSTEM STATUS: NOMINAL
            </span>
            <CheckCircle className="text-emerald-400" size={20} />
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA (Offset to overlap the navy header) */}
      <main className="max-w-[1700px] mx-auto px-8 -mt-24">
        {/* ROW 1: THE FOUR HEADER KPI CARDS (W, Check, Caution, Alert) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <HeaderKpiCard
            icon={<Target className="text-blue-700" size={32} />}
            title="Active Workers"
            value="5"
            color="blue"
          />
          <HeaderKpiCard
            icon={<CheckCircle className="text-emerald-700" size={32} />}
            title="Normal Status"
            value="3"
            color="green"
          />
          <HeaderKpiCard
            icon={<TriangleAlert className="text-amber-700" size={32} />}
            title="Caution"
            value="1"
            color="orange"
          />
          <HeaderKpiCard
            icon={<AlertTriangle className="text-rose-700" size={32} />}
            title="Alert Status"
            value="1"
            color="red"
          />
        </div>

        {/* ROW 2: THE FOUR MAIN COLUMNS (Grid setup) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* COLUMN 1: WORKER STATUS */}
          <div className="p-8 bg-white rounded-3xl shadow-xl border border-slate-100 min-h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-blue-600 rounded-lg text-white">
                <UserCircle size={24} />
              </div>
              <h2 className="text-2xl font-bold">Worker Status</h2>
            </div>
            <p className="text-slate-500 text-center mt-20">
              Column content goes here...
            </p>
          </div>

          {/* COLUMN 2: PHYSIOLOGICAL DATA */}
          <div className="p-8 bg-white rounded-3xl shadow-xl border border-slate-100 min-h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-blue-600 rounded-lg text-white">
                <HeartPulse size={24} />
              </div>
              <h2 className="text-2xl font-bold">Physiological Data</h2>
            </div>
            <p className="text-slate-500 text-center mt-20">
              Column content goes here...
            </p>
          </div>

          {/* COLUMN 3: AI PREDICTION */}
          <div className="p-8 bg-white rounded-3xl shadow-xl border border-slate-100 min-h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-blue-600 rounded-lg text-white">
                <BrainCircuit size={24} />
              </div>
              <h2 className="text-2xl font-bold">AI Prediction</h2>
            </div>
            <p className="text-slate-500 text-center mt-20">
              Column content goes here...
            </p>
          </div>

          {/* COLUMN 4: FEEDBACK */}
          <div className="p-8 bg-white rounded-3xl shadow-xl border border-slate-100 min-h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-orange-600 rounded-lg text-white">
                <Bell size={24} />
              </div>
              <h2 className="text-2xl font-bold">Feedback</h2>
            </div>
            <p className="text-slate-500 text-center mt-20">
              Column content goes here...
            </p>
          </div>
        </div>
      </main>

      <footer className="h-20 mt-20 text-center text-slate-400 text-sm">
        GA Tech VIP Project: Construction Exoskeleton AI Monitor
      </footer>
    </div>
  );
}

export default App;
