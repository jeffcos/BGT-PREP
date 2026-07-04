import React, { useState, useMemo } from "react";
import { calcMasterPrepList } from "../utils/calc";
import { GROUPS, GROUP_ORDER } from "../data/constants";

export default function MasterPrepSheet({ events, PREP_RECIPES, ops, canEdit }) {
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  });

  const masterList = useMemo(() => {
    return calcMasterPrepList(targetDate, events, PREP_RECIPES);
  }, [targetDate, events, PREP_RECIPES]);

  const byGroup = useMemo(() => {
    const bg = {};
    masterList.forEach(item => {
      const g = item.group || "PREP";
      if (!bg[g]) bg[g] = [];
      bg[g].push(item);
    });
    return bg;
  }, [masterList]);

  const handleUpdateItems = async (item, updates) => {
    // updates is an object like { prepped: "Chef" } or { scheduledPrepDate: "2026-07-04" }
    const eventUpdates = {};

    // Group the underlying items by eventId so we don't cause race conditions
    item.underlyingItems.forEach(ui => {
      if (!eventUpdates[ui.eventId]) eventUpdates[ui.eventId] = {};
      eventUpdates[ui.eventId][ui.itemId] = updates;
    });

    for (const eventId of Object.keys(eventUpdates)) {
      const ev = events.find(e => e.id === eventId);
      if (!ev) continue;

      const newItems = ev.items.map(i => {
        if (eventUpdates[eventId][i.id]) {
          return { ...i, ...eventUpdates[eventId][i.id] };
        }
        return i;
      });

      await ops.updateEvent(eventId, { items: newItems });
    }
  };

  const shiftDate = (item, days) => {
    const d = new Date(targetDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    const newDateStr = d.toISOString().split("T")[0];
    handleUpdateItems(item, { scheduledPrepDate: newDateStr });
  };

  const totalMinutes = masterList.reduce((sum, item) => sum + (item.prepTimeMinutes || 0), 0);
  const estHours = (totalMinutes / 60).toFixed(1);

  // Get today's date in YYYY-MM-DD string localized to the user's timezone
  const todayStr = useMemo(() => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
  }, []);

  return (
    <div className="flex flex-col h-full bg-surface">
      <div className="px-8 py-6 bg-white border-b border-bd flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-extrabold text-carbon-300">Master Prep Sheet</h1>
          <p className="text-sm font-semibold text-carbon-50 mt-1">Aggregated daily production schedule</p>
        </div>
        <div className="flex items-center gap-6">
          {canEdit && (
            <>
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1">Est. Labor</span>
                <span className="text-xl font-bold text-carbon-300">{estHours} <span className="text-sm text-carbon-100 font-semibold">hrs</span></span>
              </div>
              <div className="h-10 w-px bg-bd"></div>
            </>
          )}
          <div className="flex items-center gap-3">
            <button 
              className="w-10 h-10 rounded-full border border-bd flex items-center justify-center hover:bg-carbon-04 transition-colors font-bold text-carbon-200"
              onClick={() => {
                const d = new Date(targetDate + "T00:00:00");
                d.setDate(d.getDate() - 1);
                setTargetDate(d.toISOString().split("T")[0]);
              }}
            >‹</button>
            <input 
              type="date" 
              className="px-4 py-2 bg-carbon-04 border border-bd rounded-lg font-bold text-carbon-300 focus:border-accent outline-none"
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
            />
            <button 
              className="w-10 h-10 rounded-full border border-bd flex items-center justify-center hover:bg-carbon-04 transition-colors font-bold text-carbon-200"
              onClick={() => {
                const d = new Date(targetDate + "T00:00:00");
                d.setDate(d.getDate() + 1);
                setTargetDate(d.toISOString().split("T")[0]);
              }}
            >›</button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        {masterList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-carbon-100 mb-4 opacity-50">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            <h3 className="text-xl font-bold text-carbon-200 mb-2">No Prep Needed</h3>
            <p className="text-sm font-semibold text-carbon-100">There are no prep tasks scheduled for {targetDate}.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {GROUP_ORDER.map(g => {
              const items = byGroup[g];
              if (!items || items.length === 0) return null;
              
              return (
                <div key={g} className="bg-white rounded-xl border border-bd shadow-sm overflow-hidden">
                  <div className="bg-[#F5F1E8] border-b border-bd px-4 py-3">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-widest text-carbon-300">{GROUPS[g]?.label || g}</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead>
                        <tr className="text-[10px] uppercase font-extrabold tracking-wider text-muted border-b border-bd bg-bg">
                          <th className="px-4 py-3">Item</th>
                          <th className="px-4 py-3">Total Qty</th>
                          <th className="px-4 py-3">Events / Lead Time</th>
                          <th className="px-4 py-3 w-48 text-center">Schedule</th>
                          <th className="px-4 py-3 w-32 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm font-semibold text-carbon-300">
                        {items.map((item, idx) => {
                          const allPrepped = item.underlyingItems.every(ui => ui.prepped?.trim());
                          return (
                            <tr key={idx} className="border-b border-bd last:border-b-0 hover:bg-carbon-04 transition-colors">
                              <td className="px-4 py-4 font-bold">{item.name}</td>
                              <td className="px-4 py-4">
                                <span className="text-base font-extrabold">{item.totalQty}</span>
                                <span className="text-xs text-carbon-100 ml-1">{item.unit}</span>
                              </td>
                              <td className="px-4 py-4">
                                <div className="space-y-1">
                                  {item.underlyingItems.map((ui, i) => (
                                    <div key={i} className="text-xs flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-accent/30 flex-shrink-0"></span>
                                      <span className="font-bold text-carbon-200">{ui.eventName}</span>
                                      <span className="text-muted">({ui.qty}{ui.unit})</span>
                                      {ui.leadTimeDays > 0 && <span className="text-[9px] bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5 rounded ml-2">Lead: {ui.leadTimeDays}d</span>}
                                    </div>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  {targetDate > todayStr && (
                                    <button 
                                      className="px-2 py-1 bg-white border border-bd rounded text-[10px] font-bold text-carbon-200 hover:bg-carbon-08"
                                      onClick={() => shiftDate(item, -1)}
                                      title="Move to Yesterday"
                                    >‹ Prev</button>
                                  )}
                                  <button 
                                    className="px-2 py-1 bg-white border border-bd rounded text-[10px] font-bold text-carbon-200 hover:bg-carbon-08"
                                    onClick={() => shiftDate(item, 1)}
                                    title="Move to Tomorrow"
                                  >Next ›</button>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-center">
                                <button
                                  className={`w-full py-2 rounded-lg font-bold text-xs border transition-colors ${allPrepped ? "bg-[#DCFCE7] text-[#166534] border-[#86EFAC]" : "bg-white text-carbon-200 border-bd hover:bg-carbon-04"}`}
                                  onClick={() => handleUpdateItems(item, { prepped: allPrepped ? "" : "Chef" })}
                                >
                                  {allPrepped ? "PREPPED" : "Mark Prepped"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
