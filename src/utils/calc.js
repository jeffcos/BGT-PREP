export function calcPrepList(selections, ING, ALLRECIPES, PREP_RECIPES) {
  const totals={}, eaTotals={}, prepTotals={};
  const allRecipes = ALLRECIPES;
  selections.forEach(({key,qty,notes,ingNotes}) => {
    if (!qty||qty<=0) return;
    const recipe = allRecipes[key]; if (!recipe) return;
    recipe.ingredients.forEach(ing => {
      const isPrep = PREP_RECIPES && PREP_RECIPES[ing.name];
      const cfg = ING[ing.name]; 
      if (!cfg && !isPrep) return;
      const ingNote = (ingNotes && ingNotes[ing.name]) || "";
      const variation = [notes, ingNote].filter(Boolean).join(" - ");
      const hash = variation ? `${ing.name}___MOD___${variation}` : ing.name;

      if (PREP_RECIPES && PREP_RECIPES[ing.name]) {
        if (!prepTotals[hash]) prepTotals[hash] = { name: ing.name, variation, oz: 0, ea: 0 };
        if ("ea" in ing) prepTotals[hash].ea += ing.ea * qty;
        else prepTotals[hash].oz += (ing.oz || 0) * qty;
      } else if ("ea" in ing) {
        if (!eaTotals[hash]) eaTotals[hash] = { name: ing.name, variation, count: 0 };
        eaTotals[hash].count += ing.ea*qty;
      } else {
        if (!totals[hash]) totals[hash] = { name: ing.name, variation, oz: 0 };
        totals[hash].oz += (ing.oz||0)*qty;
      }
    });
  });
  const result={};
  Object.entries(totals).forEach(([hash, data]) => {
    const cfg=ING[data.name]; if (!cfg) return;
    result[hash]={id: uid(), name: data.name, calculatedQty:Math.ceil(data.oz/cfg.opU), unit:cfg.unit, container:cfg.container, notes:cfg.notes, variation: data.variation || null, group:cfg.group};
  });
  Object.entries(eaTotals).forEach(([hash, data]) => {
    const cfg=ING[data.name]; if (!cfg) return;
    result[hash]={id: uid(), name: data.name, calculatedQty:Math.ceil(data.count), unit:cfg.unit, container:cfg.container, notes:cfg.notes, variation: data.variation || null, group:cfg.group};
  });
  Object.entries(prepTotals).forEach(([hash, data]) => {
    const pr = PREP_RECIPES[data.name];
    if (!pr) return;
    // We display the total oz or ea needed for this prep recipe
    const totalQty = data.ea > 0 ? data.ea : data.oz;
    const unit = data.ea > 0 ? "ea" : "oz";
    result[hash]={
      id: uid(), 
      name: data.name, 
      calculatedQty: Math.ceil(totalQty), 
      unit: unit, 
      container: "Batch", 
      notes: pr.desc, 
      variation: data.variation || null, 
      group: "PREP",
      isPrepRecipe: true,
      recipeRef: pr
    };
  });
  return Object.values(result);
}

export function uid() { return Math.random().toString(36).slice(2,10); }

export function calcMasterPrepList(targetDateStr, activeEvents, PREP_RECIPES) {
  const masterList = {};

  activeEvents.forEach(event => {
    if (!event.date || event.draft || !event.items) return;

    const eventDate = new Date(event.date + "T00:00:00");

    event.items.forEach(item => {
      if (!item.isPrepRecipe) return;

      const pRecipe = PREP_RECIPES[item.name];
      const leadTimeDays = pRecipe ? (pRecipe.leadTimeDays || 0) : 0;
      const prepTimeMinutes = pRecipe ? (pRecipe.prepTimeMinutes || 0) : 0;

      let assignedDateStr = item.scheduledPrepDate;
      
      if (!assignedDateStr) {
        // Calculate default: eventDate - leadTimeDays
        const d = new Date(eventDate);
        d.setDate(d.getDate() - leadTimeDays);
        assignedDateStr = d.toISOString().split("T")[0];
      }

      if (assignedDateStr === targetDateStr) {
        if (!masterList[item.name]) {
          masterList[item.name] = {
            id: uid(),
            name: item.name,
            totalQty: 0,
            unit: item.unit,
            group: item.group || "PREP",
            prepTimeMinutes: prepTimeMinutes,
            recipeRef: pRecipe,
            underlyingItems: []
          };
        }

        masterList[item.name].totalQty += (parseFloat(item.calculatedQty) || 0);
        masterList[item.name].underlyingItems.push({
          eventId: event.id,
          eventName: event.name,
          eventDate: event.date,
          itemId: item.id,
          qty: item.calculatedQty,
          unit: item.unit,
          prepped: item.prepped,
          leadTimeDays: leadTimeDays
        });
      }
    });
  });

  return Object.values(masterList).sort((a, b) => a.name.localeCompare(b.name));
}
