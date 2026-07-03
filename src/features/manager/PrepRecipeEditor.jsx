import React, { useState } from "react";
import { GROUPS, GROUP_ORDER } from "../../data/constants";
import { ImageUploader } from "./ImageUploader";

export function PrepRecipeEditor({ recipeKey, initialData, onSave, onCancel, onDelete, canEdit = true, ING = {}, PREP_RECIPES = {} }) {
  const [data, setData] = useState(initialData || {
    name: "",
    group: "PREP",
    shelfLifeDays: 1,
    leadTimeDays: 0,
    prepTimeMinutes: 15,
    yield: { amount: 1, unit: "ea" },
    desc: "",
    image: "",
    equipment: [],
    kitchenEquip: [],
    ingredients: [],
    steps: []
  });

  const update = (changes) => setData(prev => ({ ...prev, ...changes }));

  const ingNames = Array.from(new Set([
    ...Object.keys(ING || {}), 
    ...Object.values(PREP_RECIPES || {}).map(r => r.name)
  ])).filter(Boolean).sort();

  const handleSave = () => {
    if (!data.name.trim()) return alert("Name is required");
    if (!data.group) return alert("Group is required");
    // Generate a key if it's new
    const key = recipeKey || data.name.trim();
    onSave(key, data);
  };

  const addIngredient = () => {
    update({ ingredients: [...data.ingredients, { name: "", qty: 1, unit: "ea", prep: "" }] });
  };

  const updateIngredient = (idx, field, value) => {
    const newIngs = [...data.ingredients];
    if (field === "qty") value = parseFloat(value) || 0;
    newIngs[idx] = { ...newIngs[idx], [field]: value };
    update({ ingredients: newIngs });
  };

  const removeIngredient = (idx) => {
    update({ ingredients: data.ingredients.filter((_, i) => i !== idx) });
  };

  const addStep = () => {
    update({ steps: [...data.steps, ""] });
  };

  const updateStep = (idx, value) => {
    const newSteps = [...data.steps];
    newSteps[idx] = value;
    update({ steps: newSteps });
  };

  const removeStep = (idx) => {
    update({ steps: data.steps.filter((_, i) => i !== idx) });
  };

  const updateArray = (field, text) => {
    update({ [field]: text.split(",").map(s => s.trim()).filter(Boolean) });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white border border-bd rounded-2xl shadow-sm overflow-hidden flex flex-col h-[calc(100vh-100px)]">
      <div className="flex items-center justify-between px-6 py-4 border-b border-bd bg-surface-sidebar shrink-0 print:hidden">
        <h2 className="text-xl font-extrabold text-carbon-300">
          {recipeKey ? "Edit Prep Recipe" : "New Prep Recipe"}
        </h2>
        <div className="flex gap-2 items-center">
          {canEdit && onDelete && (
            <button 
              className="px-3 py-2 rounded-lg font-bold text-[13px] bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition-colors print:hidden mr-2" 
              onClick={() => {
                if (confirm("Delete this prep recipe? This cannot be undone.")) {
                  onDelete();
                }
              }}
            >
              Delete
            </button>
          )}
          <button className="px-4 py-2 rounded-lg font-bold text-[13px] bg-white border border-bd text-carbon-300 hover:bg-carbon-04 transition-colors print:hidden" onClick={() => window.print()}>Print</button>
          <button className="px-4 py-2 rounded-lg font-bold text-[13px] bg-carbon-04 text-carbon-300 hover:bg-carbon-08 transition-colors print:hidden" onClick={onCancel}>{canEdit ? "Cancel" : "Back"}</button>
          {canEdit && <button className="px-4 py-2 rounded-lg font-bold text-[13px] bg-accent text-white hover:bg-carbon-300 transition-colors print:hidden" onClick={handleSave}>Save Prep Recipe</button>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 print:hidden">

        {/* Basic Info */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-4 border-b border-bd pb-2 print:hidden">Basic Info</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="col-span-2 md:col-span-2 space-y-4">
              <div>
                <label className="block text-xs font-bold text-carbon-100 mb-1">Recipe Name</label>
                <input type="text" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.name} onChange={e => update({name: e.target.value})} placeholder="e.g. Gribiche" disabled={!canEdit}/>
              </div>
              <div>
                <label className="block text-xs font-bold text-carbon-100 mb-1">Description</label>
                <textarea className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.desc} onChange={e => update({desc: e.target.value})} placeholder="General overview of the prep item..." disabled={!canEdit}></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold text-carbon-100 mb-1">Allergies</label>
                <textarea className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold bg-[#FEF2F2]" value={data.allergies || ""} onChange={e => update({allergies: e.target.value})} placeholder="e.g. Dairy, Nuts, Gluten..." disabled={!canEdit}></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold text-carbon-100 mb-1">Chef Notes</label>
                <textarea className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold bg-[#FEF3C7]" value={data.notes || ""} onChange={e => update({notes: e.target.value})} placeholder="Warnings, special instructions, tips..." disabled={!canEdit}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Group *</label>
                  <select className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold bg-white" value={data.group || "PREP"} onChange={e => update({group: e.target.value})} disabled={!canEdit}>
                    {GROUP_ORDER.map(g => <option key={g} value={g}>{GROUPS[g]?.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Lead Time (Days)</label>
                  <input type="number" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.leadTimeDays || 0} onChange={e => update({leadTimeDays: parseInt(e.target.value)||0})} disabled={!canEdit}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Shelf Life (Days)</label>
                  <input type="number" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.shelfLifeDays} onChange={e => update({shelfLifeDays: parseInt(e.target.value)||1})} disabled={!canEdit}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Prep Time (Minutes)</label>
                  <input type="number" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.prepTimeMinutes} onChange={e => update({prepTimeMinutes: parseInt(e.target.value)||1})} disabled={!canEdit}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Base Yield Amount</label>
                  <input type="number" step="any" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.yield.amount} onChange={e => update({yield: { ...data.yield, amount: parseFloat(e.target.value)||0 }})} disabled={!canEdit}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-carbon-100 mb-1">Base Yield Unit</label>
                  <input type="text" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.yield.unit} onChange={e => update({yield: { ...data.yield, unit: e.target.value }})} placeholder="qt, lbs, etc." disabled={!canEdit}/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-carbon-100 mb-1">Equipment (comma separated)</label>
                <input type="text" className="w-full px-3 py-2 border border-bd rounded-lg focus:border-accent outline-none text-sm font-semibold" value={data.equipment.join(", ")} onChange={e => updateArray('equipment', e.target.value)} placeholder="bowl, whisk, sieve" disabled={!canEdit}/>
              </div>
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-xs font-bold text-carbon-100 mb-1">Recipe Photo</label>
              <div className="w-full aspect-square rounded-2xl overflow-hidden border border-bd bg-carbon-04">
                {canEdit ? (
                  <ImageUploader currentImage={data.image} onImageUpload={url => update({image: url})} className="w-full h-full border-none rounded-none" />
                ) : (
                  data.image ? <img src={data.image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted text-xs">No image</div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Ingredients */}
        <section>
          <div className="flex items-center justify-between border-b border-bd pb-2 mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Ingredients (Batch x1)</h3>
            {canEdit && <button className="text-xs font-bold text-accent hover:text-carbon-300 print:hidden" onClick={addIngredient}>+ Add Ingredient</button>}
          </div>
          
          <div className="space-y-3">
            {data.ingredients.map((ing, idx) => {
              const isSubRecipe = Object.values(PREP_RECIPES || {}).some(r => r.name?.toLowerCase() === ing.name?.toLowerCase());
              const isRawIng = Object.keys(ING || {}).some(k => k.toLowerCase() === ing.name?.toLowerCase());
              const notFound = ing.name && !isSubRecipe && !isRawIng;
              
              return (
              <div key={idx} className="flex gap-2 items-start bg-carbon-04 p-3 rounded-xl border border-bd">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1 flex items-center">
                      <input list={`il-prep-${idx}`} type="text" className={`w-full pl-8 pr-3 py-1.5 border ${notFound ? 'border-red-400 bg-red-50' : 'border-bd bg-white'} rounded-lg text-sm font-semibold focus:border-accent outline-none transition-colors`} value={ing.name} onChange={e => updateIngredient(idx, "name", e.target.value)} placeholder="Ingredient Name" disabled={!canEdit}/>
                      <div className="absolute left-2.5 flex items-center justify-center pointer-events-none">
                        {isSubRecipe && <div title="Sub-Recipe" className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></div>}
                        {isRawIng && !isSubRecipe && <div title="Raw Ingredient" className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg></div>}
                        {notFound && <div title="Not in system" className="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>}
                      </div>
                    </div>
                    <datalist id={`il-prep-${idx}`}>{ingNames.map(n => <option key={n} value={n} />)}</datalist>
                    <input type="number" step="any" className="w-24 px-3 py-1.5 border border-bd rounded-lg text-sm font-semibold focus:border-accent outline-none" value={ing.qty} onChange={e => updateIngredient(idx, "qty", e.target.value)} placeholder="Qty" disabled={!canEdit}/>
                    <input type="text" className="w-24 px-3 py-1.5 border border-bd rounded-lg text-sm font-semibold focus:border-accent outline-none" value={ing.unit} onChange={e => updateIngredient(idx, "unit", e.target.value)} placeholder="Unit" disabled={!canEdit}/>
                  </div>
                </div>
                {canEdit && <button className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors shrink-0 print:hidden" onClick={() => removeIngredient(idx)}>×</button>}
              </div>
            )})}
            {data.ingredients.length === 0 && <div className="text-sm text-muted text-center py-4 bg-carbon-04 rounded-xl border border-dashed border-bd">No ingredients added.</div>}
          </div>
        </section>

        {/* Steps */}
        <section>
          <div className="flex items-center justify-between border-b border-bd pb-2 mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Prep Steps</h3>
            {canEdit && <button className="text-xs font-bold text-accent hover:text-carbon-300 print:hidden" onClick={addStep}>+ Add Step</button>}
          </div>
          
          <div className="space-y-3">
            {data.steps.map((step, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <div className="w-6 h-6 rounded-full bg-carbon-10 text-carbon-200 text-xs font-bold flex items-center justify-center shrink-0 mt-1">{idx + 1}</div>
                <textarea 
                  className="flex-1 px-3 py-2 border border-bd rounded-lg text-sm focus:border-accent outline-none min-h-[60px]" 
                  value={step} 
                  onChange={e => updateStep(idx, e.target.value)} 
                  placeholder="Describe this step..." 
                  disabled={!canEdit}
                />
                {canEdit && <button className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors shrink-0 mt-1 print:hidden" onClick={() => removeStep(idx)}>×</button>}
              </div>
            ))}
            {data.steps.length === 0 && <div className="text-sm text-muted text-center py-4 bg-carbon-04 rounded-xl border border-dashed border-bd">No steps added.</div>}
          </div>
        </section>
      </div>

      {/* --- PRINT LAYOUT --- */}
      <div className="hidden print:block p-8 bg-white text-black min-h-screen">
        <div className="flex gap-8 mb-8 border-b-2 border-black pb-8">
          <div className="flex-1">
            <div className="text-[14px] font-bold uppercase tracking-widest text-gray-500 mb-2">Prep Spec Sheet</div>
            <h1 className="text-5xl font-extrabold leading-none mb-6">{data.name || "Untitled Recipe"}</h1>
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm font-medium">
              <div><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Base Yield</span><span className="text-2xl font-extrabold">{data.yield.amount} {data.yield.unit}</span></div>
              <div><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Shelf Life</span><span className="text-2xl font-extrabold">{data.shelfLifeDays} Days</span></div>
              <div><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Prep Time</span><span className="text-2xl font-extrabold">{data.prepTimeMinutes} Min</span></div>
              {data.equipment.length > 0 && (
                <div className="col-span-2"><span className="font-bold uppercase tracking-wider text-gray-500 block text-[12px]">Equipment</span><span className="text-xl">{data.equipment.join(", ")}</span></div>
              )}
            </div>
            {data.desc && <p className="mt-6 text-gray-700 italic border-l-4 border-gray-400 pl-4 text-lg">{data.desc}</p>}
            
            {data.allergies && (
              <div className="mt-6 border-2 border-black p-4 rounded-xl">
                <div className="text-xs uppercase font-extrabold text-gray-600 tracking-widest mb-1">Allergies / Dietary</div>
                <div className="text-xl font-extrabold text-black uppercase">{data.allergies}</div>
              </div>
            )}

            {data.notes && (
              <div className="mt-4 border-2 border-gray-300 p-4 rounded-xl">
                <div className="text-xs uppercase font-extrabold text-gray-500 tracking-widest mb-1">Chef Notes</div>
                <div className="text-lg font-bold text-black">{data.notes}</div>
              </div>
            )}
          </div>
          {data.image && (
            <div className="w-64 h-64 shrink-0 rounded-2xl overflow-hidden border-2 border-black">
              <img src={data.image} alt="Recipe reference" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        <div className="flex gap-12">
          <div className="w-1/3 shrink-0">
            <h2 className="text-2xl font-extrabold mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">Ingredients</h2>
            <table className="w-full text-left text-sm">
              <tbody>
                {data.ingredients.map((ing, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="py-4 w-12"><div className="w-8 h-8 border-2 border-black rounded-lg"></div></td>
                    <td className="py-4 pr-3 font-extrabold text-xl">{ing.name}</td>
                    <td className="py-4 text-right font-extrabold text-xl">{ing.qty}</td>
                    <td className="py-4 text-left pl-2 text-xl">{ing.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="w-2/3">
            <h2 className="text-2xl font-extrabold mb-4 uppercase tracking-wider border-b border-gray-300 pb-2">Instructions</h2>
            <div className="space-y-6 mt-6">
              {data.steps.map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-black text-white font-extrabold flex items-center justify-center text-lg">{i + 1}</div>
                  <div className="text-xl leading-relaxed font-medium pt-1">{step}</div>
                </div>
              ))}
            </div>
          </div>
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
