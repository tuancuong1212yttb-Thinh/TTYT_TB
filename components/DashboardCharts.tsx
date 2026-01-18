
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, Area, AreaChart, Line, TooltipProps, ComposedChart
} from 'recharts';
import { formatNumber } from '../utils';

// --- CONFIGURATION & STYLES ---

const COLORS = [
  '#3b82f6', // Blue 500
  '#a855f7', // Purple 500
  '#ef4444', // Red 500
  '#f59e0b', // Amber 500
  '#10b981', // Emerald 500
  '#64748b', // Slate 500
  '#ec4899', // Pink 500
  '#06b6d4', // Cyan 500
];

const STATUS_COLOR_MAP: Record<string, string> = {
  'Khỏi': '#10b981',
  'Đỡ': '#3b82f6',
  'Không thay đổi': '#ef4444',
  'Nặng hơn': '#f59e0b',
  'Ra viện': '#3b82f6',
  'Chuyển viện': '#f59e0b',
  'Xin ra viện': '#10b981',
  'Trốn viện': '#ef4444',
  'Tử vong': '#64748b',
  'BHYT': '#2563eb',
  'Miễn phí': '#f59e0b',
  'Viện phí': '#10b981'
};

interface ChartContainerProps {
  title: string;
  children: React.ReactNode;
  height?: number;
}

const ChartContainer: React.FC<ChartContainerProps> = ({ title, children, height = 400 }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col hover:shadow-md transition-all duration-300" style={{ height: `${height}px` }}>
    <h3 className="text-[12px] font-black text-slate-700 mb-8 uppercase tracking-[0.15em] flex items-center gap-3 border-l-4 border-blue-600 pl-4">
      {title}
    </h3>
    <div className="flex-1 w-full min-h-0 text-xs">
      {children}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: TooltipProps<any, any>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md p-4 border border-slate-100 shadow-2xl rounded-xl min-w-[200px] animate-in fade-in zoom-in-95 duration-200 z-[1000]">
        <p className="font-black text-slate-800 mb-2 text-[10px] break-words max-w-[250px]">{label || payload[0].name}</p>
        <div className="space-y-1.5 pt-1.5 border-t border-slate-50">
          {payload.map((p, i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color || p.fill }} />
                {p.name}:
              </span>
              <span className="font-black text-slate-800 text-[11px]">
                {typeof p.value === 'number' && (p.name.toLowerCase().includes('chi phí') || p.name.toLowerCase().includes('doanh thu'))
                  ? `${formatNumber(p.value)} đ` 
                  : formatNumber(p.value as number)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const DistributionDonutChart = ({ data, title, height = 350 }: { data: any[], title: string, height?: number }) => (
  <ChartContainer title={title} height={height}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie 
          data={data} 
          cx="35%" 
          cy="50%" 
          innerRadius={65} 
          outerRadius={95} 
          paddingAngle={4} 
          dataKey="value" 
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={STATUS_COLOR_MAP[entry.name] || COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          layout="vertical" 
          verticalAlign="middle" 
          align="right" 
          iconType="circle" 
          iconSize={10}
          wrapperStyle={{ paddingLeft: '20px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }}
        />
      </PieChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const CostByTimeLineChart = ({ data, title = "XU HƯỚNG CHI PHÍ & SỐ LƯỢT" }: { data: any[], title?: string }) => (
  <ChartContainer title={title} height={450}>
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
        <defs>
          <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis 
          dataKey="date" 
          tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
          tickLine={false} 
          axisLine={false} 
          dy={15} 
        />
        <YAxis 
          yAxisId="left" 
          tickFormatter={(val) => `${(val / 1000000).toFixed(0)}Tr`} 
          width={45} 
          tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          yAxisId="right" 
          orientation="right" 
          width={40} 
          tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
          tickLine={false} 
          axisLine={false} 
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }} />
        <Legend 
          verticalAlign="bottom" 
          align="center" 
          height={36} 
          iconType="circle" 
          iconSize={12}
          wrapperStyle={{ paddingTop: '30px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }} 
        />
        <Area 
          yAxisId="left" 
          type="monotone" 
          dataKey="totalCost" 
          name="Tổng chi phí" 
          stroke="#3b82f6" 
          fillOpacity={1} 
          fill="url(#colorCost)" 
          strokeWidth={3} 
          activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} 
        />
        <Line 
          yAxisId="right" 
          type="monotone" 
          dataKey="totalVisits" 
          name="Số lượt" 
          stroke="#f59e0b" 
          strokeWidth={3} 
          dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#f59e0b' }} 
          activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }} 
        />
      </ComposedChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const TopDeptHorizontalBarChart = ({ data, title, dataKey, name, color, limit = 10 }: { data: any[], title: string, dataKey: string, name: string, color: string, limit?: number }) => (
  <ChartContainer title={title} height={650}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, limit)} layout="vertical" margin={{ top: 5, right: 40, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
        <XAxis type="number" hide />
        <YAxis 
          type="category" 
          dataKey="name" 
          width={200} 
          tick={{fontSize: 9, fill: '#475569', fontWeight: 700}} 
          interval={0} 
          tickLine={false} 
          axisLine={false} 
        />
        <Tooltip cursor={{fill: '#f1f5f9', fillOpacity: 0.5}} content={<CustomTooltip />} />
        <Bar dataKey={dataKey} name={name} fill={color} radius={[0, 4, 4, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const RevenueStructureChart = ({ data, title = "TỈ LỆ DOANH THU (CHI TIẾT)" }: { data: any[], title?: string }) => (
  <ChartContainer title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} stroke="#f1f5f9" />
        <XAxis type="number" tickFormatter={(val) => `${(val/1000000).toFixed(0)}M`} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} axisLine={{ stroke: '#f1f5f9' }} />
        <YAxis type="category" dataKey="name" width={120} tick={{fontSize: 11, fill: '#475569', fontWeight: 800}} interval={0} tickLine={false} axisLine={false} />
        <Tooltip cursor={{fill: '#f1f5f9', fillOpacity: 0.6}} content={<CustomTooltip />} />
        <Bar dataKey="value" name="Doanh thu" radius={[0, 6, 6, 0]} barSize={28}>
          {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const CostByObjectPieChart = ({ data }: { data: any[] }) => (
  <ChartContainer title="CƠ CẤU CHI PHÍ">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} cx="45%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none">
          {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={STATUS_COLOR_MAP[entry.name] || COLORS[index % COLORS.length]} />))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{fontSize: '10px', fontWeight: 800, textTransform: 'uppercase'}} iconType="circle" iconSize={10}/>
      </PieChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const DoctorTopServicesDonutChart = ({ data, doctorName }: { data: any[], doctorName: string }) => {
  const chartData = data.slice(0, 10);
  return (
    <ChartContainer title={`CƠ CẤU DỊCH VỤ BS ${doctorName.toUpperCase()}`}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chartData} cx="35%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
            {chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend layout="vertical" verticalAlign="middle" align="right" iconType="circle" iconSize={10} wrapperStyle={{ paddingLeft: '20px', fontSize: '10px', fontWeight: 600 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

export const CostByDoctorBarChart = ({ data }: { data: any[] }) => (
  <ChartContainer title="TOP BÁC SĨ (CHI PHÍ)" height={600}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, 25)} layout="vertical" margin={{ top: 5, right: 40, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f8fafc" />
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={180} tick={{fontSize: 9, fill: '#475569', fontWeight: 500}} interval={0} tickLine={false} axisLine={false}/>
        <Tooltip cursor={{fill: '#ecfdf5', fillOpacity: 0.6}} content={<CustomTooltip />} />
        <Bar dataKey="value" name="Chi phí" fill="#10b981" radius={[0, 4, 4, 0]} barSize={14}/>
      </BarChart>
    </ResponsiveContainer>
  </ChartContainer>
);
