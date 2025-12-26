
import React, { useMemo } from 'react';
import { AllocationRecord, ProgramGroup } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, ComposedChart, Line, Area, RadialBarChart, RadialBar, Legend,
  Treemap, AreaChart as AreaChartOriginal
} from 'recharts';
import { 
  TrendingUp, TreePine, Target, AlertCircle, 
  Activity, ArrowUpRight, Zap, Sparkles, LayoutGrid,
  ChevronRight, ArrowDownRight, Droplets
} from 'lucide-react';

interface DashboardProps {
  data: AllocationRecord[];
  activeGroup: ProgramGroup;
}

const RAINBOW_COLORS = [
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#6366f1', // Indigo
  '#14b8a6', // Teal
  '#f97316', // Orange
];

// Composants internes pour alléger le code principal
// Fix: Renamed to CustomAreaChart and added explicit children type to avoid conflict and resolve type errors
const CustomAreaChart = ({ children, data }: { children: React.ReactNode, data: any[] }) => (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChartOriginal data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
      {children}
    </AreaChartOriginal>
  </ResponsiveContainer>
);

const Dashboard: React.FC<DashboardProps> = ({ data, activeGroup }) => {
  // Calculs de base
  const totalPrevu = data.reduce((acc, curr) => acc + curr.nombreAjuste, 0);
  const totalReel = data.reduce((acc, curr) => acc + curr.nombrePlantsReel, 0);
  const tauxExecution = totalPrevu > 0 ? (totalReel / totalPrevu) * 100 : 0;
  const totalSurface = data.reduce((acc, curr) => acc + curr.supConcernee, 0);

  // 1. Données par DRAENF (Composed: Prévu vs Réel)
  const draenfStats = useMemo(() => {
    const map: Record<string, { name: string, prevu: number, reel: number }> = {};
    data.forEach(item => {
      const name = item.draenf || 'INCONNU';
      if (!map[name]) map[name] = { name, prevu: 0, reel: 0 };
      map[name].prevu += item.nombreAjuste;
      map[name].reel += item.nombrePlantsReel;
    });
    return Object.values(map).sort((a, b) => b.prevu - a.prevu);
  }, [data]);

  // 2. Données pour le Treemap (Essences)
  const essenceData = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach(item => {
      const name = item.essenceModifiee || 'AUTRES';
      map[name] = (map[name] || 0) + item.nombreAjuste;
    });
    return Object.entries(map)
      .map(([name, size]) => ({ name, size }))
      .sort((a, b) => b.size - a.size)
      .slice(0, 15);
  }, [data]);

  // 3. Données pour le Radial (Top 5 Régions)
  const radialData = useMemo(() => {
    return draenfStats.slice(0, 5).map((d, i) => ({
      name: d.name,
      value: d.prevu > 0 ? (d.reel / d.prevu) * 100 : 0,
      fill: RAINBOW_COLORS[i % RAINBOW_COLORS.length]
    }));
  }, [draenfStats]);

  const isEmpty = data.length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-[3rem] border-4 border-dashed border-slate-100 p-20 text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
           <LayoutGrid size={48} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 uppercase italic">Dashboard Vide</h2>
        <p className="text-slate-400 font-medium max-w-xs mx-auto mt-4">Connectez-vous à la base de données pour activer les analyses en temps réel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      {/* Header Statique */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase rounded-full tracking-widest flex items-center gap-2">
               <Activity size={12} /> Live Production
            </span>
            <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase rounded-full tracking-widest">
               {activeGroup}
            </span>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
            Analyse <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-blue-600 to-violet-600">Performance</span>
          </h2>
        </div>
        
        <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6 px-8">
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Taux Global</p>
              <p className="text-3xl font-black text-slate-900">{tauxExecution.toFixed(1)}%</p>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-emerald-400 shadow-xl">
              <Target size={24} />
           </div>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[220px]">
        
        {/* KPI 1: Total Plants */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform"><TreePine size={24} /></div>
            <ArrowUpRight className="text-slate-200" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plants Affectés</p>
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter tabular-nums">{totalPrevu.toLocaleString()}</h3>
          </div>
        </div>

        {/* KPI 2: Surface */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform"><Droplets size={24} /></div>
            <Sparkles size={18} className="text-amber-400" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Superficie Total (Ha)</p>
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter tabular-nums">{totalSurface.toLocaleString()}</h3>
          </div>
        </div>

        {/* KPI 3: Réalisation Réelle (Grand Card) */}
        <div className="md:col-span-2 row-span-2 bg-slate-900 p-10 rounded-[3rem] text-white relative overflow-hidden flex flex-col shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 blur-[80px] -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 blur-[60px] -ml-20 -mb-20"></div>
          
          <div className="relative z-10 flex-1">
            <div className="flex items-center gap-3 mb-8">
              <Zap className="text-amber-400" />
              <h3 className="text-xl font-black italic uppercase tracking-tighter">Réalisation Physique</h3>
            </div>
            <div className="flex items-end gap-4 mb-2">
              <h4 className="text-7xl font-black tracking-tighter">{totalReel.toLocaleString()}</h4>
              <span className="text-emerald-400 font-bold mb-4 text-sm flex items-center gap-1">
                <ArrowUpRight size={16} /> Enlèvements
              </span>
            </div>
            <p className="text-slate-400 font-medium text-sm max-w-xs leading-relaxed">
              Volume total de plants ayant quitté les pépinières (BE visés) par rapport à l'affectation théorique initiale.
            </p>
          </div>

          <div className="relative z-10 h-40 w-full mt-6">
            {/* Fix: Using the renamed CustomAreaChart to resolve the property 'children' missing error on line 176 */}
            <CustomAreaChart data={draenfStats}>
              <defs>
                <linearGradient id="colorReel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="reel" stroke="#10b981" fillOpacity={1} fill="url(#colorReel)" strokeWidth={3} />
            </CustomAreaChart>
          </div>
        </div>

        {/* Main Execution Chart (Big Center) */}
        <div className="md:col-span-2 row-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Performance par Région</h3>
              <p className="text-[10px] font-bold text-slate-300 uppercase mt-1">Comparaison Prévu (Barres) vs Réel (Ligne)</p>
            </div>
            <div className="flex gap-2">
               <div className="flex items-center gap-2 text-[10px] font-bold"><div className="w-2 h-2 bg-slate-900 rounded-full"></div> Prévu</div>
               <div className="flex items-center gap-2 text-[10px] font-bold"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Réel</div>
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={draenfStats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 800 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', color: '#fff' }}
                  itemStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                />
                <Bar dataKey="prevu" barSize={35} radius={[10, 10, 0, 0]}>
                  {draenfStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={RAINBOW_COLORS[index % RAINBOW_COLORS.length]} />
                  ))}
                </Bar>
                <Line type="monotone" dataKey="reel" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Treemap (Essences) */}
        <div className="lg:col-span-2 row-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Répartition par Essence (Treemap)</h3>
          <div className="h-full -mt-2 pb-8">
            <ResponsiveContainer width="100%" height="100%">
              <Treemap
                data={essenceData}
                dataKey="size"
                aspectRatio={4 / 3}
                stroke="#fff"
                fill="#8884d8"
              >
                <Tooltip 
                   contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '10px' }}
                />
                {essenceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={RAINBOW_COLORS[index % RAINBOW_COLORS.length]} />
                ))}
              </Treemap>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Execution Radial (Top 5 Performance) */}
        <div className="lg:col-span-2 row-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 5 Réalisation Région</h3>
              <ChevronRight size={16} className="text-slate-300" />
           </div>
           <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="100%" barSize={10} data={radialData}>
                  <RadialBar
                    background
                    dataKey="value"
                    cornerRadius={5}
                  />
                  <Tooltip />
                </RadialBarChart>
              </ResponsiveContainer>
           </div>
           <div className="grid grid-cols-2 gap-2 mt-2">
              {radialData.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: d.fill }}></div>
                   <span className="text-[8px] font-bold text-slate-500 uppercase truncate">{d.name} ({d.value.toFixed(0)}%)</span>
                </div>
              ))}
           </div>
        </div>

      </div>

      {/* Footer / Meta Data Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-white/50 border border-slate-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-8">
            <div className="p-5 bg-gradient-to-br from-emerald-400 to-blue-500 text-white rounded-[2rem] shadow-xl">
               <TrendingUp size={32} />
            </div>
            <div>
               <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Projections de Fin de Campagne</h4>
               <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-md mt-2">
                 Basé sur le rythme actuel d'enlèvement réel ({tauxExecution.toFixed(1)}%), l'objectif de clôture des périmètres est estimé à la fin du trimestre courant.
               </p>
            </div>
         </div>
         <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-4">
               <AlertCircle className="text-emerald-600" size={16} />
               <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Optimisation Stock</span>
            </div>
            <p className="text-sm font-bold text-emerald-900 leading-tight">
              Réaffectation suggérée pour 12 pépinières présentant un reliquat critique > 80%.
            </p>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
