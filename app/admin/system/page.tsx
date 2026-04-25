import { Activity, Server, Database, Bot, Cpu, Wifi, AlertTriangle, CheckCircle } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const systemMetrics = Array.from({ length: 24 }, (_, i) => ({
  time: `${i}:00`,
  cpu: Math.round(20 + Math.random() * 40),
  memory: Math.round(45 + Math.random() * 25),
  apiRequests: Math.round(800 + Math.random() * 1200),
}));

const services = [
  { name: "API Server", status: "operational", uptime: "99.98%", latency: "42ms" },
  { name: "AI Service (OpenAI)", status: "operational", uptime: "99.95%", latency: "280ms" },
  { name: "Firestore DB", status: "operational", uptime: "99.99%", latency: "18ms" },
  { name: "Auth Service", status: "operational", uptime: "99.99%", latency: "31ms" },
  { name: "Review Scheduler", status: "operational", uptime: "99.92%", latency: "65ms" },
  { name: "Google Business API", status: "degraded", uptime: "98.20%", latency: "890ms" },
  { name: "Email Notifications", status: "operational", uptime: "99.95%", latency: "112ms" },
  { name: "Analytics Pipeline", status: "operational", uptime: "99.90%", latency: "95ms" },
];

export default function AdminSystemPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">System Monitor</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time platform health and performance</p>
        </div>
        <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-sm font-semibold">7/8 Operational</span>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "CPU Usage", value: "38%", status: "normal", icon: Cpu, color: "text-blue-400" },
          { label: "Memory", value: "62%", status: "normal", icon: Server, color: "text-purple-400" },
          { label: "DB Connections", value: "284/500", status: "normal", icon: Database, color: "text-green-400" },
          { label: "AI Requests/hr", value: "3,421", status: "normal", icon: Bot, color: "text-yellow-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <Icon className={`w-5 h-5 ${color}`} />
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
            <p className="text-white font-black text-xl">{value}</p>
            <p className="text-gray-400 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-white font-bold mb-5">24-Hour System Metrics</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={systemMetrics.slice(-12)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "12px", color: "#fff" }} />
            <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
            <Line type="monotone" dataKey="memory" stroke="#7c3aed" strokeWidth={2} dot={false} name="Memory %" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Services status */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-bold">Service Status</h3>
        </div>
        <div className="divide-y divide-gray-800/50">
          {services.map((service) => (
            <div key={service.name} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${
                  service.status === "operational" ? "bg-green-400" : "bg-yellow-400 animate-pulse"
                }`} />
                <div>
                  <p className="text-gray-200 font-medium text-sm">{service.name}</p>
                  {service.status === "degraded" && (
                    <p className="text-yellow-400 text-xs flex items-center gap-1 mt-0.5">
                      <AlertTriangle className="w-3 h-3" /> High latency detected
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <div className="text-right">
                  <p className="text-gray-400">Uptime</p>
                  <p className="text-gray-200 font-semibold">{service.uptime}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400">Latency</p>
                  <p className={`font-semibold ${
                    parseInt(service.latency) > 500 ? "text-yellow-400" : "text-gray-200"
                  }`}>{service.latency}</p>
                </div>
                <div className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  service.status === "operational"
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                }`}>
                  {service.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API usage */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-white font-bold mb-4">API Usage Today</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "OpenAI Tokens", value: "2.8M", limit: "10M", pct: 28 },
            { label: "Google API Calls", value: "45,210", limit: "100k", pct: 45 },
            { label: "Auth Requests", value: "12,840", limit: "50k", pct: 26 },
            { label: "DB Reads", value: "892k", limit: "5M", pct: 18 },
          ].map(({ label, value, limit, pct }) => (
            <div key={label}>
              <p className="text-gray-400 text-xs mb-1">{label}</p>
              <p className="text-white font-bold text-lg">{value}</p>
              <p className="text-gray-600 text-xs mb-2">of {limit}</p>
              <div className="w-full bg-gray-800 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${pct > 80 ? "bg-red-500" : pct > 60 ? "bg-yellow-500" : "bg-blue-500"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
