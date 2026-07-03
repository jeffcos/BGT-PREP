import React, { useState } from "react";

export default function RecipeViewer({ recipe, targetQty, onClose, PREP_RECIPES, onOpenSubRecipe }) {
  const [checkedSteps, setCheckedSteps] = useState({});
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!recipe) return null;

  const baseAmount = recipe.yield?.amount || 1;
  const multiplier = targetQty ? (targetQty / baseAmount) : 1;

  const toggleStep = (idx) => {
    setCheckedSteps(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleIngredient = (idx) => {
    setCheckedIngredients(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getPrepRecipeId = (ingName) => {
    if (!PREP_RECIPES) return null;
    return Object.keys(PREP_RECIPES).find(
      key => PREP_RECIPES[key]?.name?.toLowerCase() === ingName?.toLowerCase()
    );
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between p-6 border-b border-bd bg-card shrink-0">
        <div className="flex items-center gap-6">
          {recipe.image && (
            <div className="w-20 h-20 shrink-0 rounded-2xl overflow-hidden border border-bd shadow-sm bg-carbon-04">
              <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div>
            <div className="text-[11px] font-bold tracking-widest uppercase text-[#F59E0B] mb-1">Active Prep Task</div>
            <h1 className="text-4xl font-extrabold text-carbon-300 leading-none">{recipe.name || recipe.label}</h1>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-14 h-14 rounded-full bg-carbon-08 hover:bg-carbon-20 transition-colors flex items-center justify-center text-carbon-300 cursor-pointer border-none ml-6 shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-bg flex flex-col md:flex-row gap-6">
        
        {/* LEFT COLUMN: Metadata & Ingredients */}
        <div className="w-full md:w-1/3 flex flex-col gap-4 shrink-0">
          <div className="bg-white p-5 rounded-2xl border border-bd shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted mb-3">Task Details</h3>

            {recipe.allergies && (
              <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
                <div className="text-[10px] uppercase font-bold text-[#991B1B] tracking-widest mb-0.5">Allergies</div>
                <div className="text-sm font-bold text-[#7F1D1D] leading-snug">{recipe.allergies}</div>
              </div>
            )}

            {recipe.notes && (
              <div className="mb-4 p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A]">
                <div className="text-[10px] uppercase font-bold text-[#92400E] tracking-widest mb-0.5">Chef Notes</div>
                <div className="text-sm font-bold text-[#78350F] leading-snug">{recipe.notes}</div>
              </div>
            )}

            {recipe.desc && (
              <div className="mb-4">
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest mb-0.5">Description</div>
                <div className="text-sm font-medium text-carbon-300 leading-snug">{recipe.desc}</div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest">Target Yield</div>
                <div className="text-xl font-extrabold text-carbon-300">{targetQty || baseAmount} <span className="text-sm font-medium">{recipe.yield?.unit || ""}</span></div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest">Base Yield</div>
                <div className="text-xl font-bold text-carbon-100">{baseAmount} <span className="text-sm font-medium">{recipe.yield?.unit || ""}</span></div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest">Multiplier</div>
                <div className="text-xl font-bold text-accent">{multiplier.toFixed(2)}x</div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest">Prep Time</div>
                <div className="text-xl font-bold text-carbon-300">{recipe.prepTimeMinutes || "—"}<span className="text-sm font-medium">m</span></div>
              </div>
            </div>

            {recipe.equipment && recipe.equipment.length > 0 && (
              <div className="mb-2">
                <div className="text-[10px] uppercase font-bold text-muted tracking-widest mb-1.5">Equipment Needed</div>
                <div className="flex flex-wrap gap-1.5">
                  {recipe.equipment.map(eq => (
                    <span key={eq} className="bg-carbon-08 text-carbon-300 px-2 py-1 rounded-md text-xs font-semibold">{eq}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-bd shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted mb-3 flex items-center justify-between">
              <span>Ingredients</span>
              <span className="text-[10px] bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full">Auto-Scaled</span>
            </h3>
            <div className="flex flex-col gap-2">
              {recipe.ingredients?.map((ing, idx) => {
                const checked = checkedIngredients[idx];
                const calcQty = ing.qty ? (ing.qty * multiplier) : null;
                const displayQty = calcQty ? (calcQty % 1 === 0 ? calcQty : calcQty.toFixed(2)) : "—";
                const prepId = getPrepRecipeId(ing.name);
                
                return (
                  <div 
                    key={idx} 
                    className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 p-2 rounded-xl border-2 transition-all ${checked ? "bg-carbon-04 border-carbon-08 opacity-60" : "bg-white border-[#E6E1DC] hover:border-carbon-50 shadow-sm"}`}
                  >
                    <div 
                      onClick={() => toggleIngredient(idx)}
                      className="flex-1 min-w-0 flex items-center justify-between cursor-pointer w-full"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? "bg-accent border-accent text-white" : "border-carbon-50 text-transparent"}`}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-[15px] font-bold ${checked ? "text-carbon-100 line-through" : "text-carbon-300"}`}>{ing.name}</span>
                          {ing.prep && <span className="text-xs font-semibold text-carbon-50 italic">{ing.prep}</span>}
                        </div>
                      </div>
                      <div className="text-right ml-3 shrink-0">
                        <span className={`text-lg font-extrabold ${checked ? "text-carbon-100" : "text-accent"}`}>{displayQty}</span>
                        <span className={`text-xs font-bold ml-1 ${checked ? "text-carbon-50" : "text-carbon-100"}`}>{ing.unit}</span>
                      </div>
                    </div>
                    
                    {prepId && onOpenSubRecipe && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSubRecipe(prepId);
                        }}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 rounded-lg text-xs font-bold transition-colors w-full sm:w-auto justify-center sm:justify-start"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                        View Recipe
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Instructions */}
        <div className="w-full md:w-2/3 flex flex-col gap-4">
          <h3 className="text-xl font-extrabold text-carbon-300 px-2 uppercase tracking-tight">Instructions</h3>
          <div className="flex flex-col gap-3">
            {recipe.steps?.map((step, idx) => {
              const checked = checkedSteps[idx];
              return (
                <div 
                  key={idx} 
                  onClick={() => toggleStep(idx)}
                  className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all select-none ${checked ? "bg-carbon-04 border-carbon-08 opacity-60" : "bg-white border-[#E6E1DC] hover:border-carbon-50 shadow-sm"}`}
                >
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${checked ? "bg-accent border-accent text-white" : "border-carbon-50 text-transparent"}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div className={`text-lg leading-snug font-medium pt-1 ${checked ? "text-carbon-100 line-through" : "text-carbon-300"}`}>
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
