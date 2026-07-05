import React, { useState, useEffect, useRef } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function UserMenu({ userName, isOwner, isMgr, collapsed, onForceCookView }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const initials = userName
    ? userName.trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join("")
    : "?";

  const roleLabel = isOwner ? "Admin" : isMgr ? "Manager" : "Staff";

  if (collapsed) {
    return (
      <div className={`mt-auto pt-4 border-t border-bd px-2`}>
        <div className="flex justify-center">
          <div
            className="w-8 h-8 rounded-full bg-carbon-300 text-white flex items-center justify-center cursor-pointer text-[12px] font-bold"
            title={userName || "User"}
            onClick={() => setOpen(v => !v)}
          >
            {initials}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`mt-auto pt-4 border-t border-bd px-3`}>
      <div className="w-full relative" ref={menuRef}>
        <div className={`cursor-pointer w-full rounded-xl flex items-center justify-start py-2 px-3 transition-colors ${open ? "bg-black/10" : "bg-transparent"}`} onClick={() => setOpen(v => !v)}>
          <div className="w-8 h-8 rounded-full bg-carbon-300 text-white flex items-center justify-center mr-2.5 shrink-0">
            {initials}
          </div>
          <div className="flex-1 text-left overflow-hidden">
            <div className="text-[13px] font-bold text-carbon-300 whitespace-nowrap overflow-hidden text-ellipsis">{userName || "User"}</div>
            <div className="text-[11px] text-carbon-50 whitespace-nowrap overflow-hidden text-ellipsis">{roleLabel}</div>
          </div>
          <div className="text-carbon-50">⋮</div>
        </div>
        {open && (
          <div className="absolute bottom-full mb-2 left-0 w-full bg-white border border-[#D4CCC2] rounded-xl z-[9999] shadow-lg min-w-[160px] overflow-hidden">
            <div className="py-2.5 px-3.5">
              <div className="font-semibold text-txt text-[13px]">{userName || "User"}</div>
            </div>
            <div className="h-px bg-bd my-1" />
            {onForceCookView && (
              <button className="flex items-center gap-2 w-full py-2.5 px-3.5 text-[13px] font-medium text-carbon-200 hover:bg-black/5 transition-colors" onClick={() => { setOpen(false); onForceCookView(); }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                Preview Cook App
              </button>
            )}
            <button className="flex items-center gap-2 w-full py-2.5 px-3.5 text-[13px] font-medium text-red hover:bg-red-bg transition-colors" onClick={() => { setOpen(false); signOut(auth); }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
