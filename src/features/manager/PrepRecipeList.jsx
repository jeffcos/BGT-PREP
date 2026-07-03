import React, { useState, useRef } from "react";
import { parseRecipeExcel } from "../../utils/excelParser";
import { storage } from "../../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { GROUPS, GROUP_ORDER } from "../../data/constants";

export function PrepRecipeList({ PREP_RECIPES, onEdit, onNew, isOwner, onBulkImport, canEdit = true }) {
  const [filter, setFilter] = useState("");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);
  
  const handleImport = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const recipesMap = {};
    let errorLog = [];
    
    for (let i = 0; i < files.length; i++) {
      setImportStatus(`Importing ${i + 1} of ${files.length}: ${files[i].name}...`);
      try {
        const result = await parseRecipeExcel(files[i]);
        if (result && result.key) {
          if (result.imageBlob) {
            setImportStatus(`Extracting photo for ${files[i].name}...`);
            try {
              const filename = `recipes/${result.key}-${Date.now()}.${result.imageExt || "jpg"}`;
              const storageRef = ref(storage, filename);
              const metadata = { contentType: result.imageExt === "png" ? "image/png" : "image/jpeg" };
              await uploadBytes(storageRef, result.imageBlob, metadata);
              const url = await getDownloadURL(storageRef);
              result.data.image = url;
            } catch (imgErr) {
              console.warn("Failed to upload extracted image", imgErr);
              errorLog.push(`Failed to upload photo for ${files[i].name}: ${imgErr.message}`);
            }
          }
          recipesMap[result.key] = result.data;
        }
      } catch (err) {
        console.error("Failed to parse file", files[i].name, err);
        errorLog.push(`Failed to parse ${files[i].name}: ${err.message}`);
      }
    }
    
    if (Object.keys(recipesMap).length > 0 && onBulkImport) {
      onBulkImport(recipesMap);
      if (errorLog.length > 0) {
        alert(`Imported ${Object.keys(recipesMap).length} recipes, but with some issues:\n\n` + errorLog.join("\n"));
      } else {
        alert(`Successfully imported ${Object.keys(recipesMap).length} recipes!`);
      }
    } else {
      alert("No valid recipes found or import failed entirely.\n\nErrors:\n" + errorLog.join("\n"));
    }
    
    setImportStatus(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const keys = Object.keys(PREP_RECIPES).filter(k => 
    k.toLowerCase().includes(filter.toLowerCase()) &&
    (groupFilter === "ALL" || PREP_RECIPES[k].group === groupFilter)
  );
  
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-3xl font-extrabold text-carbon-300 leading-tight mb-2">Prep Recipes</div>
          <div className="text-sm font-semibold text-carbon-50 mb-10">{Object.keys(PREP_RECIPES).length} recipes</div>
        </div>
        <div className="flex gap-2">
          {canEdit && onBulkImport && (
            <button 
              className="bg-white border border-bd text-carbon-300 px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer hover:bg-black/5 shadow-sm transition-colors flex items-center gap-2" 
              onClick={() => fileInputRef.current?.click()}
              disabled={importStatus !== null}
            >
              {importStatus !== null ? importStatus : "Bulk Import Excel"}
            </button>
          )}
          {canEdit && onNew && (
            <button 
              className="bg-accent text-white border-none px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer hover:bg-carbon-300 shadow-sm transition-colors" 
              onClick={onNew}
            >
              + Add New Prep Recipe
            </button>
          )}
        </div>
      </div>
      
      <input 
        type="file" 
        multiple 
        accept=".xlsx,.xls,.csv" 
        ref={fileInputRef} 
        onChange={handleImport} 
        className="hidden" 
      />
      
      <div className="flex gap-2 flex-wrap mb-4">
        {["ALL", ...GROUP_ORDER].map(g => (
          <button 
            key={g} 
            onClick={() => setGroupFilter(g)} 
            className={`px-2.5 py-1 rounded-full border-none cursor-pointer text-[11px] font-bold transition-all ${groupFilter === g ? "text-white" : "bg-bg text-carbon-100 hover:bg-carbon-08"}`} 
            style={groupFilter === g ? { background: GROUPS[g]?.color || "#334155" } : {}}
          >
            {g === "ALL" ? "All" : GROUPS[g]?.label.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="mb-6">
        <input 
          type="text" 
          placeholder="Search prep recipes..." 
          className="w-full max-w-sm px-4 py-3 rounded-xl border border-bd text-sm focus:outline-none focus:border-accent"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
        {keys.map(key => {
          const r = PREP_RECIPES[key];
          return (
            <div 
              key={key} 
              className="bg-white border border-bd rounded-2xl p-5 cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,.04)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,.08)] hover:border-[#D4CCC2] transition-all flex flex-col" 
              onClick={() => onEdit(key)}
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <div className="text-[17px] font-extrabold text-carbon-300 leading-tight">{r.name}</div>
              </div>
              <div className="text-[12px] font-bold text-carbon-100 mb-3 bg-carbon-04 inline-block px-2 py-1 rounded w-max">
                Yield: {r.yield?.amount} {r.yield?.unit}
              </div>
              <div className="text-xs font-semibold text-muted leading-relaxed line-clamp-2 flex-1">
                {r.ingredients?.map(i => i.name).join(", ")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
