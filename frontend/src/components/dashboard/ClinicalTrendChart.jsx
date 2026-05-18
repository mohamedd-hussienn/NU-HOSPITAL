import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function ClinicalTrendChart({ appointments = [], prescriptions = [], labRequests = [] }) {
  const data = [
    { name: "Appointments", value: appointments.length },
    { name: "Prescriptions", value: prescriptions.length },
    { name: "Diagnostics", value: labRequests.length }
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="careGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#1686d9" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#1686d9" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#dbeafe" }} />
          <Area type="monotone" dataKey="value" stroke="#1686d9" fill="url(#careGradient)" strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
