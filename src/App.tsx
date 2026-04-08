import React from "react";
import logo from "./logo.svg";

function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
      <div className="p-8 bg-slate-800 border-2 border-yellow-500 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-black tracking-tighter text-yellow-500 uppercase">
          Exoskeleton AI Control
        </h1>
        <p className="mt-2 text-slate-400 font-mono">Status: System Online</p>
        <button className="mt-6 px-6 py-2 bg-yellow-500 text-black font-bold rounded hover:bg-yellow-400 transition-colors">
          Initialize Link
        </button>
      </div>
    </div>
  );
}

export default App;
