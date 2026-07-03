import React, { useState } from "react";
import { RECIPE_CATS } from "../../data/constants";
import { ImageUploader } from "./ImageUploader";
import { getRecipeImpact } from "./utils";

export function RecipeEditor({ recipeKey, recipe, ING, PREP_RECIPES, onSave, onDelete, onCancel, isOwner, events, canEdit = true }) {
  const [label, setLabel] = useState(recipe?.label || "");
  const [cat, setCat] = useState(recipe?.cat || "TACOS");
  const [sw, setSw] = useState(recipe?.servingWord || "serving");
  const [image, setImage] = useState(recipe?.image || "");
  const [desc, setDesc] = useState(recipe?.desc || "");
  const [allergies, setAllergies] = useState(recipe?.allergies || "");
  const [notes, setNotes] = useState(recipe?.notes || "");
  const [ings, setIngs] = useState(recipe?.ingredients?.map(i => ({ ...i, type: "oz" in i ? "oz" : "ea" })) || []);
  
  const addIng = () => setIngs(p => [...p, { name: "", oz: 0, type: "oz" }]);
  const delIng = i => setIngs(p => p.filter((_, j) => j !== i));
  const updIng = (i, k, v) => setIngs(p => p.map((ing, j) => j !== i ? ing : { ...ing, [k]: v }));
  const setType = (i, t) => setIngs(p => p.map((ing, j) => j !== i ? ing : { name: ing.name, type: t, [t]: parseFloat(ing[ing.type] || 0) || 0 }));
  
  const handleSave = () => {
    if (!label) return;
    const key = recipeKey || label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const cleanIngs = ings.filter(i => i.name).map(i => { const out = { name: i.name }; if (i.type === "oz") out.oz = parseFloat(i.oz) || 0; else out.ea = parseFloat(i.ea) || 0; return out; });
    onSave(key, { label, cat, servingWord: sw, image, desc, allergies, notes, ingredients: cleanIngs });
  };
  
  const ingNames = Array.from(new Set([
    ...Object.keys(ING || {}), 
    ...Object.values(PREP_RECIPES || {}).map(r => r.name)
  ])).filter(Boolean).sort();
  
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-4">
        <button className="bg-transparent border-none text-accent font-bold text-[13px] cursor-pointer hover:bg-black/5 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1" onClick={onCancel}>
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          Back
        </button>
        <div><div className="text-3xl font-extrabold text-carbon-300 leading-tight mb-2">{recipeKey && recipeKey !== "new" ? "Edit Plate Recipe" : "New Plate Recipe"}</div></div>
      </div>
      <div className="bg-white border border-bd rounded-2xl p-6 shadow-sm mb-6 print:hidden">
        <div className="grid grid-cols-[2fr_1fr] gap-6 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 col-span-2"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Plate Recipe Name *</label><input className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-white text-[13px] outline-none focus:border-accent transition-colors" placeholder="e.g. Lobster Taco" value={label} onChange={e => setLabel(e.target.value)} disabled={!canEdit}/></div>
            <div className="flex flex-col gap-1.5 col-span-2"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Description</label><textarea className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-white text-[13px] outline-none focus:border-accent transition-colors" placeholder="General overview..." value={desc} onChange={e => setDesc(e.target.value)} disabled={!canEdit}/></div>
            <div className="flex flex-col gap-1.5 col-span-2"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Allergies</label><textarea className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-[#FEF2F2] text-[13px] outline-none focus:border-accent transition-colors" placeholder="e.g. Dairy, Nuts..." value={allergies} onChange={e => setAllergies(e.target.value)} disabled={!canEdit}/></div>
            <div className="flex flex-col gap-1.5 col-span-2"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Chef Notes</label><textarea className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-[#FEF3C7] text-[13px] outline-none focus:border-accent transition-colors" placeholder="Warnings, tips..." value={notes} onChange={e => setNotes(e.target.value)} disabled={!canEdit}/></div>
            <div className="flex flex-col gap-1.5"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Category</label><select className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-white text-[13px] outline-none focus:border-accent transition-colors" value={cat} onChange={e => setCat(e.target.value)} disabled={!canEdit}>{RECIPE_CATS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div className="flex flex-col gap-1.5"><label className="text-[10px] font-bold text-muted uppercase tracking-widest">Serving Word</label><input className="w-full box-border px-3.5 py-2.5 rounded-xl border border-bd bg-white text-[13px] outline-none focus:border-accent transition-colors" placeholder="taco, bowl, piece…" value={sw} onChange={e => setSw(e.target.value)} disabled={!canEdit}/></div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-1.5">Recipe Photo</label>
            <div className="w-full aspect-square rounded-2xl overflow-hidden border border-bd bg-carbon-04">
              {canEdit ? (
                <ImageUploader currentImage={image} onImageUpload={setImage} className="w-full h-full border-none rounded-none" />
              ) : (
                image ? <img src={image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted text-xs">No image</div>
              )}
            </div>
          </div>
        </div>

        <div className="text-[13px] font-bold mb-2.5 text-carbon-300">Ingredients <span className="text-[11px] font-normal text-muted">— amounts per 1 serving</span></div>
        <div className="grid grid-cols-[2fr_1fr_100px_40px] gap-2 mb-2 text-[10px] font-extrabold text-muted uppercase tracking-widest px-2"><span>Ingredient</span><span>Amount</span><span>Unit Type</span><span /></div>
        {ings.map((ing, i) => {
          const isSubRecipe = Object.values(PREP_RECIPES || {}).some(r => r.name?.toLowerCase() === ing.name?.toLowerCase());
          const isRawIng = Object.keys(ING || {}).some(k => k.toLowerCase() === ing.name?.toLowerCase());
          const notFound = ing.name && !isSubRecipe && !isRawIng;
          
          return (
          <div key={i} className="grid grid-cols-[2fr_1fr_100px_40px] gap-2 mb-2 items-center">
            <div className="relative flex items-center">
              <input list={`il-${i}`} className={`w-full box-border pl-8 pr-2 py-1.5 rounded-xl border ${notFound ? 'border-red-400 bg-red-50' : 'border-bd bg-white'} text-xs outline-none focus:border-accent transition-colors`} placeholder="Ingredient name…" value={ing.name} onChange={e => updIng(i, "name", e.target.value)} disabled={!canEdit}/>
              <div className="absolute left-2.5 flex items-center justify-center pointer-events-none">
                {isSubRecipe && <div title="Sub-Recipe" className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></div>}
                {isRawIng && !isSubRecipe && <div title="Raw Ingredient" className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg></div>}
                {notFound && <div title="Not in system" className="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>}
              </div>
            </div>
            <datalist id={`il-${i}`}>{ingNames.map(n => <option key={n} value={n} />)}</datalist>
            <input className="w-full box-border px-2 py-1.5 rounded-xl border border-bd bg-white text-xs text-center outline-none focus:border-accent transition-colors" type="number" min="0" step="0.1" value={ing[ing.type] || ""} onChange={e => updIng(i, ing.type, e.target.value)} disabled={!canEdit}/>
            <div className={`flex bg-bg rounded-lg p-1 border border-bd ${!canEdit ? 'opacity-50 pointer-events-none' : ''}`}>
              <button className={`flex-1 border-none bg-transparent rounded-md text-[10px] font-bold cursor-pointer transition-colors py-1.5 ${ing.type === "oz" ? "bg-white text-carbon-300 shadow-sm" : "text-muted"}`} onClick={() => setType(i, "oz")}>oz</button>
              <button className={`flex-1 border-none bg-transparent rounded-md text-[10px] font-bold cursor-pointer transition-colors py-1.5 ${ing.type === "ea" ? "bg-white text-carbon-300 shadow-sm" : "text-muted"}`} onClick={() => setType(i, "ea")}>ea</button>
            </div>
            {canEdit && <button className="w-7 h-7 rounded-full border-none bg-transparent text-muted cursor-pointer font-bold text-lg hover:bg-red hover:text-white transition-colors flex items-center justify-center mx-auto" onClick={() => delIng(i)}>×</button>}
          </div>
        )})}
        {canEdit && <button className="w-full border-2 border-dashed border-bd rounded-xl py-3 mt-2 mb-6 bg-transparent text-carbon-100 font-bold text-[13px] cursor-pointer hover:border-carbon-100 hover:text-carbon-300 transition-colors" onClick={addIng}>+ Add Ingredient</button>}
        <div className="flex gap-3 justify-end pt-5 border-t border-carbon-08">
          {canEdit && onDelete && <button className="bg-red-bg border border-red text-red px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer hover:bg-red hover:text-white transition-colors" onClick={() => {
            const affected = getRecipeImpact(recipeKey, events);
            const msg = affected.length > 0
              ? `This plate recipe is on ${affected.length} active event${affected.length !== 1 ? "s" : ""}:\n${affected.slice(0, 5).join(", ")}\n\nDeleting removes it from the menu builder but won't affect existing prep sheets. Continue?`
              : "Delete this plate recipe? This cannot be undone.";
            if (confirm(msg)) onDelete();
          }}>Delete</button>}
          <button className="bg-white border border-[#D4CCC2] text-carbon-300 px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer hover:bg-black/5 shadow-sm transition-colors print:hidden" onClick={() => window.print()}>Print</button>
          <button className="bg-white border border-[#D4CCC2] text-carbon-300 px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer hover:bg-black/5 shadow-sm transition-colors print:hidden" onClick={onCancel}>{canEdit ? "Cancel" : "Back"}</button>
          {canEdit && <button className="bg-accent text-white border-none px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer hover:bg-carbon-300 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed print:hidden" onClick={handleSave} disabled={!label}>Save Plate Recipe</button>}
        </div>
      </div>

      {/* --- PRINT LAYOUT --- */}
      <div className="hidden print:block p-8 bg-white text-black min-h-screen">
        <div className="flex gap-8 mb-8 border-b-2 border-black pb-8">
          <div className="flex-1">
            <div className="text-[14px] font-bold uppercase tracking-widest text-gray-500 mb-2">Plate Spec Sheet</div>
            <h1 className="text-5xl font-extrabold leading-none mb-6">{label || "Untitled Recipe"}</h1>
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm font-medium">
              <div><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Category</span><span className="text-2xl font-extrabold">{cat}</span></div>
              <div><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Serving Word</span><span className="text-2xl font-extrabold">{sw}</span></div>
            </div>
            
            {desc && <p className="mt-6 text-gray-700 italic border-l-4 border-gray-400 pl-4 text-lg">{desc}</p>}

            {allergies && (
              <div className="mt-6 border-2 border-black p-4 rounded-xl">
                <div className="text-xs uppercase font-extrabold text-gray-600 tracking-widest mb-1">Allergies / Dietary</div>
                <div className="text-xl font-extrabold text-black uppercase">{allergies}</div>
              </div>
            )}

            {notes && (
              <div className="mt-4 border-2 border-gray-300 p-4 rounded-xl">
                <div className="text-xs uppercase font-extrabold text-gray-500 tracking-widest mb-1">Chef Notes</div>
                <div className="text-lg font-bold text-black">{notes}</div>
              </div>
            )}
          </div>
          {image && (
            <div className="w-64 h-64 shrink-0 rounded-2xl overflow-hidden border-2 border-black">
              <img src={image} alt="Recipe reference" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        <div className="w-full max-w-2xl">
          <h2 className="text-2xl font-extrabold mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">Plate Components (Per 1 {sw})</h2>
          <table className="w-full text-left text-sm mt-6">
            <tbody>
              {ings.map((ing, i) => (
                <tr key={i} className="border-b border-gray-200">
                  <td className="py-4 w-12"><div className="w-8 h-8 border-2 border-black rounded-lg"></div></td>
                  <td className="py-4 pr-3 font-extrabold text-2xl">{ing.name}</td>
                  <td className="py-4 text-right font-extrabold text-2xl">{ing[ing.type]}</td>
                  <td className="py-4 text-left pl-2 text-2xl">{ing.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-16 pt-8 border-t-2 border-black grid grid-cols-2 gap-12">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Prepped By</div>
            <div className="border-b-2 border-black w-full h-8"></div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Date & Time</div>
            <div className="border-b-2 border-black w-full h-8"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
