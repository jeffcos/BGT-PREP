import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from '../firebase';
import { BASE_ING } from '../data/ingredients';
import { BASE_RECIPES } from '../data/recipes';
import { PREP_RECIPES as BASE_PREP_RECIPES } from '../data/prepRecipes';
import { makeOps } from '../utils/ops';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [userProfile, setUserProfile] = useState(null);
  const [devData, setDevData] = useState({ customRecipes: {}, customIngredients: {}, customPrepRecipes: {} });
  const [activeEvents, setActiveEvents] = useState([]);
  
  const userRef = useRef(null);
  useEffect(() => {
    userRef.current = { uid: user?.uid || "", name: userProfile?.name || "" };
  }, [user, userProfile]);

  const ops = useMemo(() => makeOps(db, () => userRef.current), []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async fbUser => {
      if (fbUser) {
        setUser(fbUser);
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          setUserProfile(snap.data());
        } else {
          const profile = { name: fbUser.email, email: fbUser.email, role: "staff" };
          await setDoc(doc(db, "users", fbUser.uid), profile);
          setUserProfile(profile);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setActiveEvents([]);
      }
    });
    return unsub;
  }, []);

  // Firestore real-time active events listener (Only non-archived events)
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "events"), where("archived", "==", false));
    const unsub = onSnapshot(q, snap => {
      setActiveEvents(snap.docs.map(d => d.data()).filter(ev => !ev.deleted));
    });
    return unsub;
  }, [user]);

  // Config (custom recipes/ingredients) — real-time from Firestore
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "config", "restaurantData"), snap => {
      if (snap.exists()) {
        setDevData(snap.data());
      } else {
        setDoc(doc(db, "config", "restaurantData"), { customRecipes: {}, customIngredients: {}, customPrepRecipes: {} });
      }
    });
    return unsub;
  }, [user]);

  // Serialized config write queue — prevents race conditions when
  // multiple managers edit recipes/ingredients simultaneously.
  // Each write reads the latest Firestore state before applying the mutation.
  // Local state updates via the onSnapshot listener above.
  const writeQueue = useRef(Promise.resolve());

  const mutDev = useCallback(fn => {
    // Optimistic local update for instant UI feedback
    setDevData(prev => fn(prev));

    // Serialized Firestore write (read-then-write)
    writeQueue.current = writeQueue.current.then(async () => {
      try {
        const snap = await getDoc(doc(db, "config", "restaurantData"));
        const current = snap.exists() ? snap.data() : { customRecipes: {}, customIngredients: {}, customPrepRecipes: {} };
        const next = fn(current);
        await setDoc(doc(db, "config", "restaurantData"), next);
      } catch (err) {
        console.error("Config write failed:", err);
      }
    });
  }, []);

  const PREP_RECIPES = useMemo(() => {
    const merged = { ...BASE_PREP_RECIPES, ...(devData.customPrepRecipes || {}) };
    (devData.deletedPrepRecipes || []).forEach(k => delete merged[k]);
    return merged;
  }, [devData]);

  const RECIPES = useMemo(() => {
    const merged = { ...BASE_RECIPES, ...(devData.customRecipes || {}) };
    (devData.deletedRecipes || []).forEach(k => delete merged[k]);
    return merged;
  }, [devData]);
  
  const ING = useMemo(() => {
    const merged = { ...BASE_ING, ...(devData.customIngredients || {}) };
    (devData.deletedIngredients || []).forEach(k => delete merged[k]);
    // Auto-inject prep recipes as ingredients
    Object.keys(PREP_RECIPES).forEach(prName => {
      if (!merged[prName]) {
        const pr = PREP_RECIPES[prName];
        merged[prName] = {
          unit: pr.yield?.unit || "ea",
          container: "Batch",
          group: "PREP",
          opU: 1,
          notes: "Auto-linked from Prep Recipes"
        };
      }
    });
    return merged;
  }, [devData, PREP_RECIPES]);

  const role = userProfile?.role || "staff";
  const isOwner = role === "owner";
  const isMgr = role === "manager" || role === "owner";
  const userName = userProfile?.name || "";
  const userEmail = userProfile?.email || user?.email || "";
  const currentUserId = user?.uid || "";

  const value = {
    user,
    userProfile,
    activeEvents,
    devData,
    mutDev,
    ING,
    RECIPES,
    PREP_RECIPES,
    role,
    isOwner,
    isMgr,
    userName,
    userEmail,
    currentUserId,
    ops
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
