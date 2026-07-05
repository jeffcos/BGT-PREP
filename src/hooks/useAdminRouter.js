import { useReducer } from "react";

const initialState = {
  view: "dashboard",
  activeId: null,
  pendingSelections: [],
  pendingCalcItems: [],
  showPrintModal: false,
  showEditModal: false,
  printMode: null,
  editingRecipe: null,
  editingPrepRecipe: null,
};

function adminReducer(state, action) {
  switch (action.type) {
    case "GO_DASHBOARD":
      return { ...state, view: "dashboard", editingRecipe: null, editingPrepRecipe: null };
    case "GO_SHEET":
      return { ...state, view: "sheet", activeId: action.id, editingRecipe: null, editingPrepRecipe: null };
    case "GO_MENU":
      return { ...state, view: "menu", activeId: action.id ?? state.activeId };
    case "GO_REVIEW":
      return { ...state, view: "review", activeId: action.id ?? state.activeId, pendingSelections: action.selections, pendingCalcItems: action.calcItems };
    case "GO_CREATE":
      return { ...state, view: "create" };
    case "GO_CALENDAR":
      return { ...state, view: "calendar", editingRecipe: null, editingPrepRecipe: null };
    case "GO_PAST":
      return { ...state, view: "past", editingRecipe: null, editingPrepRecipe: null };
    case "GO_MASTER_PREP":
      return { ...state, view: "master_prep", editingRecipe: null, editingPrepRecipe: null };
    case "GO_RECIPES":
      return { ...state, view: "recipes", editingRecipe: null, editingPrepRecipe: null };
    case "EDIT_RECIPE":
      return { ...state, view: "recipes", editingRecipe: action.key };
    case "GO_PREP_RECIPES":
      return { ...state, view: "prep_recipes", editingRecipe: null, editingPrepRecipe: null };
    case "EDIT_PREP_RECIPE":
      return { ...state, view: "prep_recipes", editingPrepRecipe: action.key };
    case "GO_INGREDIENTS":
      return { ...state, view: "ingredients", editingRecipe: null, editingPrepRecipe: null };
    case "GO_GUIDE":
      return { ...state, view: "guide", editingRecipe: null, editingPrepRecipe: null };
    case "GO_TEAM":
      return { ...state, view: "team", editingRecipe: null, editingPrepRecipe: null };
    case "GO_AUDIT":
      return { ...state, view: "audit", editingRecipe: null, editingPrepRecipe: null };
    case "GO_RECYCLE":
      return { ...state, view: "recycle", editingRecipe: null, editingPrepRecipe: null };
    case "SHOW_PRINT_MODAL":
      return { ...state, showPrintModal: true };
    case "HIDE_PRINT_MODAL":
      return { ...state, showPrintModal: false };
    case "SET_PRINT_MODE":
      return { ...state, printMode: action.mode, showPrintModal: false };
    case "CLEAR_PRINT_MODE":
      return { ...state, printMode: null };
    case "SHOW_EDIT_MODAL":
      return { ...state, showEditModal: true };
    case "HIDE_EDIT_MODAL":
      return { ...state, showEditModal: false };
    case "CLEAR_EDITING_RECIPE":
      return { ...state, editingRecipe: null };
    case "CLEAR_EDITING_PREP_RECIPE":
      return { ...state, editingPrepRecipe: null };
    case "SET_ACTIVE_ID":
      return { ...state, activeId: action.id };
    default:
      return state;
  }
}

export default function useAdminRouter() {
  return useReducer(adminReducer, initialState);
}
