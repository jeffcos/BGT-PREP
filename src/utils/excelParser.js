import * as XLSX from 'xlsx';
import JSZip from 'jszip';

export async function parseRecipeExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        
        // --- IMAGE EXTRACTION ---
        let largestImageBlob = null;
        let foundExt = "jpg";
        try {
          const zip = await JSZip.loadAsync(data);
          const mediaFiles = Object.keys(zip.files).filter(name => {
            const lower = name.toLowerCase();
            return lower.startsWith("xl/media/") && 
                   !zip.files[name].dir && 
                   (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png"));
          });
          
          let largestSize = 0;
          for (const name of mediaFiles) {
            const dataBytes = await zip.files[name].async("uint8array");
            if (dataBytes.byteLength > largestSize) {
              largestSize = dataBytes.byteLength;
              largestImageBlob = dataBytes;
              foundExt = name.toLowerCase().endsWith(".png") ? "png" : "jpg";
            }
          }
        } catch (zipErr) {
          console.warn("Could not extract images via JSZip", zipErr);
        }
        
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Assume the first sheet is the recipe sheet
        const firstSheetName = workbook.SheetNames[0];
        const ws = workbook.Sheets[firstSheetName];
        
        const getVal = (cell) => ws[cell] ? ws[cell].v : "";
        
        const name = String(getVal("E1") || "Imported Recipe").trim();
        const rawShelfLife = String(getVal("D7") || "");
        const shelfLifeDays = parseInt(rawShelfLife.replace(/[^0-9]/g, "")) || 1;
        
        const rawPrepTime = String(getVal("D9") || "");
        const prepTimeMinutes = parseInt(rawPrepTime.replace(/[^0-9]/g, "")) || 15;
        
        const rawYield = String(getVal("D10") || "");
        const yieldAmount = parseFloat(rawYield) || 1;
        const yieldUnit = rawYield.replace(/[0-9\.\s]/g, "").trim() || "ea";
        
        const desc = String(getVal("D13") || "").trim();
        
        const equipRaw = String(getVal("D19") || "");
        const equipment = equipRaw.split(",").map(s => s.trim()).filter(Boolean);
        
        const kitchenEquipRaw = String(getVal("D25") || "");
        const kitchenEquip = kitchenEquipRaw.split(",").map(s => s.trim()).filter(Boolean);
        
        const ingredients = [];
        for (let r = 31; r <= 42; r++) {
          const ingName = String(getVal(`B${r}`) || "").trim();
          if (ingName) {
            const ingUnit = String(getVal(`F${r}`) || "").trim();
            const ingQty = parseFloat(getVal(`G${r}`)) || 0;
            ingredients.push({
              name: ingName,
              qty: ingQty,
              unit: ingUnit,
              prep: ""
            });
          }
        }
        
        const steps = [];
        for (let r = 44; r <= 55; r++) {
          const stepText = String(getVal(`B${r}`) || "").trim();
          if (stepText) {
            steps.push(stepText);
          }
        }
        
        const notes = String(getVal("A57") || "").trim();
        const allergies = String(getVal("A64") || "").trim();
        
        const recipeData = {
          name,
          desc,
          notes,
          allergies,
          shelfLifeDays,
          prepTimeMinutes,
          yield: { amount: yieldAmount, unit: yieldUnit },
          equipment,
          kitchenEquip,
          ingredients,
          steps,
          image: ""
        };
        
        resolve({ 
          key: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), 
          data: recipeData,
          imageBlob: largestImageBlob,
          imageExt: foundExt
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}
