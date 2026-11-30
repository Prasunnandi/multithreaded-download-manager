import React, { useState, useEffect } from 'react';
import {
  Zap,
  Gauge,
  Clock,
  Activity,
  Wifi,
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  Layers,
  Flame,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function SpeedometerGauge({
  currentSpeed = 78.4,
  peakSpeed = 104.2,
  avgSpeed = 64.9,
  maxGaugeSpeed = 120,
  downloadedBytes = 3840000000,
  totalBytes = 5200000000,
  activeThreads = 16,
  totalThreads = 16,
  fileName = 'qwen-2.5-7b-instruct.bin',
  isSimulated = true
}) {
  const [speed, setSpeed] = useState(currentSpeed);
  const [history, setHistory] = useState([62, 65, 71, 74, 72, 80, 84, 82, 78, 81, 79, 85]);
  const [turboMode, setTurboMode] = useState(false);

  // Dynamic simulation oscillation if simulated
  useEffect(() => {
    if (!isSimulated) return;
    const interval = setInterval(() => {
      setSpeed((prev) => {
        const jitter = (Math.random() - 0.48) * 6;
        const target = turboMode ? 115 : 78;
        const next = Math.max(10, Math.min(maxGaugeSpeed, prev + jitter + (target - prev) * 0.15));
        const rounded = parseFloat(next.toFixed(1));
        setHistory((h) => [...h.slice(-15), rounded]);
        return rounded;
      });
    }, 800);
    return () => clearInterval(interval);
  }, [isSimulated, turboMode, maxGaugeSpeed]);

  // Calculations
  const speedRatio = Math.min(1, Math.max(0, speed / maxGaugeSpeed));
  // Needle angle from -120 deg to +120 deg (total 240 deg sweep)
  const needleAngle = -120 + speedRatio * 240;

  // ETA Calculation
  const remainingBytes = Math.max(0, totalBytes - downloadedBytes);
  const bytesPerSec = speed * 1024 * 1024;
  const etaSeconds = bytesPerSec > 0 ? Math.ceil(remainingBytes / bytesPerSec) : 0;

  const formatEta = (secs) => {
    if (secs <= 0) return 'Complete';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  const formatBytes = (bytes) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(2)} GB`;
  };

  const progressPct = ((downloadedBytes / totalBytes) * 100).toFixed(1);

  // SVG arc parameters
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const arcSweep = 240 / 360; // 240 degrees
  const strokeDasharray = `${circumference * arcSweep} ${circumference}`;
  const strokeDashoffset = circumference * arcSweep * (1 - speedRatio);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Gauge className="h-4 w-4" />
            Parallel Throughput Engine
          </div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Network Bandwidth Speedometer
          </h3>
          <p className="text-xs text-slate-400 truncate max-w-sm">
            Target Asset: <span className="font-mono text-slate-200">{fileName}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTurboMode(!turboMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              turboMode
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{turboMode ? '10GbE Turbo: ON' : 'Enable Turbo'}</span>
          </button>
        </div>
      </div>

      {/* Main Speedometer Radial Arc and Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Radial Speedometer Gauge */}
        <div className="md:col-span-6 flex flex-col items-center justify-center relative">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-[210deg]" viewBox="0 0 200 200">
              {/* Background Arc Track */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#1E293B"
                strokeWidth="14"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={`${circumference * arcSweep} ${circumference}`}
              />

              {/* Active Gradient Speed Arc */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="url(#speedGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={`${circumference * arcSweep} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />

              <defs>
                <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="60%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
            </svg>

            {/* Needle Pivot Indicator */}
            <div
              className="absolute w-1 h-20 bg-gradient-to-t from-cyan-400 to-white rounded-full origin-bottom shadow-lg transition-transform duration-500 ease-out"
              style={{
                bottom: '50%',
                left: 'calc(50% - 2px)',
                transform: `rotate(${needleAngle}deg)`,
              }}
            />
            <div className="absolute w-4 h-4 rounded-full bg-white shadow-md border-2 border-cyan-500 z-10" />

            {/* Center Digital Speed Readout */}
            <div className="absolute flex flex-col items-center text-center mt-12 pointer-events-none">
              <span className="font-mono text-3xl font-black text-white tracking-tight">
                {speed.toFixed(1)}
              </span>
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                MB / SEC
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between w-full max-w-[220px] text-[11px] font-mono text-slate-500 -mt-2">
            <span>0 MB/s</span>
            <span>{maxGaugeSpeed / 2} MB/s</span>
            <span>{maxGaugeSpeed} MB/s</span>
          </div>
        </div>

        {/* Speed Stats & Progress Metrics */}
        <div className="md:col-span-6 space-y-4">
          {/* Real-time ETA Card */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-500">
                  Estimated Time Remaining (ETA)
                </div>
                <div className="font-mono font-black text-lg text-white">
                  {formatEta(etaSeconds)}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-500">Progress</div>
              <div className="font-mono font-bold text-emerald-400 text-sm">
                {progressPct}%
              </div>
            </div>
          </div>

          {/* Download Size Bar */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Bytes Transferred</span>
              <span className="font-mono font-bold text-slate-200">
                {formatBytes(downloadedBytes)} / {formatBytes(totalBytes)}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Throughput Stats Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-500 font-bold">Peak Speed</div>
              <div className="font-mono font-bold text-sm text-cyan-300">
                {peakSpeed} MB/s
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-500 font-bold">Session Avg</div>
              <div className="font-mono font-bold text-sm text-indigo-300">
                {avgSpeed} MB/s
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-500 font-bold">Threads Saturated</div>
              <div className="font-mono font-bold text-sm text-emerald-400">
                {activeThreads} / {totalThreads}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Bandwidth Sparkline & Thread Channels */}
      <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400" />
          <span>Live Bandwidth Stability:</span>
          <div className="flex items-end gap-1 h-4">
            {history.map((val, idx) => {
              const h = Math.max(3, Math.min(16, (val / maxGaugeSpeed) * 16));
              return (
                <div
                  key={idx}
                  className="w-1.5 bg-cyan-500/80 rounded-t-sm transition-all duration-300"
                  style={{ height: `${h}px` }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-indigo-400" />
            TCP Range Slicing: Active
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Packet Loss
          </span>
        </div>
      </div>
    </div>
  );
}
