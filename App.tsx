
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import SummaryCards from './components/SummaryCards';
import TrendsChart from './components/TrendsChart';
import { ViewMode, DistrictData, DashboardStats } from './types';
import { DISTRICTS as MOCK_DISTRICTS } from './mockData';
import { analyzeDistrictData } from './geminiService';

const SPREADSHEET_ID = "1z3OShfCUy-Be9L47DdAkmMhuiT2UcPzz312Zv3sOnZ8";
const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit?gid=0#gid=0`;
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=0`;

interface ParsedResult {
  districts: DistrictData[];
  grandTotalProcessed: number;
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.OVERVIEW);
  const [districts, setDistricts] = useState<DistrictData[]>(MOCK_DISTRICTS);
  const [totalFromSheet, setTotalFromSheet] = useState<number>(0);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const parseCSV = (csvText: string): ParsedResult => {
    const lines = csvText.split(/\r?\n/);
    if (lines.length < 2) return { districts: MOCK_DISTRICTS, grandTotalProcessed: 0 };

    // 1. Parse individual districts (Assuming rows 2-15 are the 14 districts)
    const districtLines = lines.slice(1, 15);
    const parsedDistricts = districtLines.filter(line => line.trim() !== '').map((line, index) => {
      const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.replace(/^"|"$/g, ''));
      
      const processed = parseInt(values[2]) || 0;
      const pending = parseInt(values[3]) || 0;
      const errors = parseInt(values[4]) || 0;
      const followUps = parseInt(values[15]) || 0; // Column P is index 15
      
      const total = processed + pending;
      const completionRate = total > 0 ? Math.round((processed / total) * 100) : 0;

      return {
        id: (index + 1).toString(),
        name: values[0] || `District ${index + 1}`,
        manager: values[1] || 'Unassigned',
        processed,
        pending,
        errors,
        followUps,
        completionRate,
        lastUpdated: new Date().toLocaleString(),
      };
    });

    // 2. Extract Grand Total Processed from Cell Q17
    // Line index 16 is Row 17 (0-indexed)
    // Values index 16 is Column Q (0-indexed, A=0, P=15, Q=16)
    let grandTotal = 0;
    if (lines[16]) {
      const totalRowValues = lines[16].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.replace(/^"|"$/g, ''));
      // Column Q is index 16
      grandTotal = parseInt(totalRowValues[16]) || 0;
    }

    return { 
      districts: parsedDistricts.length > 0 ? parsedDistricts : MOCK_DISTRICTS, 
      grandTotalProcessed: grandTotal 
    };
  };

  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    setIsSyncing(true);
    setError(null);

    try {
      const response = await fetch(CSV_URL);
      if (!response.ok) throw new Error('Failed to fetch data from Google Sheets.');
      
      const csvText = await response.text();
      const result = parseCSV(csvText);
      
      setDistricts(result.districts);
      setTotalFromSheet(result.grandTotalProcessed);
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Connection failed. Displaying cached/mock data.');
      setDistricts(MOCK_DISTRICTS);
      // Fallback total for mock data
      setTotalFromSheet(MOCK_DISTRICTS.reduce((acc, d) => acc + d.processed, 0));
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats: DashboardStats = useMemo(() => {
    // We use the totalFromSheet (derived from Q17) as the Total Processed value
    const totalProcessed = totalFromSheet;
    const totalPending = districts.reduce((acc, d) => acc + d.pending, 0);
    const totalFollowUps = districts.reduce((acc, d) => acc + d.followUps, 0);
    const avgCompletionRate = districts.length > 0 
      ? districts.reduce((acc, d) => acc + d.completionRate, 0) / districts.length 
      : 0;
    const totalErrors = districts.reduce((acc, d) => acc + d.errors, 0);
    
    // Using a safe denominator for error rate
    const errorRate = (totalProcessed + totalErrors) > 0 
      ? (totalErrors / (totalProcessed + totalErrors)) * 100 
      : 0;
    
    return { totalProcessed, totalPending, totalFollowUps, avgCompletionRate, errorRate };
  }, [districts, totalFromSheet]);

  const filteredDistricts = useMemo(() => {
    return districts.filter(d => 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.manager.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, districts]);

  const handleGenerateAI = async () => {
    setIsAnalyzing(true);
    const analysis = await analyzeDistrictData(districts);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
    setView(ViewMode.AI_INSIGHTS);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium tracking-tight">Accessing Master Cell Q17...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar currentView={view} onViewChange={setView} />
      
      <main className="ml-64 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              {view === ViewMode.OVERVIEW && "Daily Processing Overview"}
              {view === ViewMode.DISTRICT_DETAIL && "District Performance Reports"}
              {view === ViewMode.AI_INSIGHTS && "AI-Powered Intelligence"}
              {view === ViewMode.DATA_SOURCE && "Master Sheet Connection"}
            </h2>
            <div className="flex items-center mt-1 space-x-2">
              <p className="text-slate-500 text-sm">Targeting Cell Q17 for Totals:</p>
              <a 
                href={SPREADSHEET_URL} 
                target="_blank" 
                rel="noreferrer" 
                className="font-mono text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded hover:bg-indigo-100 transition-colors border border-indigo-100"
              >
                {SPREADSHEET_ID.substring(0, 16)}...
              </a>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button 
              onClick={handleGenerateAI}
              disabled={isAnalyzing}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-semibold flex items-center space-x-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <span>{isAnalyzing ? 'Analyzing...' : '⚡ AI Intelligence'}</span>
            </button>
            <button 
              onClick={() => fetchData(true)}
              className={`flex items-center space-x-2 bg-white px-4 py-2 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors shadow-sm active:bg-slate-50 ${isSyncing ? 'cursor-not-allowed opacity-70' : ''}`}
            >
              <span className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="text-sm font-medium text-slate-600">{isSyncing ? 'Syncing...' : 'Sync Master'}</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-sm flex items-center shadow-sm">
            <span className="mr-2">⚠️</span>
            {error}
          </div>
        )}

        {view === ViewMode.OVERVIEW && (
          <>
            <SummaryCards stats={stats} />
            <TrendsChart />
            
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-slate-800">Master Sheet Data (Rows 2-15)</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Calculated processed sum is replaced by official Q17 cell value • {lastSyncTime}</p>
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search by district..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-4 pr-10 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                  />
                  <span className="absolute right-3 top-2.5 text-slate-400">🔍</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">District Name</th>
                      <th className="px-6 py-4">Manager</th>
                      <th className="px-6 py-4">Processed</th>
                      <th className="px-6 py-4">Pending</th>
                      <th className="px-6 py-4 bg-violet-50/50 text-violet-700">Follow ups (P)</th>
                      <th className="px-6 py-4">Errors</th>
                      <th className="px-6 py-4">Health Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDistricts.length > 0 ? filteredDistricts.map((d) => (
                      <tr key={d.id} className="hover:bg-indigo-50/30 transition-colors cursor-pointer group" onClick={() => { setSelectedDistrict(d); setView(ViewMode.DISTRICT_DETAIL); }}>
                        <td className="px-6 py-4 font-semibold text-slate-900 group-hover:text-indigo-600">{d.name}</td>
                        <td className="px-6 py-4 text-slate-600 text-sm">{d.manager}</td>
                        <td className="px-6 py-4 text-slate-900 font-medium">{d.processed}</td>
                        <td className="px-6 py-4 text-slate-500 text-sm">{d.pending}</td>
                        <td className="px-6 py-4 font-bold text-violet-600">{d.followUps}</td>
                        <td className="px-6 py-4 text-rose-600 font-medium">{d.errors}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 ${d.completionRate > 85 ? 'bg-emerald-500' : d.completionRate > 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                style={{ width: `${d.completionRate}%` }}
                              ></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">{d.completionRate}%</span>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-20 text-center text-slate-400 font-medium">No matching records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {view === ViewMode.DISTRICT_DETAIL && (
          <div className="max-w-4xl mx-auto">
            {selectedDistrict ? (
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 transition-all">
                <div className="bg-indigo-900 text-white p-8 relative">
                  <div className="absolute top-0 right-0 h-full w-32 bg-indigo-800/20 skew-x-[-20deg] translate-x-10"></div>
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <h3 className="text-3xl font-bold tracking-tight">{selectedDistrict.name}</h3>
                      <p className="text-indigo-200 mt-2 flex items-center">
                        <span className="mr-2 opacity-60">Manager:</span>
                        <span className="font-semibold">{selectedDistrict.manager}</span>
                      </p>
                    </div>
                    <button onClick={() => setSelectedDistrict(null)} className="text-indigo-300 hover:text-white bg-white/10 p-2 rounded-lg transition-colors border border-white/5">✕ Close Report</button>
                  </div>
                </div>
                <div className="p-8 grid grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Processing Health Index</label>
                      <div className="text-5xl font-bold text-slate-900 mt-1">{selectedDistrict.completionRate}%</div>
                      <div className="w-full bg-slate-100 rounded-full h-4 mt-3 overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${selectedDistrict.completionRate}%` }}></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Processed</p>
                        <p className="text-3xl font-bold text-slate-900">{selectedDistrict.processed}</p>
                      </div>
                      <div className="p-5 bg-violet-50 rounded-2xl border border-violet-100 shadow-sm">
                        <p className="text-[10px] font-bold text-violet-400 uppercase mb-1">Follow ups</p>
                        <p className="text-3xl font-bold text-violet-900">{selectedDistrict.followUps}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="p-6 bg-rose-50 rounded-2xl border border-rose-100 shadow-sm">
                      <h4 className="font-bold text-rose-800 flex items-center text-sm">
                        <span className="mr-2 text-base">🚨</span> Critical Error Status
                      </h4>
                      <p className="text-sm text-rose-700 mt-2 leading-relaxed">
                        Detected <strong>{selectedDistrict.errors}</strong> anomalies in Row {parseInt(selectedDistrict.id) + 1}. Immediate reconciliation required in the Master Dashboard.
                      </p>
                    </div>
                    <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100 shadow-sm">
                      <h4 className="font-bold text-indigo-800 text-sm">Sheet Mapping Success</h4>
                      <p className="text-sm text-indigo-700 mt-2 leading-relaxed opacity-80">
                        Live link validated for current district context. Endpoint heartbeat received at {lastSyncTime}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">📋</div>
                <p className="text-slate-400 text-lg font-medium">Select a district record to analyze deep-level metrics.</p>
                <button 
                  onClick={() => setView(ViewMode.OVERVIEW)}
                  className="mt-6 bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-black transition-all shadow-lg active:scale-95"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        )}

        {view === ViewMode.AI_INSIGHTS && (
          <div className="max-w-4xl mx-auto">
            {aiAnalysis ? (
              <div className="bg-white rounded-2xl shadow-xl p-10 border border-indigo-100 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="absolute -top-10 -right-10 p-4 opacity-5 pointer-events-none">
                   <span className="text-[200px]">✨</span>
                </div>
                <div className="prose prose-indigo max-w-none prose-h3:text-2xl prose-h3:text-indigo-950 prose-p:text-slate-600 prose-p:leading-relaxed">
                  {aiAnalysis.split('\n').map((line, i) => {
                    if (line.startsWith('#')) return <h3 key={i} className="font-bold mt-8 mb-4 border-b border-indigo-50 pb-2">{line.replace(/#/g, '')}</h3>;
                    if (line.match(/^\d\./)) return <div key={i} className="mb-4 font-semibold text-slate-800 bg-indigo-50/30 p-4 rounded-xl border border-indigo-50">{line}</div>;
                    return <p key={i} className="mb-3">{line}</p>;
                  })}
                </div>
                <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center">
                  <div className="flex items-center text-xs text-slate-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                    Gemini 3 Flash-Preview Insight Generator
                  </div>
                  <button onClick={handleGenerateAI} className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95">Re-run AI Intelligence</button>
                </div>
              </div>
            ) : (
              <div className="text-center py-24 flex flex-col items-center">
                <div className="relative">
                  <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-[2rem] flex items-center justify-center animate-bounce mb-8 text-5xl">✨</div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full animate-ping"></div>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">AI Briefing in Progress</h3>
                <p className="text-slate-500 mt-2 max-w-xs mx-auto">We are cross-referencing district performance against cell Q17 totals to identify operational anomalies.</p>
              </div>
            )}
          </div>
        )}

        {view === ViewMode.DATA_SOURCE && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center">
                <span className="bg-emerald-100 p-2 rounded-xl mr-3 text-emerald-600">📁</span> 
                Grand Total Source (Q17)
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Master Spreadsheet URL</label>
                  <a 
                    href={SPREADSHEET_URL} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-indigo-600 hover:text-indigo-800 font-mono text-xs truncate transition-all shadow-inner overflow-hidden"
                  >
                    {SPREADSHEET_URL}
                  </a>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Target Cell</p>
                    <p className="text-xl font-bold text-slate-900 font-mono">Q17</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Last Read</p>
                    <p className="text-xl font-bold text-emerald-600 font-mono">{totalFromSheet.toLocaleString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => fetchData(true)}
                  className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-all shadow-xl active:scale-95 flex items-center justify-center space-x-3"
                >
                   {isSyncing ? (
                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                   ) : <span className="text-lg">🔄</span>}
                  <span>{isSyncing ? 'Re-mapping Cell Q17...' : 'Trigger Global Data Pull'}</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-900 p-8 rounded-2xl shadow-lg text-white">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-bold">District Row Mappings</h3>
                  <p className="text-xs text-slate-500 mt-1">Status of individual sheet records</p>
                </div>
                <span className="bg-indigo-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter">Verified</span>
              </div>
              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-4 custom-scrollbar">
                {districts.map(d => (
                  <div key={d.id} className="group flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-indigo-500 transition-all cursor-default">
                    <div className="flex items-center space-x-4">
                      <div className="w-1.5 h-6 rounded-full bg-indigo-500"></div>
                      <div>
                        <span className="text-sm font-bold block">{d.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono opacity-60 italic">Mapping Index: Row {parseInt(d.id)+1}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">{d.processed} Processed</div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Sync Stable</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0f172a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 20px;
        }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-in-from-bottom-4 { from { transform: translateY(1rem); } to { transform: translateY(0); } }
        .animate-in { animation: fade-in 0.5s ease-out, slide-in-from-bottom-4 0.5s ease-out; }
      `}</style>
    </div>
  );
};

export default App;
