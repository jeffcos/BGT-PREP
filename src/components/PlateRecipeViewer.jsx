import React, { useState } from "react";

export default function PlateRecipeViewer({ recipe, PREP_RECIPES, onClose, onOpenSubRecipe }) {
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!recipe) return null;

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
    <div className="bg-bg text-txt rounded-3xl shadow-2xl w-full max-w-5xl relative overflow-hidden flex flex-col max-h-[95vh]">
      {/* HEADER */}
      <div className="shrink-0 bg-white px-6 py-4 border-b border-bd flex justify-between items-start z-10 shadow-sm relative">
        <div className="flex-1 pr-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-carbon-100 bg-carbon-04 px-2.5 py-1 rounded-md">
              Plate Recipe
            </span>
            {recipe.cat && (
              <span className="text-xs font-bold uppercase tracking-widest text-carbon-200">
                {recipe.cat}
              </span>
            )}
          </div>
          <h2 className="text-4xl font-extrabold text-carbon-300 leading-tight mb-4">{recipe.label}</h2>
          
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-carbon-04 flex items-center justify-center text-carbon-200">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Per</span>
                <span className="text-sm font-extrabold text-carbon-300">1 {recipe.sw}</span>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-carbon-04 hover:bg-carbon-08 text-carbon-200 flex items-center justify-center transition-colors absolute top-6 right-6"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto p-6 relative">
        {recipe.image && (
          <div className="w-full h-56 mb-6 rounded-2xl overflow-hidden border border-bd">
            <img src={recipe.image} alt="Reference" className="w-full h-full object-cover" />
          </div>
        )}

        {recipe.desc && (
          <p className="mb-6 text-carbon-200 italic border-l-4 border-carbon-08 pl-4 text-base">
            {recipe.desc}
          </p>
        )}

        {recipe.allergies && (
          <div className="mb-6 bg-[#FEF2F2] border-2 border-[#FECACA] p-3 rounded-xl">
            <div className="text-[11px] uppercase font-bold text-[#991B1B] tracking-widest mb-0.5">Allergies / Dietary</div>
            <div className="text-base font-bold text-[#7F1D1D] leading-snug">{recipe.allergies}</div>
          </div>
        )}

        {recipe.notes && (
          <div className="mb-6 bg-[#FEF3C7] border-2 border-[#FDE68A] p-3 rounded-xl">
            <div className="text-[11px] uppercase font-bold text-[#92400E] tracking-widest mb-0.5">Chef Notes</div>
            <div className="text-base font-bold text-[#78350F] leading-snug">{recipe.notes}</div>
          </div>
        )}

        <div className="bg-white p-5 rounded-2xl border border-bd shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted mb-4 flex items-center justify-between">
            <span>Components</span>
          </h3>
          <div className="flex flex-col gap-2">
            {recipe.ings?.map((ing, idx) => {
              const checked = checkedIngredients[idx];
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
                      </div>
                    </div>
                    <div className="text-right ml-3 shrink-0">
                      <span className={`text-lg font-extrabold ${checked ? "text-carbon-100" : "text-accent"}`}>{ing[ing.type]}</span>
                      <span className={`text-xs font-bold ml-1 ${checked ? "text-carbon-50" : "text-carbon-100"}`}>{ing.type}</span>
                    </div>
                  </div>
                  
                  {prepId && (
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
    </div>
  );
}
