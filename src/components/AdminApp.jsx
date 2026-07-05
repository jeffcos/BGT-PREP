import React, { useState, useEffect } from "react";
import { flushSync } from "react-dom";
import { useAppContext } from "../context/AppContext";
import useAdminRouter from "../hooks/useAdminRouter";
import AdminSidebar from "./AdminSidebar";
import UserMenu from "./UserMenu";
import Dashboard from "./Dashboard";
import PrepSheet from "./PrepSheet";
import MenuBuilder from "./MenuBuilder";
import CalendarView from "./CalendarView";
import { EventForm } from "./EventForm";
import StepRail from "./StepRail";
import ReviewScreen from "./ReviewScreen";
import PastEvents from "./PastEvents";
import MasterPrepSheet from "./MasterPrepSheet";
import { RecipeList, RecipeEditor, IngredientManager, GuideView, RecycleBinView, PrepRecipeList, PrepRecipeEditor } from "../features/manager/index";
import UserManagement from "./UserManagement";
import AuditLog from "./AuditLog";
import { PrintModal, EditEventModal } from "./modals";
import { calcPrepList } from "../utils/calc";
import { useToast } from "./Toast";

export default function AdminApp({ onForceCookView }) {
  const {
    activeEvents: events,
    ops,
    ING,
    RECIPES,
    PREP_RECIPES,
    userName,
    isOwner,
    isMgr,
    devData,
    mutDev,
    currentUserId
  } = useAppContext();

  const canEdit = isMgr || isOwner;
  const toast = useToast();
  const [state, dispatch] = useAdminRouter();
  const { view, activeId, pendingSelections, pendingCalcItems, showPrintModal, showEditModal, printMode, editingRecipe, editingPrepRecipe } = state;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const check = () => setSidebarCollapsed(window.innerWidth < 900);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (view === "sheet") {
      setSidebarCollapsed(true);
    } else if (view === "dashboard") {
      setSidebarCollapsed(window.innerWidth < 900);
    }
  }, [view]);

  // ─── Config Mutations ──────────────────────────────────────────────────────

  const saveRecipe = (key, recipe) => { mutDev(p => ({ ...p, customRecipes: { ...p.customRecipes, [key]: recipe } })); dispatch({ type: "CLEAR_EDITING_RECIPE" }); };
  const deleteRecipe = key => { mutDev(p => { const cr = { ...p.customRecipes }; delete cr[key]; const del = [...(p.deletedRecipes || [])]; if (!del.includes(key)) del.push(key); return { ...p, customRecipes: cr, deletedRecipes: del }; }); };
  const savePrepRecipe = (key, recipe) => { mutDev(p => ({ ...p, customPrepRecipes: { ...p.customPrepRecipes, [key]: recipe } })); dispatch({ type: "CLEAR_EDITING_PREP_RECIPE" }); };
  const bulkSavePrepRecipes = (recipesMap) => { mutDev(p => ({ ...p, customPrepRecipes: { ...p.customPrepRecipes, ...recipesMap } })); };
  const deletePrepRecipe = key => { mutDev(p => { const cpr = { ...p.customPrepRecipes }; delete cpr[key]; const del = [...(p.deletedPrepRecipes || [])]; if (!del.includes(key)) del.push(key); return { ...p, customPrepRecipes: cpr, deletedPrepRecipes: del }; }); };
  const saveIngredient = (name, cfg) => mutDev(p => ({ ...p, customIngredients: { ...p.customIngredients, [name]: cfg } }));
  const updateIngredient = (oldName, newName, cfg) => { mutDev(p => { const ci = { ...p.customIngredients }; if (oldName !== newName) delete ci[oldName]; ci[newName] = cfg; return { ...p, customIngredients: ci }; }); };
  const deleteIngredient = name => { mutDev(p => { const ci = { ...p.customIngredients }; delete ci[name]; const del = [...(p.deletedIngredients || [])]; if (!del.includes(name)) del.push(name); return { ...p, customIngredients: ci, deletedIngredients: del }; }); };

  // ─── Event Handlers ────────────────────────────────────────────────────────

  const active = events.find(e => e.id === activeId) || null;

  const goToSheet = id => {
    const ev = events.find(e => e.id === id);
    if (ev?.draft && ev?.menuSelections?.length > 0) {
      const ci = calcPrepList(ev.menuSelections, ING, RECIPES, PREP_RECIPES);
      dispatch({ type: "GO_REVIEW", id, selections: ev.menuSelections, calcItems: ci });
    } else {
      dispatch({ type: "GO_SHEET", id });
    }
  };

  const handleCreate = async (data) => {
    try {
      const ev = await ops.createEvent(data);
      dispatch({ type: "SET_ACTIVE_ID", id: ev.id });
      setTimeout(() => dispatch({ type: "GO_MENU" }), 50);
    } catch (e) {
      toast.error(e.message || "Failed to create event");
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const ev = await ops.duplicateEvent(id, events);
      if (ev) { dispatch({ type: "GO_SHEET", id: ev.id }); toast.success("Event duplicated"); }
    } catch (e) {
      toast.error(e.message || "Failed to duplicate event");
    }
  };

  const handleDelete = async (id) => {
    try {
      const ev = events.find(e => e.id === id);
      await ops.deleteEvent(id, ev?.name);
      dispatch({ type: "GO_DASHBOARD" });
    } catch (e) {
      toast.error(e.message || "Failed to delete event");
    }
  };

  const handleNavigate = (v) => {
    const navMap = {
      dashboard: "GO_DASHBOARD", master_prep: "GO_MASTER_PREP", calendar: "GO_CALENDAR",
      past: "GO_PAST", recipes: "GO_RECIPES", prep_recipes: "GO_PREP_RECIPES",
      ingredients: "GO_INGREDIENTS", guide: "GO_GUIDE", team: "GO_TEAM",
      audit: "GO_AUDIT", recycle: "GO_RECYCLE", create: "GO_CREATE",
      sheet: "GO_SHEET", menu: "GO_MENU",
    };
    dispatch({ type: navMap[v] || "GO_DASHBOARD" });
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen w-full overflow-hidden print:block print:h-auto print:overflow-visible">
      <AdminSidebar
        view={view}
        canEdit={canEdit}
        isOwner={isOwner}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(v => !v)}
        onNavigate={handleNavigate}
      >
        <UserMenu
          userName={userName}
          isOwner={isOwner}
          isMgr={isMgr}
          collapsed={sidebarCollapsed}
          onForceCookView={onForceCookView}
        />
      </AdminSidebar>

      <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-transparent print:overflow-visible">

        {view === "dashboard" && (
          <Dashboard
            events={events} userName={userName} isOwner={isOwner} canEdit={canEdit}
            compact={sidebarCollapsed}
            onSelect={goToSheet}
            onOpenMasterPrep={() => dispatch({ type: "GO_MASTER_PREP" })}
            onNew={canEdit ? () => dispatch({ type: "GO_CREATE" }) : null}
            onDuplicate={canEdit ? handleDuplicate : null}
            onArchive={canEdit ? id => ops.archiveEvent(id, events) : null}
            onPrint={id => { dispatch({ type: "SET_ACTIVE_ID", id }); dispatch({ type: "GO_SHEET", id }); setTimeout(() => dispatch({ type: "SHOW_PRINT_MODAL" }), 100); }}
            onDelete={canEdit ? id => { if (events.find(e => e.id === id)) handleDelete(id); } : null}
          />
        )}

        {view === "master_prep" && (
          <MasterPrepSheet events={events} PREP_RECIPES={PREP_RECIPES} ops={ops} canEdit={canEdit} />
        )}

        {view === "create" && (
          <div className="max-w-[800px] mx-auto py-12 px-6">
            <StepRail current={0} />
            <EventForm onSubmit={handleCreate} onCancel={() => dispatch({ type: "GO_DASHBOARD" })} />
          </div>
        )}

        {view === "menu" && active && (
          <MenuBuilder event={active} RECIPES={RECIPES} ING={ING} PREP_RECIPES={PREP_RECIPES}
            onApply={async (selections, prepList) => { dispatch({ type: "GO_REVIEW", selections, calcItems: prepList }); }}
            onSkip={() => dispatch({ type: "GO_SHEET", id: activeId })}
            onBack={() => dispatch({ type: "GO_CREATE" })}
          />
        )}

        {view === "review" && active && (
          <ReviewScreen
            event={active} selections={pendingSelections} calcItems={pendingCalcItems}
            ING={ING} RECIPES={RECIPES}
            onGenerate={async () => { await ops.applyMenu(active.id, pendingSelections, pendingCalcItems, events); await ops.updateEvent(active.id, { draft: false }, active.name); dispatch({ type: "GO_SHEET", id: activeId }); }}
            onSaveDraft={async () => { await ops.updateEvent(active.id, { draft: true }, active.name); dispatch({ type: "GO_DASHBOARD" }); }}
            onEditDetails={() => dispatch({ type: "GO_CREATE" })}
            onEditMenu={() => dispatch({ type: "GO_MENU" })}
            onCancel={() => dispatch({ type: "GO_DASHBOARD" })}
          />
        )}

        {view === "sheet" && active && (
          <PrepSheet event={active} ING={ING} RECIPES={RECIPES} canEdit={canEdit}
            onUpdate={canEdit ? p => ops.updateEvent(active.id, p, active.name) : null}
            onUpdateItem={(iid, p) => ops.updateItem(active.id, iid, p, events)}
            onRemoveItem={canEdit ? iid => ops.removeItem(active.id, iid, events) : null}
            onAddItems={canEdit ? items => ops.addItems(active.id, items, events) : null}
            onEdit={canEdit ? () => dispatch({ type: "SHOW_EDIT_MODAL" }) : null}
            onEditMenu={canEdit ? () => dispatch({ type: "GO_MENU" }) : null}
            onPrint={() => dispatch({ type: "SHOW_PRINT_MODAL" })}
            onDelete={canEdit ? () => { if (confirm("Delete this event?")) handleDelete(active.id); } : null}
            printMode={printMode}
          />
        )}

        {view === "past" && (
          <div className="max-w-[1200px] mx-auto py-6 px-5">
            <PastEvents
              onSelect={goToSheet}
              onDuplicate={handleDuplicate}
            />
          </div>
        )}

        {view === "calendar" && (
          <CalendarView
            events={events}
            onSelect={goToSheet}
          />
        )}

        {view === "recipes" && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            {editingRecipe ?
              <RecipeEditor 
                recipeKey={editingRecipe === "new" ? null : editingRecipe} 
                recipe={editingRecipe === "new" ? null : RECIPES[editingRecipe]} 
                ING={ING} 
                PREP_RECIPES={PREP_RECIPES}
                onSave={canEdit ? saveRecipe : null} 
                onDelete={canEdit && isOwner && editingRecipe !== "new" ? () => { deleteRecipe(editingRecipe); dispatch({ type: "CLEAR_EDITING_RECIPE" }); } : null}
                onCancel={() => dispatch({ type: "CLEAR_EDITING_RECIPE" })} 
                isOwner={isOwner} 
                events={events}
                canEdit={canEdit}
              /> :
              <RecipeList RECIPES={RECIPES} onEdit={(key) => dispatch({ type: "EDIT_RECIPE", key })} onNew={canEdit ? () => dispatch({ type: "EDIT_RECIPE", key: "new" }) : null} isOwner={isOwner} canEdit={canEdit} />
            }
          </div>
        )}

        {view === "prep_recipes" && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            {editingPrepRecipe ?
              <PrepRecipeEditor 
                recipeKey={editingPrepRecipe === "new" ? null : editingPrepRecipe} 
                initialData={editingPrepRecipe === "new" ? null : PREP_RECIPES[editingPrepRecipe]} 
                ING={ING}
                PREP_RECIPES={PREP_RECIPES}
                onSave={canEdit ? savePrepRecipe : null} 
                onDelete={canEdit && isOwner && editingPrepRecipe !== "new" ? () => { deletePrepRecipe(editingPrepRecipe); dispatch({ type: "CLEAR_EDITING_PREP_RECIPE" }); } : null}
                onCancel={() => dispatch({ type: "CLEAR_EDITING_PREP_RECIPE" })}
                canEdit={canEdit}
              /> :
              <PrepRecipeList PREP_RECIPES={PREP_RECIPES} onEdit={(key) => dispatch({ type: "EDIT_PREP_RECIPE", key })} onNew={canEdit ? () => dispatch({ type: "EDIT_PREP_RECIPE", key: "new" }) : null} isOwner={isOwner} onBulkImport={canEdit ? bulkSavePrepRecipes : null} canEdit={canEdit} />
            }
          </div>
        )}

        {view === "ingredients" && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            <IngredientManager ING={ING} customKeys={Object.keys(devData.customIngredients || {})} onSave={canEdit ? saveIngredient : null} onUpdate={canEdit ? updateIngredient : null} onDelete={canEdit ? deleteIngredient : null} isOwner={isOwner} RECIPES={RECIPES} canEdit={canEdit} />
          </div>
        )}

        {view === "guide" && (
          <div className="max-w-[1200px] mx-auto py-6 px-5">
            <GuideView />
          </div>
        )}

        {view === "team" && isOwner && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            <UserManagement currentUserId={currentUserId} />
          </div>
        )}

        {view === "audit" && isOwner && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            <AuditLog />
          </div>
        )}

        {view === "recycle" && isOwner && (
          <div className="max-w-none w-full mx-auto py-6 px-5">
            <RecycleBinView />
          </div>
        )}

        {showPrintModal && <PrintModal onClose={() => dispatch({ type: "HIDE_PRINT_MODAL" })} onPrint={(mode) => {
          flushSync(() => {
            dispatch({ type: "SET_PRINT_MODE", mode });
          });
          setTimeout(() => {
            window.print();
            dispatch({ type: "CLEAR_PRINT_MODE" });
          }, 10);
        }} />}
        {showEditModal && active && (
          <EditEventModal
            event={active}
            onSave={async p => { await ops.updateEvent(active.id, p, active.name); dispatch({ type: "HIDE_EDIT_MODAL" }); }}
            onClose={() => dispatch({ type: "HIDE_EDIT_MODAL" })}
          />
        )}
      </main>
    </div>
  );
}
