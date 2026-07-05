import React from "react";
import SidebarIcon from "./SidebarIcon";
import Logo from "./Logo";

export default function AdminSidebar({ view, canEdit, isOwner, collapsed, onToggleCollapse, onNavigate, children }) {
  const sidebarItems = [];
  sidebarItems.push({ type: "header", l: "Operations" });
  sidebarItems.push({ v: "dashboard", l: "Dashboard", icon: "dashboard" });
  sidebarItems.push({ v: "master_prep", l: "Master Prep", icon: "sheet" });
  sidebarItems.push({ v: "calendar", l: "Calendar", icon: "calendar" });
  if (view === "sheet" || view === "menu" || view === "review") {
    sidebarItems.push({ v: "sheet", l: "Prep Sheet", icon: "sheet" });
    if (canEdit) sidebarItems.push({ v: "menu", l: "Menu Builder", icon: "menu" });
  } else {
    if (canEdit) sidebarItems.push({ v: "past", l: "Past Events", icon: "past" });
  }
  
  sidebarItems.push({ type: "header", l: "Database" });
  if (canEdit) sidebarItems.push({ v: "recipes", l: "Plate Recipes", icon: "recipes" });
  if (canEdit) sidebarItems.push({ v: "ingredients", l: "Components", icon: "ingredients" });
  sidebarItems.push({ v: "prep_recipes", l: "Prep Recipes", icon: "recipes" });
  if (canEdit) sidebarItems.push({ v: "guide", l: "Guide", icon: "guide" });
  
  if (isOwner) {
    sidebarItems.push({ type: "header", l: "Admin" });
    sidebarItems.push({ v: "team", l: "Team", icon: "team" });
    sidebarItems.push({ v: "audit", l: "Audit Log", icon: "audit" });
    sidebarItems.push({ v: "recycle", l: "Recycle Bin", icon: "recycle" });
  }

  return (
    <aside className={`print:hidden ${collapsed ? 'w-[60px]' : 'w-[220px]'} bg-surface-sidebar border-r border-bd flex flex-col py-6 shrink-0 z-[100] backdrop-blur-md transition-all duration-300 overflow-visible relative`}>
      <button
        className="absolute -right-3 top-6 z-[101] w-6 h-6 rounded-full bg-white border border-bd shadow-sm flex items-center justify-center text-carbon-200 hover:bg-carbon-08 transition-colors text-xs"
        onClick={onToggleCollapse}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? '›' : '‹'}
      </button>
      <div className={`mb-10 flex items-center ${collapsed ? 'justify-center px-2' : 'px-4'}`}>
        {!collapsed && <Logo onClick={() => onNavigate("dashboard")} />}
      </div>
      <nav className="flex flex-col gap-1 flex-1 overflow-y-auto no-scrollbar px-2">
        {sidebarItems.map((item, idx) => {
          if (item.type === "header") {
            if (collapsed) return <div key={`hdr-${idx}`} className="h-px bg-bd mx-1 my-2 opacity-50" />;
            return (
              <div key={`hdr-${idx}`} className="text-[9px] font-extrabold text-muted uppercase tracking-[.12em] mx-1 mt-4 mb-1.5 opacity-80">
                {item.l}
              </div>
            );
          }
          const { v, l, icon, stub } = item;
          return (
            <button
              key={v}
              title={collapsed ? l : undefined}
              className={`border-none py-3 rounded-xl text-[14px] font-bold cursor-pointer transition-all duration-200 flex items-center ${collapsed ? 'justify-center px-0' : 'px-3 text-left'} ${view === v ? "bg-[#B45F43] text-white shadow-custom" : "bg-transparent text-carbon-200 hover:bg-black/5 hover:text-carbon-300"}`}
              style={{ opacity: stub ? 0.5 : 1 }}
              onClick={() => { if (!stub) onNavigate(v); }}
            >
              <span className={`${collapsed ? '' : 'mr-3.5'} w-5 h-5 inline-flex items-center justify-center shrink-0`}><SidebarIcon name={icon} /></span>
              {!collapsed && l}
            </button>
          );
        })}
      </nav>
      {children}
    </aside>
  );
}
