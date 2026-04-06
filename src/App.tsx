import { useState, useEffect, useMemo } from 'react';
import { 
  Thermometer, 
  Wind, 
  Activity, 
  AlertTriangle, 
  ShieldCheck, 
  Zap, 
  Ruler,
  Loader2,
  Moon,
  Sun,
  Database,
  CheckCircle2,
  XCircle,
  DatabaseZap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ref, onValue, set, serverTimestamp } from 'firebase/database';
import { db } from './firebase';

// Utility for Tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SensorData {
  temperature: number;
  gas: number;
  distance: number;
  vibration: number;
  timestamp: string;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SensorData>({
    temperature: 25,
    gas: 100,
    distance: 15,
    vibration: 0,
    timestamp: new Date().toLocaleTimeString()
  });
  const [history, setHistory] = useState<SensorData[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [seedStatus, setSeedStatus] = useState<'idle' | 'seeding' | 'success' | 'error'>('idle');

  // --- TASK 4: FIREBASE INTEGRATION ---
  useEffect(() => {
    // Initial loading delay
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);

    // // Real-time sensor data from Firebase
    const sensorRef = ref(db, 'sensors'); // Assuming 'sensors' is the root node
    const unsubscribe = onValue(sensorRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setIsFirebaseConnected(true);
        const newData: SensorData = {
          temperature: val.temperature ?? 25,
          gas: val.gas ?? 100,
          distance: val.distance ?? 15,
          vibration: val.vibration ?? 0,
          timestamp: new Date().toLocaleTimeString()
        };
        setData(newData);
        setHistory(prev => [...prev.slice(-19), newData]);
      } else {
        setIsFirebaseConnected(false);
      }
    }, (error) => {
      console.error("Firebase Error: ", error);
      setIsFirebaseConnected(false);
    });

    // Fallback simulation if Firebase is not connected or empty
    const interval = setInterval(() => {
      if (!isFirebaseConnected) {
        const newData: SensorData = {
          temperature: parseFloat((25 + Math.random() * 20).toFixed(1)), // 25-45
          gas: Math.floor(80 + Math.random() * 220), // 80-300
          distance: parseFloat((10 + Math.random() * 20).toFixed(1)), // 10-30
          vibration: Math.random() > 0.8 ? 1 : 0, // 0 or 1
          timestamp: new Date().toLocaleTimeString()
        };
        setData(newData);
        setHistory(prev => [...prev.slice(-19), newData]);
      }
    }, 2000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      unsubscribe();
    };
  }, [isFirebaseConnected]);

  // --- TEST CONNECTION FUNCTION ---
  const testConnection = async () => {
    setTestStatus('testing');
    try {
      // Attempt to write a test timestamp to Firebase
      await set(ref(db, 'connection_test'), {
        last_test: serverTimestamp(),
        status: 'online'
      });
      setTestStatus('success');
      setTimeout(() => setTestStatus('idle'), 3000);
    } catch (error) {
      console.error("Connection Test Failed:", error);
      setTestStatus('error');
      setTimeout(() => setTestStatus('idle'), 3000);
    }
  };

  // --- SEED DATA FUNCTION ---
  const seedData = async () => {
    setSeedStatus('seeding');
    try {
      // Write sample data to the 'sensors' node
      await set(ref(db, 'sensors'), {
        temperature: 28,
        gas: 150,
        distance: 12,
        vibration: 0
      });
      setSeedStatus('success');
      setTimeout(() => setSeedStatus('idle'), 3000);
    } catch (error) {
      console.error("Seeding Failed:", error);
      setSeedStatus('error');
      setTimeout(() => setSeedStatus('idle'), 3000);
    }
  };

  // --- TASK 2: ALERT LOGIC ---
  const isAlert = useMemo(() => {
    return (
      data.temperature > 40 ||
      data.gas > 200 ||
      data.distance > 25 ||
      data.vibration === 1
    );
  }, [data]);

  // Chart Data
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      }
    },
    scales: {
      x: { display: false },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgba(255, 255, 255, 0.5)', font: { size: 10 } }
      }
    }
  };

  const tempChartData = {
    labels: history.map(h => h.timestamp),
    datasets: [{
      label: 'Temperature',
      data: history.map(h => h.temperature),
      borderColor: '#f87171',
      backgroundColor: 'rgba(248, 113, 113, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0
    }]
  };

  const gasChartData = {
    labels: history.map(h => h.timestamp),
    datasets: [{
      label: 'Gas Level',
      data: history.map(h => h.gas),
      borderColor: '#fbbf24',
      backgroundColor: 'rgba(251, 191, 36, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0
    }]
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-indigo-500" />
        </motion.div>
        <p className="text-indigo-300 font-medium tracking-widest animate-pulse">
          INITIALIZING SYSTEM...
        </p>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen p-4 md:p-8 transition-colors duration-500",
      isAlert ? "bg-red-950/20" : ""
    )}>
      {/* --- TASK 2: WARNING BANNER --- */}
      <AnimatePresence>
        {isAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-600 text-white text-center py-2 mb-6 rounded-lg font-bold flex items-center justify-center gap-2 alert-glow"
          >
            <AlertTriangle className="w-5 h-5 blink" />
            <span>⚠ STRUCTURAL RISK DETECTED</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-400">
            Smart Bridge Structural Health Monitoring Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time sensor network analysis and safety monitoring
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={seedData}
            disabled={seedStatus === 'seeding'}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full glass transition-all duration-300",
              seedStatus === 'success' ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/50" : 
              seedStatus === 'error' ? "bg-red-500/20 text-red-400 border-red-500/50" : 
              "hover:bg-white/20"
            )}
            title="Seed sample data to Firebase"
          >
            {seedStatus === 'seeding' ? <Loader2 className="w-4 h-4 animate-spin" /> : 
             seedStatus === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
             seedStatus === 'error' ? <XCircle className="w-4 h-4" /> :
             <DatabaseZap className="w-4 h-4" />}
            <span className="text-sm font-bold">
              {seedStatus === 'seeding' ? "Seeding..." : 
               seedStatus === 'success' ? "Data Seeded!" : 
               seedStatus === 'error' ? "Failed" : 
               "Seed Data"}
            </span>
          </button>
          <button 
            onClick={testConnection}
            disabled={testStatus === 'testing'}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full glass transition-all duration-300",
              testStatus === 'success' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50" : 
              testStatus === 'error' ? "bg-red-500/20 text-red-400 border-red-500/50" : 
              "hover:bg-white/20"
            )}
          >
            {testStatus === 'testing' ? <Loader2 className="w-4 h-4 animate-spin" /> : 
             testStatus === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
             testStatus === 'error' ? <XCircle className="w-4 h-4" /> :
             <Database className="w-4 h-4" />}
            <span className="text-sm font-bold">
              {testStatus === 'testing' ? "Testing..." : 
               testStatus === 'success' ? "Connected!" : 
               testStatus === 'error' ? "Failed" : 
               "Test Connection"}
            </span>
          </button>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 glass rounded-full hover:bg-white/20 transition-colors"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div className={cn(
            "px-4 py-2 rounded-full flex items-center gap-2 font-bold",
            isAlert ? "bg-red-500/20 text-red-400 border border-red-500/50 blink" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50"
          )}>
            {isAlert ? <AlertTriangle className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            {isAlert ? "SYSTEM ALERT" : "SYSTEM SAFE"}
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Temperature Card */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Thermometer className="w-6 h-6 text-red-400" />
            </div>
            <span className="text-xs font-mono text-slate-500">DHT11</span>
          </div>
          <div>
            <h3 className="text-slate-400 text-sm font-medium">Temperature</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={cn(
                "text-4xl font-bold transition-colors duration-300",
                data.temperature > 40 ? "text-red-400" : "text-white"
              )}>
                {data.temperature}
              </span>
              <span className="text-slate-400 text-xl">°C</span>
            </div>
            <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={cn(
                  "h-full rounded-full",
                  data.temperature > 40 ? "bg-red-500" : "bg-emerald-500"
                )}
                initial={{ width: 0 }}
                animate={{ width: `${(data.temperature / 50) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* Gas Level Card */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-500/20 rounded-lg">
              <Wind className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-xs font-mono text-slate-500">MQ-2</span>
          </div>
          <div>
            <h3 className="text-slate-400 text-sm font-medium">Gas Level</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={cn(
                "text-4xl font-bold transition-colors duration-300",
                data.gas > 200 ? "text-amber-400" : "text-white"
              )}>
                {data.gas}
              </span>
              <span className="text-slate-400 text-sm uppercase tracking-wider">ppm</span>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                data.gas > 200 ? "bg-amber-500 blink" : "bg-emerald-500"
              )} />
              <span className="text-xs text-slate-500">
                {data.gas > 200 ? "Warning: High Concentration" : "Normal Levels"}
              </span>
            </div>
          </div>
        </div>

        {/* Distance Card */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Ruler className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-xs font-mono text-slate-500">Ultrasonic</span>
          </div>
          <div>
            <h3 className="text-slate-400 text-sm font-medium">Crack Detection</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={cn(
                "text-4xl font-bold transition-colors duration-300",
                data.distance > 25 ? "text-red-400" : "text-white"
              )}>
                {data.distance}
              </span>
              <span className="text-slate-400 text-xl">cm</span>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              {data.distance > 25 ? "Abnormal displacement detected" : "Structural integrity stable"}
            </p>
          </div>
        </div>

        {/* Vibration Card */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <span className="text-xs font-mono text-slate-500">SW-420</span>
          </div>
          <div>
            <h3 className="text-slate-400 text-sm font-medium">Vibration Status</h3>
            <div className="flex items-center gap-3 mt-2">
              <span className={cn(
                "text-2xl font-bold px-4 py-1 rounded-lg",
                data.vibration === 1 ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"
              )}>
                {data.vibration === 1 ? "HIGH" : "LOW"}
              </span>
              {data.vibration === 1 && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                </motion.div>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-4">
              {data.vibration === 1 ? "Seismic activity detected" : "No significant vibration"}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-300 font-medium flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-red-400" />
              Temperature History
            </h3>
          </div>
          <div className="h-[220px]">
            <Line data={tempChartData} options={chartOptions} />
          </div>
        </div>
        <div className="glass-card h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-300 font-medium flex items-center gap-2">
              <Wind className="w-4 h-4 text-amber-400" />
              Gas Level History
            </h3>
          </div>
          <div className="h-[220px]">
            <Line data={gasChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
        <p>Developed using Arduino, ESP8266 & Firebase</p>
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isFirebaseConnected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
            )} />
            {isFirebaseConnected ? "Live Firebase Connection" : "Simulated Data (Waiting for Firebase)"}
          </span>
          <span>© 2026 Smart Bridge Systems</span>
        </div>
      </footer>
    </div>
  );
}
