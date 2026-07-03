import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import Dashboard from "./Dashboard";
import PrepSheet from "./PrepSheet";
import Logo from "./Logo";
import { PrintModal } from "./modals";
import { PrepRecipeList, RecipeList } from "../features/manager/index";
import RecipeViewer from "./RecipeViewer";
import PlateRecipeViewer from "./PlateRecipeViewer";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function CookApp({ isAdmin, onExitCookView }) {
  const {
    activeEvents: events,
    ops,
    ING,
    RECIPES,
    PREP_RECIPES,
    userName,
    userProfile
  } = useAppContext();

  const [view, setView] = useState("dashboard");
  const [activeId, setActiveId] = useState(null);
  
  // Recipe Stack for nested viewing
  // stack items: { type: 'prep' | 'plate', id: string }
  const [recipeStack, setRecipeStack] = useState([]);
  
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const active = activeId ? events.find(e => e.id === activeId) : null;
  const goToSheet = (id) => { setActiveId(id); setView("sheet"); };

  return (
    <div className="flex h-screen bg-bg text-txt font-sans overflow-hidden">
      {/* Cook App Header */}
      <header className="absolute top-0 left-0 w-full h-14 bg-white border-b border-bd flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center">
            <Logo onClick={() => setView("dashboard")} className="h-8 w-auto cursor-pointer" />
          </div>

          <div className="flex bg-carbon-04 rounded-lg p-1">
            <button 
              onClick={() => setView("dashboard")}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${view === "dashboard" || view === "sheet" ? "bg-white text-accent shadow-sm" : "text-muted hover:text-carbon-200"}`}
            >
              Prep Sheets
            </button>
            <button 
              onClick={() => setView("prep_recipes")}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${view === "prep_recipes" ? "bg-white text-accent shadow-sm" : "text-muted hover:text-carbon-200"}`}
            >
              Prep Recipes
            </button>
            <button 
              onClick={() => setView("plate_recipes")}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${view === "plate_recipes" ? "bg-white text-accent shadow-sm" : "text-muted hover:text-carbon-200"}`}
            >
              Plate Recipes
            </button>
          </div>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 bg-transparent border-none cursor-pointer p-2 rounded-xl hover:bg-black/5 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-carbon-300 text-white flex items-center justify-center font-bold text-xs">
              {userName ? userName.trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join("") : "?"}
            </div>
          </button>
          
          {showUserMenu && (
            <div className="absolute top-full right-0 mt-2 bg-white border border-bd shadow-lg rounded-xl overflow-hidden min-w-[160px]">
              <div className="py-3 px-4 bg-carbon-04 border-b border-bd">
                <div className="font-bold text-sm">{userName || "Cook"}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted mt-0.5">{userProfile?.role || "Staff"}</div>
              </div>
              <button className="flex items-center gap-2 w-full text-left py-3 px-4 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors" onClick={() => signOut(auth)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      {isAdmin && (
        <div className="absolute top-14 left-0 w-full bg-accent text-white py-1.5 px-6 flex justify-between items-center z-40 text-xs font-bold shadow-md">
          <span>Viewing as Cook</span>
          <button 
            onClick={onExitCookView}
            className="bg-white text-accent px-3 py-1 rounded-md hover:bg-carbon-04 transition-colors"
          >
            Exit Cook View
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 overflow-y-auto ${isAdmin ? 'pt-24' : 'pt-14'} bg-bg relative`}>
        {view === "dashboard" && (
          <Dashboard
            events={events} 
            userName={userName} 
            isOwner={false} 
            canEdit={false}
            compact={true}
            onSelect={goToSheet}
            onOpenMasterPrep={null}
            onNew={null}
            onDuplicate={null}
            onArchive={null}
            onPrint={id => { setActiveId(id); setView("sheet"); setTimeout(() => setShowPrintModal(true), 100); }}
            onDelete={null}
            cookMode={true}
          />
        )}

        {view === "sheet" && active && (
          <div className="max-w-[1200px] mx-auto py-8 px-6">
            <button 
              onClick={() => setView("dashboard")}
              className="mb-6 flex items-center gap-2 text-carbon-200 font-bold hover:text-carbon-300 transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-bd"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
              Back to Dashboard
            </button>
            <PrepSheet 
              event={active} 
              ING={ING} 
              RECIPES={RECIPES} 
              canEdit={false}
              onUpdateItem={(iid, p) => ops.updateItem(active.id, iid, p, events)}
              onPrint={() => setShowPrintModal(true)}
              printMode={false}
            />
          </div>
        )}

        {view === "prep_recipes" && (
          <div className="max-w-[1200px] mx-auto py-8 px-6">
            <h2 className="text-2xl font-extrabold mb-6">Prep Recipes</h2>
            <PrepRecipeList 
              PREP_RECIPES={PREP_RECIPES} 
              onEdit={(id) => setRecipeStack([{ type: 'prep', id }])} 
              onNew={null} 
              isOwner={false} 
              onBulkImport={null} 
              canEdit={false} 
            />
          </div>
        )}

        {view === "plate_recipes" && (
          <div className="max-w-[1200px] mx-auto py-8 px-6">
            <h2 className="text-2xl font-extrabold mb-6">Plate Recipes</h2>
            <RecipeList 
              RECIPES={RECIPES} 
              onEdit={(id) => setRecipeStack([{ type: 'plate', id }])} 
              onNew={null} 
              isOwner={false} 
              canEdit={false} 
            />
          </div>
        )}
      </main>

      {recipeStack.length > 0 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex justify-center items-start pt-10 overflow-y-auto pb-10">
          <div className="relative">
            {recipeStack.length > 1 && (
              <button 
                onClick={() => setRecipeStack(prev => prev.slice(0, -1))}
                className="absolute -top-12 left-0 flex items-center gap-2 text-white hover:text-carbon-50 transition-colors font-bold"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                Back to {recipeStack[recipeStack.length - 2].type === 'plate' ? 'Plate Recipe' : 'Prep Recipe'}
              </button>
            )}
            
            {recipeStack[recipeStack.length - 1].type === 'prep' ? (
              <RecipeViewer 
                recipe={PREP_RECIPES[recipeStack[recipeStack.length - 1].id]} 
                onClose={() => setRecipeStack([])} 
                PREP_RECIPES={PREP_RECIPES}
                onOpenSubRecipe={(id) => setRecipeStack(prev => [...prev, { type: 'prep', id }])}
              />
            ) : (
              <PlateRecipeViewer 
                recipe={RECIPES[recipeStack[recipeStack.length - 1].id]} 
                onClose={() => setRecipeStack([])} 
                PREP_RECIPES={PREP_RECIPES}
                onOpenSubRecipe={(id) => setRecipeStack(prev => [...prev, { type: 'prep', id }])}
              />
            )}
          </div>
        </div>
      )}

      {showPrintModal && active && (
        <PrintModal 
          event={active} 
          onClose={() => setShowPrintModal(false)} 
          ING={ING} 
          RECIPES={RECIPES}
        />
      )}
    </div>
  );
}
