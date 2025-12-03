import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  Calendar as CalendarIcon, 
  Award, 
  Plus, 
  MapPin, 
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Pencil,
  Trash2,
  XCircle,
  Save,
  Target,
  Timer,
  LayoutDashboard,
  X
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, Cell } from 'recharts';

import { WheelPicker } from './components/WheelPicker';
import { ShoeIcon } from './components/Icons';
import { Shoe, Goal, Record, PickerState, CalendarDay } from './types';

// --- Utils ---
const getFormattedDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const generateRange = (start: number, end: number, step = 1): number[] => {
  const arr = [];
  for (let i = start; i <= end; i += step) arr.push(i);
  return arr;
};

const parseTimeStr = (str: string): { min: number; sec: number } => {
  if (!str) return { min: 0, sec: 0 };
  const parts = str.split(':');
  return { min: parseInt(parts[0]) || 0, sec: parseInt(parts[1]) || 0 };
};

const parseDistNum = (num: number | string): number => {
  if (!num && num !== 0) return 0;
  return Math.floor(Number(num)); 
};

// --- Main App Component ---
export default function RunApp() {
  const [activeTab, setActiveTab] = useState<'goals' | 'record' | 'shoes'>('goals');
  
  // --- Data State ---
  const [shoes, setShoes] = useState<Shoe[]>([
    { id: 1, name: 'Nike Vaporfly 3', brand: 'Nike', mileage: 124.5, maxMileage: 600, color: 'bg-orange-500' },
    { id: 2, name: 'Adidas Adios Pro 3', brand: 'Adidas', mileage: 45.2, maxMileage: 700, color: 'bg-lime-400' },
    { id: 3, name: 'Saucony Endorphin', brand: 'Saucony', mileage: 310, maxMileage: 600, color: 'bg-pink-500' },
  ]);

  const [goals, setGoals] = useState<Goal[]>([
    { id: 1, date: getFormattedDate(new Date(new Date().setDate(new Date().getDate() - 2))), targetDist: 10, targetPace: '5:00', type: 'distance', achieved: true },
    { id: 2, date: getFormattedDate(new Date()), targetDist: 5, targetPace: '4:30', type: 'distance', achieved: false },
    { id: 3, date: getFormattedDate(new Date(new Date().setDate(new Date().getDate() + 2))), targetDist: 15, targetPace: '5:30', type: 'distance', achieved: false },
  ]);

  const [records, setRecords] = useState<Record[]>([
    { id: 1, date: getFormattedDate(new Date(new Date().setDate(new Date().getDate() - 2))), distance: 10.2, time: '51:00', pace: '5:00', avgHr: 155, maxHr: 172, cadence: 180, shoeId: 1 }
  ]);

  // --- UI State ---
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null); 
  const [modalMode, setModalMode] = useState<'view' | 'create' | 'log' | 'edit'>('view');
  const [goalType, setGoalType] = useState<'distance' | 'interval'>('distance');

  // Shoe Modal State
  const [showShoeModal, setShowShoeModal] = useState(false);
  const [shoeForm, setShoeForm] = useState({
    name: '',
    brand: '',
    maxMileage: '600',
    color: 'bg-slate-500'
  });

  // Picker State
  const [pickerState, setPickerState] = useState<PickerState>({
    targetDistInt: 0, targetPaceMin: 5, targetPaceSec: 30,
    intervalSets: 5, intervalWorkDist: 400, intervalRestTime: 90,
    actualDistInt: 0, actualTimeMin: 0, actualTimeSec: 0,
    shoeId: '', isComplete: false
  });

  const [recordForm, setRecordForm] = useState({ 
    date: getFormattedDate(new Date()), 
    distance: '', 
    timeMin: '',
    timeSec: '',
    shoeId: '' 
  });

  // --- Derived Stats ---
  const periodStats = useMemo(() => {
    let startDate: Date, endDate: Date;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    if (viewMode === 'week') {
      const dayOfWeek = currentDate.getDay();
      startDate = new Date(currentDate);
      startDate.setDate(currentDate.getDate() - dayOfWeek);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    } else {
      startDate = new Date(year, month, 1);
      endDate = new Date(year, month + 1, 0);
    }

    const sStr = getFormattedDate(startDate);
    const eStr = getFormattedDate(endDate);

    let totalTarget = 0;
    let totalActual = 0;

    goals.forEach(g => { if (g.date >= sStr && g.date <= eStr) totalTarget += Number(g.targetDist || 0); });
    records.forEach(r => { if (r.date >= sStr && r.date <= eStr) totalActual += Number(r.distance || 0); });

    return { actual: Math.floor(totalActual), target: Math.floor(totalTarget), percent: totalTarget > 0 ? Math.min(100, Math.round((totalActual / totalTarget) * 100)) : 0 };
  }, [viewMode, currentDate, goals, records]);

  // --- Chart Data ---
  const chartData = useMemo(() => {
    const data = [];
    if (viewMode === 'week') {
        const dayOfWeek = currentDate.getDay();
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - dayOfWeek);
        
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            const dateStr = getFormattedDate(d);
            const rec = records.find(r => r.date === dateStr);
            const goal = goals.find(g => g.date === dateStr);
            data.push({
                name: ['S','M','T','W','T','F','S'][i],
                actual: rec ? rec.distance : 0,
                target: goal ? goal.targetDist : 0,
                isToday: dateStr === getFormattedDate(new Date())
            });
        }
    }
    return data;
  }, [viewMode, currentDate, records, goals]);

  // --- Calendar Logic ---
  const calendarDays = useMemo(() => {
    const days: (CalendarDay | null)[] = [];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const todayStr = getFormattedDate(new Date());

    if (viewMode === 'week') {
      const dayOfWeek = currentDate.getDay();
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - dayOfWeek);
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const dateStr = getFormattedDate(d);
        days.push({ 
          date: d, dateStr, 
          isToday: dateStr === todayStr,
          hasGoal: goals.some(g => g.date === dateStr),
          hasRecord: records.some(r => r.date === dateStr),
          isCurrentMonth: true
        });
      }
    } else {
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const startDay = firstDay.getDay();
      for (let i = 0; i < startDay; i++) days.push(null); 
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const d = new Date(year, month, i);
        const dateStr = getFormattedDate(d);
        days.push({
          date: d, dateStr,
          isToday: dateStr === todayStr,
          hasGoal: goals.some(g => g.date === dateStr),
          hasRecord: records.some(r => r.date === dateStr),
          isCurrentMonth: true
        });
      }
    }
    return days;
  }, [currentDate, viewMode, goals, records]);

  // --- Handlers ---

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    const goal = goals.find(g => g.date === dateStr);
    const record = records.find(r => r.date === dateStr);
    
    let mode: 'view' | 'create' | 'log' | 'edit' = 'view';
    if (!goal) mode = 'create';
    else if (goal && !record) mode = 'log';
    else mode = 'view';
    setModalMode(mode);
    setGoalType(goal?.type || 'distance');

    const targetDist = parseDistNum(goal ? goal.targetDist : 5);
    const targetPace = parseTimeStr(goal ? goal.targetPace : "5:30");
    const iSets = goal?.intervalDetails?.sets || 5;
    const iWork = goal?.intervalDetails?.workDist || 400;
    const iRest = goal?.intervalDetails?.restTime || 90;

    let actualDist = 0;
    let actualTime = { min: 0, sec: 0 };

    if (record) {
      actualDist = parseDistNum(record.distance);
      actualTime = parseTimeStr(record.time);
    } else if (goal) {
      actualDist = targetDist;
      let totalSeconds = 0;
      if (goal.type === 'interval') {
         // rough estimation
         const workSec = (iWork / 1000) * 240; // assume 4:00 pace base
         totalSeconds = (workSec + iRest) * iSets;
      } else {
         totalSeconds = actualDist * (targetPace.min * 60 + targetPace.sec);
      }
      actualTime = { min: Math.floor(totalSeconds / 60), sec: Math.floor(totalSeconds % 60) };
    }

    setPickerState({
      targetDistInt: targetDist, targetPaceMin: targetPace.min, targetPaceSec: targetPace.sec,
      intervalSets: iSets, intervalWorkDist: iWork, intervalRestTime: iRest,
      actualDistInt: actualDist, actualTimeMin: actualTime.min, actualTimeSec: actualTime.sec,
      shoeId: record ? String(record.shoeId) : '', isComplete: goal ? goal.achieved : false
    });
  };

  const handleSaveGoal = () => {
    if (!selectedDate) return;
    let targetDistVal = 0;
    let intervalDetails = undefined;
    if (goalType === 'interval') {
        targetDistVal = (pickerState.intervalSets * pickerState.intervalWorkDist) / 1000;
        intervalDetails = { sets: pickerState.intervalSets, workDist: pickerState.intervalWorkDist, restTime: pickerState.intervalRestTime };
    } else {
        targetDistVal = pickerState.targetDistInt;
    }
    const targetPaceVal = `${pickerState.targetPaceMin}:${pickerState.targetPaceSec.toString().padStart(2, '0')}`;
    const newGoal: Goal = { 
        id: Date.now(), 
        date: selectedDate, 
        type: goalType, 
        targetDist: targetDistVal, 
        targetPace: targetPaceVal, 
        intervalDetails: intervalDetails, 
        achieved: false 
    };
    setGoals([...goals, newGoal]);
    setSelectedDate(null);
  };

  const handleDeleteGoal = () => {
    if(window.confirm("Delete this goal?")) {
      setGoals(goals.filter(g => g.date !== selectedDate));
      setSelectedDate(null);
    }
  };

  const handleComplete = (isSuccess: boolean) => {
    if (!selectedDate) return;
    setGoals(goals.map(g => g.date === selectedDate ? { ...g, achieved: isSuccess } : g));
    const recordIndex = records.findIndex(r => r.date === selectedDate);

    if (isSuccess) {
        const actualDistVal = pickerState.actualDistInt;
        const actualTimeVal = `${pickerState.actualTimeMin}:${pickerState.actualTimeSec.toString().padStart(2, '0')}`;
        if (actualDistVal <= 0) { alert("Please enter distance."); return; }

        let calculatedPace = "0:00";
        if (actualDistVal > 0) {
            const totalSec = pickerState.actualTimeMin * 60 + pickerState.actualTimeSec;
            const paceSecTotal = totalSec / actualDistVal;
            calculatedPace = `${Math.floor(paceSecTotal / 60)}:${Math.floor(paceSecTotal % 60).toString().padStart(2, '0')}`;
        }
        
        let distanceDelta = actualDistVal;
        if (recordIndex >= 0) distanceDelta = actualDistVal - records[recordIndex].distance;

        const newRecord: Record = {
            id: recordIndex >= 0 ? records[recordIndex].id : Date.now(),
            date: selectedDate, 
            distance: actualDistVal, 
            time: actualTimeVal, 
            pace: calculatedPace,
            shoeId: pickerState.shoeId ? Number(pickerState.shoeId) : '', 
            avgHr: recordIndex >= 0 ? records[recordIndex].avgHr : undefined,
            maxHr: recordIndex >= 0 ? records[recordIndex].maxHr : undefined, 
            cadence: recordIndex >= 0 ? records[recordIndex].cadence : undefined,
        };

        if (recordIndex >= 0) {
            const updatedRecords = [...records];
            updatedRecords[recordIndex] = newRecord;
            setRecords(updatedRecords);
            if (pickerState.shoeId && records[recordIndex].shoeId === Number(pickerState.shoeId)) {
                setShoes(shoes.map(shoe => shoe.id === Number(pickerState.shoeId) ? { ...shoe, mileage: Math.max(0, shoe.mileage + distanceDelta) } : shoe));
            }
        } else {
            setRecords([...records, newRecord]);
            if (pickerState.shoeId) {
                setShoes(shoes.map(shoe => shoe.id === Number(pickerState.shoeId) ? { ...shoe, mileage: shoe.mileage + actualDistVal } : shoe));
            }
        }
    } else {
        if (recordIndex >= 0) {
            const recordToDelete = records[recordIndex];
            if (recordToDelete.shoeId) {
                setShoes(shoes.map(shoe => shoe.id === Number(recordToDelete.shoeId) ? { ...shoe, mileage: Math.max(0, shoe.mileage - recordToDelete.distance) } : shoe));
            }
            setRecords(records.filter(r => r.id !== recordToDelete.id));
        }
    }
    setSelectedDate(null);
  };

  const handleDeleteRecord = () => {
    if(window.confirm("Delete this record?")) { handleComplete(false); }
  };

  // --- Record Tab Handlers ---
  const handleAddRecord = (e: React.FormEvent) => { 
    e.preventDefault();
    if (!recordForm.distance || !recordForm.date) return;
    const dist = parseFloat(recordForm.distance);
    const min = parseInt(recordForm.timeMin) || 0;
    const sec = parseInt(recordForm.timeSec) || 0;
    const totalSec = min * 60 + sec;
    
    let pace = '0:00';
    if (dist > 0 && totalSec > 0) {
        const paceSec = totalSec / dist;
        pace = `${Math.floor(paceSec / 60)}:${Math.floor(paceSec % 60).toString().padStart(2, '0')}`;
    }

    const timeStr = `${min}:${sec.toString().padStart(2, '0')}`;

    const newRecord: Record = { 
        id: Date.now(),
        date: recordForm.date,
        distance: dist,
        time: timeStr,
        pace: pace,
        shoeId: recordForm.shoeId ? Number(recordForm.shoeId) : ''
    };
    
    // Check if a record already exists for this date to avoid duplicates in this simple app logic
    const existingIndex = records.findIndex(r => r.date === recordForm.date);
    if (existingIndex >= 0) {
        if(!window.confirm("A record already exists for this date. Overwrite it?")) return;
        // Handle overwrite
        const oldRecord = records[existingIndex];
        // Revert old shoe mileage
        if(oldRecord.shoeId) {
             setShoes(prev => prev.map(s => s.id === Number(oldRecord.shoeId) ? {...s, mileage: Math.max(0, s.mileage - oldRecord.distance)} : s));
        }
        // Update records
        const updated = [...records];
        updated[existingIndex] = newRecord;
        setRecords(updated);
    } else {
        setRecords([newRecord, ...records]);
    }

    // Add mileage to new shoe
    if (recordForm.shoeId) {
        setShoes(prev => prev.map(shoe => shoe.id === parseInt(recordForm.shoeId) ? { ...shoe, mileage: shoe.mileage + dist } : shoe));
    }
    
    // Check if goal met
    const targetGoal = goals.find(g => g.date === recordForm.date);
    if (targetGoal && dist >= targetGoal.targetDist) setGoals(goals.map(g => g.id === targetGoal.id ? { ...g, achieved: true } : g));
    
    setRecordForm({ ...recordForm, distance: '', timeMin: '', timeSec: '', shoeId: '' });
    setActiveTab('goals');
  };

  // --- Shoe Handlers ---
  const handleAddShoe = () => { 
    setShoeForm({ name: '', brand: '', maxMileage: '600', color: 'bg-lime-400' });
    setShowShoeModal(true); 
  };

  const handleSaveShoe = (e: React.FormEvent) => {
    e.preventDefault();
    if(!shoeForm.name || !shoeForm.brand) return;
    
    const newShoe: Shoe = {
        id: Date.now(),
        name: shoeForm.name,
        brand: shoeForm.brand,
        maxMileage: parseInt(shoeForm.maxMileage) || 600,
        mileage: 0,
        color: shoeForm.color
    };
    
    setShoes([...shoes, newShoe]);
    setShowShoeModal(false);
  };

  const handleDeleteShoe = (id: number) => {
    if(window.confirm("Delete this shoe? This cannot be undone.")) {
        setShoes(shoes.filter(s => s.id !== id));
        // Optional: clear shoeId from records that used this shoe
        setRecords(records.map(r => r.shoeId === id ? { ...r, shoeId: '' } : r));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-20 selection:bg-lime-500 selection:text-slate-900">
      
      {/* Header */}
      <header className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-tighter flex items-center gap-2">
            <span className="bg-lime-400 text-slate-950 px-1 rounded text-lg italic">RUN</span>PRO
        </h1>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-lime-400 to-emerald-600 ring-2 ring-slate-800"></div>
      </header>

      <main className="p-4 max-w-md mx-auto space-y-6">
        
        {/* === GOALS TAB === */}
        {activeTab === 'goals' && (
          <div className="animate-fade-in space-y-6 relative">
            
            {/* Dashboard Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 shadow-xl border border-slate-700/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-lime-500/10 blur-3xl rounded-full pointer-events-none"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                    <div>
                        <div className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">{viewMode === 'week' ? 'THIS WEEK' : 'THIS MONTH'}</div>
                        <div className="text-4xl font-black text-white italic tracking-tighter flex items-baseline gap-2">
                            <span className="text-lime-400">{periodStats.actual}</span>
                            <span className="text-slate-600 text-2xl not-italic font-normal">/</span>
                            <span className="text-slate-500 text-2xl">{periodStats.target}</span>
                            <span className="text-sm text-slate-600 font-normal not-italic ml-1">km</span>
                        </div>
                    </div>
                    {/* Tiny Progress Circle */}
                    <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
                            <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                            <path className="text-lime-400 transition-all duration-1000 ease-out" strokeDasharray={`${periodStats.percent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                        </svg>
                        <span className="absolute text-[10px] font-bold">{periodStats.percent}%</span>
                    </div>
                </div>

                {/* Recharts Graph */}
                {viewMode === 'week' && (
                <div className="h-24 w-full mt-2 relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none'}} itemStyle={{color: '#fff'}} />
                            <Bar dataKey="actual" radius={[4, 4, 4, 4]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.isToday ? '#a3e635' : '#475569'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                )}
            </div>

            {/* Calendar Controls */}
            <div className="flex justify-between items-center mb-2 px-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{currentDate.toLocaleString('default', { month: 'long' })}</h2>
                <div className="flex bg-slate-800 p-1 rounded-lg ml-2">
                  <button onClick={() => setViewMode('week')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${viewMode === 'week' ? 'bg-slate-600 text-white shadow' : 'text-slate-400'}`}>WEEK</button>
                  <button onClick={() => setViewMode('month')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${viewMode === 'month' ? 'bg-slate-600 text-white shadow' : 'text-slate-400'}`}>MONTH</button>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { const d = new Date(currentDate); viewMode === 'week' ? d.setDate(d.getDate() - 7) : d.setMonth(d.getMonth() - 1); setCurrentDate(d); }} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-300"><ChevronLeft size={16} /></button>
                <button onClick={() => { const d = new Date(currentDate); viewMode === 'week' ? d.setDate(d.getDate() + 7) : d.setMonth(d.getMonth() + 1); setCurrentDate(d); }} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-300"><ChevronRight size={16} /></button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className={`grid gap-2 transition-all ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-7'}`}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (<div key={d} className="text-center text-[10px] font-bold text-slate-500 py-2">{d}</div>))}
              {calendarDays.map((day, idx) => {
                if (!day) return <div key={idx} className="aspect-square"></div>;
                const dayGoal = goals.find(g => g.date === day.dateStr);
                const dayRecord = records.find(r => r.date === day.dateStr);
                return (
                  <div key={idx} onClick={() => handleDateClick(day.dateStr)} className={`
                    relative group
                    ${viewMode === 'week' ? 'min-h-[90px] py-2' : 'aspect-square'} 
                    rounded-2xl flex flex-col items-center ${viewMode === 'week' ? 'justify-start gap-1' : 'justify-center'} 
                    cursor-pointer transition-all duration-200 border 
                    ${day.isToday ? 'bg-lime-500/10 border-lime-500 text-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.2)]' : 'bg-slate-800 border-slate-800 hover:border-slate-600 hover:bg-slate-750'} 
                    ${(day.hasGoal || day.hasRecord) && viewMode !== 'week' ? 'ring-1 ring-white/10' : ''}
                  `}>
                    <span className={`text-sm font-bold z-10 ${day.isToday ? 'text-lime-400' : 'text-slate-300 group-hover:text-white'}`}>{day.date.getDate()}</span>
                    
                    {viewMode === 'week' ? (
                        <>
                            {dayGoal ? (
                                <div className="flex flex-col items-center gap-1 w-full mt-1">
                                    <div className={`flex flex-col items-center justify-center rounded px-1.5 py-1 w-full max-w-[48px] border border-indigo-500/20 ${dayGoal.achieved ? 'bg-indigo-500/20' : 'bg-slate-900/50'}`}>
                                        {dayGoal.type === 'interval' ? 
                                          <span className="text-[8px] text-indigo-300 font-bold leading-none tracking-tighter">INTV</span> : 
                                          <span className="text-[10px] text-indigo-300 font-bold leading-none">{dayGoal.targetDist}</span>
                                        }
                                    </div>
                                    {dayRecord && (
                                        <div className="flex flex-col items-center bg-emerald-500/20 border border-emerald-500/20 rounded px-1.5 py-1 w-full max-w-[48px]">
                                            <span className="text-[10px] text-emerald-300 font-bold leading-none">{dayRecord.distance}</span>
                                        </div>
                                    )}
                                </div>
                            ) : (<div className="mt-4 text-slate-700 group-hover:text-slate-500 transition-colors"><Plus size={16} strokeWidth={3}/></div>)}
                        </>
                    ) : (
                        <>
                            {!day.hasGoal && !day.hasRecord && <div className="hidden group-hover:block absolute bottom-2 text-slate-600"><Plus size={10}/></div>}
                            {(day.hasGoal || day.hasRecord) && (
                                <div className="flex gap-1 mt-1 h-1.5">
                                    {day.hasGoal && <div className={`w-1.5 h-1.5 rounded-full ${dayGoal?.achieved ? 'bg-slate-600' : 'bg-indigo-400'}`}></div>}
                                    {day.hasRecord && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]"></div>}
                                </div>
                            )}
                        </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* --- Day Modal --- */}
            {selectedDate && (
              <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in sm:p-4">
                <div className="bg-slate-900 w-full max-w-sm sm:rounded-3xl rounded-t-3xl shadow-2xl border-t sm:border border-slate-700 max-h-[90vh] flex flex-col">
                  {/* Modal Header */}
                  <div className="flex justify-between items-center p-6 pb-4 border-b border-slate-800">
                    <button onClick={() => setSelectedDate(null)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-300"><ChevronLeft size={20} /></button>
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">{selectedDate}</span>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        {modalMode === 'create' ? 'Set Goal' : modalMode === 'log' ? 'Log Run' : 'Summary'}
                      </h3>
                    </div>
                    <div className="w-9"></div> 
                  </div>

                  {/* Modal Body */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                    
                    {/* Goal Card */}
                    <div className={`relative p-5 rounded-2xl border transition-all duration-300 ${modalMode === 'create' || modalMode === 'edit' ? 'bg-slate-800/50 border-indigo-500/50' : 'bg-slate-800/30 border-slate-700'}`}>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-indigo-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2"><Target size={14}/> Goal</h4>
                        
                        {modalMode === 'create' && (
                            <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-700">
                                <button onClick={() => setGoalType('distance')} className={`px-2 py-1 text-[10px] rounded font-bold transition-all ${goalType === 'distance' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>DIST</button>
                                <button onClick={() => setGoalType('interval')} className={`px-2 py-1 text-[10px] rounded font-bold transition-all ${goalType === 'interval' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>INTV</button>
                            </div>
                        )}
                        {modalMode === 'log' && (
                          <div className="flex gap-2">
                            <button onClick={handleDeleteGoal} className="p-1.5 bg-slate-900 border border-slate-700 rounded text-red-400 hover:text-red-300 hover:bg-red-500/10"><Trash2 size={14}/></button>
                          </div>
                        )}
                      </div>

                      {(modalMode === 'create' || modalMode === 'edit') ? (
                        <>
                            {goalType === 'distance' ? (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col items-center">
                                        <WheelPicker options={generateRange(0, 50)} value={pickerState.targetDistInt} onChange={(v) => setPickerState(prev => ({...prev, targetDistInt: v}))} label="km" width="w-20" />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <div className="flex gap-1 items-end">
                                            <WheelPicker options={generateRange(2, 15)} value={pickerState.targetPaceMin} onChange={(v) => setPickerState(prev => ({...prev, targetPaceMin: v}))} label="Min" width="w-12" />
                                            <div className="text-xl font-bold text-slate-600 mb-12">:</div>
                                            <WheelPicker options={generateRange(0, 59)} value={pickerState.targetPaceSec} onChange={(v) => setPickerState(prev => ({...prev, targetPaceSec: v}))} label="Sec" width="w-12" />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="flex flex-col items-center"><WheelPicker options={generateRange(1, 20)} value={pickerState.intervalSets} onChange={(v) => setPickerState(prev => ({...prev, intervalSets: v}))} label="Sets" width="w-14" /></div>
                                    <div className="flex flex-col items-center"><WheelPicker options={[100, 200, 300, 400, 600, 800, 1000, 1200, 1600, 2000]} value={pickerState.intervalWorkDist} onChange={(v) => setPickerState(prev => ({...prev, intervalWorkDist: v}))} label="Dist (m)" width="w-16" /></div>
                                    <div className="flex flex-col items-center"><WheelPicker options={[30, 60, 90, 120, 150, 180, 240, 300]} value={pickerState.intervalRestTime} onChange={(v) => setPickerState(prev => ({...prev, intervalRestTime: v}))} label="Rest (s)" width="w-14" /></div>
                                    <div className="col-span-3 text-center mt-4 text-xs font-mono text-indigo-300 bg-indigo-500/10 py-1 rounded">Total: {((pickerState.intervalSets * pickerState.intervalWorkDist) / 1000).toFixed(1)} km</div>
                                </div>
                            )}
                        </>
                      ) : (
                        <div className="flex flex-col items-center py-2">
                          {goalType === 'interval' ? (
                              <div className="text-center">
                                  <div className="text-2xl font-bold text-white flex items-center justify-center gap-2"><Timer size={20} className="text-indigo-400"/> {pickerState.intervalSets} x {pickerState.intervalWorkDist}m</div>
                                  <div className="text-xs text-indigo-300 mt-1 uppercase font-bold tracking-wider">Rest: {pickerState.intervalRestTime}s</div>
                              </div>
                          ) : (
                              <div className="flex justify-around w-full">
                                <div className="text-center"><div className="text-3xl font-bold text-white tracking-tight">{pickerState.targetDistInt} <span className="text-sm font-normal text-slate-500">km</span></div></div>
                                <div className="w-px h-10 bg-slate-700/50"></div>
                                <div className="text-center"><div className="text-3xl font-bold text-white tracking-tight">{pickerState.targetPaceMin}'{pickerState.targetPaceSec.toString().padStart(2,'0')}"</div></div>
                              </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Record Card */}
                    {modalMode !== 'create' && (
                      <div className={`p-5 rounded-2xl border transition-all duration-300 ${modalMode === 'log' ? 'bg-emerald-900/10 border-emerald-500/50' : 'bg-slate-800/30 border-slate-700'}`}>
                         <h4 className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2"><Activity size={14}/> Result</h4>
                         
                         {(modalMode === 'log' || modalMode === 'edit') ? (
                           <>
                             <div className="grid grid-cols-2 gap-4 mb-6">
                               <div className="flex flex-col items-center">
                                  <WheelPicker options={generateRange(0, 50)} value={pickerState.actualDistInt} onChange={(v) => setPickerState(prev => ({...prev, actualDistInt: v}))} label="km" width="w-20" />
                                </div>
                                <div className="flex flex-col items-center">
                                  <div className="flex gap-1 items-end">
                                     <WheelPicker options={generateRange(0, 300)} value={pickerState.actualTimeMin} onChange={(v) => setPickerState(prev => ({...prev, actualTimeMin: v}))} label="Min" width="w-12" />
                                     <div className="text-xl font-bold text-slate-600 mb-12">:</div>
                                     <WheelPicker options={generateRange(0, 59)} value={pickerState.actualTimeSec} onChange={(v) => setPickerState(prev => ({...prev, actualTimeSec: v}))} label="Sec" width="w-12" />
                                  </div>
                               </div>
                             </div>
                             <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1"><ShoeIcon size={12}/> Gear</label>
                                <select className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none" value={pickerState.shoeId} onChange={(e) => setPickerState(prev => ({...prev, shoeId: e.target.value}))}>
                                  <option value="">No Shoe Selected</option>
                                  {shoes.map(s => <option key={s.id} value={s.id}>{s.name} ({s.mileage.toFixed(0)}km)</option>)}
                                </select>
                             </div>
                           </>
                         ) : (
                           <div className="space-y-4">
                             <div className="flex justify-around items-center py-2">
                                <div className="text-center"><div className="text-3xl font-bold text-white tracking-tight">{pickerState.actualDistInt} <span className="text-sm font-normal text-slate-500">km</span></div></div>
                                <div className="w-px h-10 bg-slate-700/50"></div>
                                <div className="text-center"><div className="text-3xl font-bold text-white tracking-tight">{pickerState.actualTimeMin}:{pickerState.actualTimeSec.toString().padStart(2,'0')}</div></div>
                             </div>
                             <div className="text-center text-xs text-slate-400 pt-3 border-t border-slate-700/50 flex items-center justify-center gap-2">
                                <ShoeIcon size={14} className="text-slate-600"/>
                                {shoes.find(s => s.id === Number(pickerState.shoeId))?.name || "No Shoe"}
                             </div>
                           </div>
                         )}
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="p-6 pt-4 border-t border-slate-800 bg-slate-900 pb-safe">
                    {modalMode === 'create' && <button onClick={handleSaveGoal} className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-indigo-500/20"><Save size={18}/> Set Goal</button>}
                    
                    {modalMode === 'log' && (
                        <div className="flex gap-3">
                            <button onClick={() => handleComplete(true)} className="flex-[2] bg-lime-400 hover:bg-lime-300 text-slate-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-lime-500/20"><CheckCircle2 size={18}/> Complete</button>
                            <button onClick={() => handleComplete(false)} className="flex-1 bg-slate-800 text-red-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-700 active:scale-95"><XCircle size={18}/></button>
                        </div>
                    )}
                    
                    {modalMode === 'view' && (
                        <div className="flex gap-3">
                            <button onClick={() => setModalMode('edit')} className="flex-[2] bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95"><Pencil size={18}/> Edit</button>
                            <button onClick={handleDeleteRecord} className="flex-1 bg-slate-900 text-red-500 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 border border-slate-700 hover:bg-red-500/10 active:scale-95"><Trash2 size={18}/></button>
                        </div>
                    )}
                    
                    {modalMode === 'edit' && <button onClick={() => handleComplete(true)} className="w-full bg-lime-400 text-slate-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-lime-500/20 active:scale-95"><CheckCircle2 size={18}/> Update</button>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* === RECORD TAB (Quick Add) === */}
        {activeTab === 'record' && (
          <div className="animate-fade-in">
             <div className="bg-gradient-to-br from-lime-400 to-emerald-500 p-6 rounded-3xl mb-8 shadow-xl shadow-lime-500/10">
                <h2 className="text-2xl font-black text-slate-900 mb-2 flex items-center gap-2"><Activity className="text-slate-900" /> QUICK LOG</h2>
                <p className="text-slate-800/80 text-sm font-medium">Did you run without a goal? Log it here.</p>
             </div>
             
             <form onSubmit={handleAddRecord} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Date</label>
                    <input type="date" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white focus:border-lime-400 focus:outline-none transition-colors" value={recordForm.date} onChange={e => setRecordForm({...recordForm, date: e.target.value})} required />
                </div>
                
                <div className="flex gap-4">
                    <div className="space-y-2 flex-1">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Distance (km)</label>
                        <input type="number" step="0.01" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white font-bold text-xl focus:border-lime-400 focus:outline-none transition-colors" value={recordForm.distance} onChange={e => setRecordForm({...recordForm, distance: e.target.value})} placeholder="0.0" required />
                    </div>
                    <div className="space-y-2 flex-1">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Time (m:s)</label>
                        <div className="flex gap-2">
                             <input type="number" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white font-bold text-xl focus:border-lime-400 focus:outline-none transition-colors text-center" value={recordForm.timeMin} onChange={e => setRecordForm({...recordForm, timeMin: e.target.value})} placeholder="00" />
                             <input type="number" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white font-bold text-xl focus:border-lime-400 focus:outline-none transition-colors text-center" value={recordForm.timeSec} onChange={e => setRecordForm({...recordForm, timeSec: e.target.value})} placeholder="00" />
                        </div>
                    </div>
                </div>
                
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Gear</label>
                    <div className="relative">
                        <select className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white appearance-none focus:border-lime-400 focus:outline-none transition-colors" value={recordForm.shoeId} onChange={e => setRecordForm({...recordForm, shoeId: e.target.value})}>
                            <option value="">Select Shoe</option>
                            {shoes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 rotate-90" size={16}/>
                    </div>
                </div>
                
                <button type="submit" className="w-full bg-lime-400 hover:bg-lime-300 text-slate-900 font-bold py-5 rounded-2xl mt-4 flex justify-center items-center gap-2 shadow-lg shadow-lime-500/20 transition-transform active:scale-95 text-lg">
                    <CheckCircle2 /> Save Run
                </button>
             </form>
          </div>
        )}

        {/* === SHOES TAB === */}
        {activeTab === 'shoes' && (
          <div className="animate-fade-in space-y-6 relative">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-2xl font-bold tracking-tight">Gear Room</h2>
                <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs font-bold">{shoes.length} pairs</span>
            </div>
            
            <div className="space-y-4">
              {shoes.map(shoe => {
                const percent = Math.min((shoe.mileage / shoe.maxMileage) * 100, 100);
                const isRetired = percent >= 100;
                
                return (
                    <div key={shoe.id} className="bg-slate-800 rounded-3xl p-6 shadow-lg border border-slate-700 relative overflow-hidden group hover:border-slate-500 transition-colors">
                        {/* Background Decoration */}
                        <div className={`absolute -right-4 -bottom-4 opacity-10 rotate-[-15deg] transition-transform group-hover:rotate-0 duration-500`}>
                            <ShoeIcon size={120} />
                        </div>

                        {/* Delete Button */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteShoe(shoe.id); }}
                            className="absolute top-4 right-4 p-2 bg-slate-900/50 rounded-full text-slate-500 hover:text-red-400 hover:bg-slate-900 z-20 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <Trash2 size={16} />
                        </button>

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{shoe.brand}</div>
                                    <div className="text-lg font-bold text-white mb-2">{shoe.name}</div>
                                </div>
                                <div className={`w-10 h-10 rounded-full ${shoe.color} flex items-center justify-center text-slate-900 shadow-lg`}>
                                    <ShoeIcon size={20} />
                                </div>
                            </div>
                            
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className={`text-3xl font-black ${isRetired ? 'text-red-400' : 'text-lime-400'}`}>{shoe.mileage.toFixed(0)}</span>
                                <span className="text-xs text-slate-500 font-bold">/ {shoe.maxMileage} km</span>
                            </div>

                            <div className="w-full bg-slate-950/50 h-2.5 rounded-full overflow-hidden border border-slate-700/50">
                                <div 
                                    className={`h-full ${isRetired ? 'bg-red-500' : 'bg-gradient-to-r from-lime-400 to-emerald-400'} transition-all duration-1000 ease-out`} 
                                    style={{width: `${percent}%`}}
                                ></div>
                            </div>
                        </div>
                    </div>
                );
              })}
            </div>
            
            <button onClick={handleAddShoe} className="w-full bg-slate-900 border-2 border-dashed border-slate-800 hover:border-slate-600 hover:bg-slate-800/50 text-slate-500 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                <Plus size={20}/> Add New Gear
            </button>

            {/* Shoe Add Modal */}
            {showShoeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
                    <div className="bg-slate-900 w-full max-w-sm rounded-3xl shadow-2xl border border-slate-700 flex flex-col">
                        <div className="flex justify-between items-center p-6 pb-4 border-b border-slate-800">
                            <h3 className="text-lg font-bold text-white">Add New Gear</h3>
                            <button onClick={() => setShowShoeModal(false)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-400"><X size={20}/></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Brand</label>
                                <input type="text" className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" placeholder="Nike, Adidas..." value={shoeForm.brand} onChange={e => setShoeForm({...shoeForm, brand: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Model Name</label>
                                <input type="text" className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" placeholder="Pegasus 40..." value={shoeForm.name} onChange={e => setShoeForm({...shoeForm, name: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Max Mileage (km)</label>
                                <input type="number" className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" value={shoeForm.maxMileage} onChange={e => setShoeForm({...shoeForm, maxMileage: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Color Tag</label>
                                <div className="flex gap-2">
                                    {['bg-lime-400', 'bg-orange-500', 'bg-blue-500', 'bg-pink-500', 'bg-purple-500', 'bg-slate-500'].map(c => (
                                        <div 
                                            key={c} 
                                            onClick={() => setShoeForm({...shoeForm, color: c})}
                                            className={`w-8 h-8 rounded-full ${c} cursor-pointer transition-transform ${shoeForm.color === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900' : 'opacity-50 hover:opacity-100'}`}
                                        ></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-6 pt-4 border-t border-slate-800 bg-slate-900 rounded-b-3xl">
                             <button onClick={handleSaveShoe} className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95"><Save size={18}/> Save Gear</button>
                        </div>
                    </div>
                </div>
            )}
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 w-full bg-slate-950/90 backdrop-blur-xl border-t border-slate-800/50 pb-safe pt-2 px-6 z-40">
        <div className="flex justify-between items-center max-w-md mx-auto h-16">
          <button 
            onClick={() => setActiveTab('goals')} 
            className={`flex-1 flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'goals' ? 'text-lime-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <CalendarIcon size={24} strokeWidth={activeTab === 'goals' ? 2.5 : 2} />
            <span className="text-[10px] font-bold tracking-wide">PLAN</span>
          </button>
          
          <div className="relative -top-6">
            <button 
                onClick={() => setActiveTab('record')} 
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-lime-500/20 border-4 border-slate-950 transition-transform active:scale-95 ${activeTab === 'record' ? 'bg-lime-400 text-slate-900' : 'bg-slate-800 text-slate-400'}`}
            >
                <Plus size={28} strokeWidth={3} />
            </button>
          </div>
          
          <button 
            onClick={() => setActiveTab('shoes')} 
            className={`flex-1 flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'shoes' ? 'text-lime-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <ShoeIcon size={24} className={activeTab === 'shoes' ? 'stroke-2' : 'stroke-2'} />
            <span className="text-[10px] font-bold tracking-wide">GEAR</span>
          </button>
        </div>
      </nav>
    </div>
  );
}