"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPost } from "@/lib/api-client";

const EMPTY_SET = new Set();
const SERVER_SNAPSHOT = {
  userId: "",
  ids: EMPTY_SET,
  loadedUserId: "",
};

let snapshot = SERVER_SNAPSHOT;
let inflightUserId = "";
let inflightPromise = null;
const listeners = new Set();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

export function syncWishlistIds(userId, packageIds) {
  const uid = userId ? String(userId) : "";
  if (!uid) {
    snapshot = SERVER_SNAPSHOT;
    emit();
    return;
  }
  const nextIds = new Set(
    (Array.isArray(packageIds) ? packageIds : [])
      .filter(Boolean)
      .map((id) => String(id))
  );
  snapshot = {
    userId: uid,
    ids: nextIds,
    loadedUserId: uid,
  };
  emit();
}

export function loadWishlistForCustomer(userId) {
  const uid = userId ? String(userId) : "";
  if (!uid) {
    return Promise.resolve(EMPTY_SET);
  }
  if (snapshot.loadedUserId === uid) {
    return Promise.resolve(snapshot.ids);
  }
  if (inflightUserId === uid && inflightPromise) {
    return inflightPromise;
  }

  inflightUserId = uid;
  inflightPromise = apiGet("/api/wishlist", { auth: true })
    .then((res) => {
      const rawIds = Array.isArray(res?.packageIds)
        ? res.packageIds
        : Array.isArray(res?.data)
          ? res.data.map((item) => item?.id || item?.packageId).filter(Boolean)
          : [];
      snapshot = {
        userId: uid,
        ids: new Set(rawIds.map((id) => String(id))),
        loadedUserId: uid,
      };
      emit();
      return snapshot.ids;
    })
    .catch(() => snapshot.ids)
    .finally(() => {
      if (inflightUserId === uid) {
        inflightUserId = "";
        inflightPromise = null;
      }
    });

  return inflightPromise;
}

export async function toggleWishlistForCustomer(userId, packageId) {
  const uid = userId ? String(userId) : "";
  const pid = packageId ? String(packageId) : "";
  if (!uid || !pid) {
    return false;
  }

  const currentIds = snapshot.userId === uid ? snapshot.ids : EMPTY_SET;
  const wasSaved = currentIds.has(pid);
  const optimisticIds = new Set(currentIds);

  if (wasSaved) {
    optimisticIds.delete(pid);
  } else {
    optimisticIds.add(pid);
  }

  snapshot = {
    userId: uid,
    ids: optimisticIds,
    loadedUserId: snapshot.loadedUserId || uid,
  };
  emit();

  try {
    const res = await apiPost(`/api/wishlist/toggle/${pid}`, {}, { auth: true });
    const saved = Boolean(res?.saved ?? res?.data?.saved);
    const confirmedIds = new Set(
      snapshot.userId === uid ? snapshot.ids : EMPTY_SET
    );
    if (saved) {
      confirmedIds.add(pid);
    } else {
      confirmedIds.delete(pid);
    }
    snapshot = {
      userId: uid,
      ids: confirmedIds,
      loadedUserId: snapshot.loadedUserId || uid,
    };
    emit();
    return saved;
  } catch (err) {
    const revertedIds = new Set(
      snapshot.userId === uid ? snapshot.ids : EMPTY_SET
    );
    if (wasSaved) {
      revertedIds.add(pid);
    } else {
      revertedIds.delete(pid);
    }
    snapshot = {
      userId: uid,
      ids: revertedIds,
      loadedUserId: snapshot.loadedUserId,
    };
    emit();
    throw err;
  }
}

export function useCustomerWishlistStore() {
  const { user } = useAuth();
  const isCustomer = user?.role === "customer" && Boolean(user?.id);
  const customerId = isCustomer ? String(user.id) : "";
  const store = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (!customerId) {
      return;
    }
    loadWishlistForCustomer(customerId);
  }, [customerId]);

  return {
    isCustomer,
    customerId,
    savedIds:
      isCustomer && store.userId === customerId ? store.ids : EMPTY_SET,
    isStoreLoaded: isCustomer && store.loadedUserId === customerId,
  };
}

export function useWishlistToggle(packageId, options = {}) {
  const { initialSaved = false, onToggle } = options;
  const { isCustomer, customerId, savedIds, isStoreLoaded } =
    useCustomerWishlistStore();
  const [toggling, setToggling] = useState(false);

  const pid = packageId ? String(packageId) : "";
  const isSaved =
    isCustomer && pid
      ? isStoreLoaded
        ? savedIds.has(pid)
        : Boolean(initialSaved) || savedIds.has(pid)
      : false;

  const handleToggle = useCallback(
    async (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (!isCustomer || !customerId || !pid || toggling) {
        return;
      }

      setToggling(true);
      try {
        const nextSaved = await toggleWishlistForCustomer(customerId, pid);
        if (typeof onToggle === "function") {
          onToggle(pid, nextSaved);
        }
        toast.success(
          nextSaved ? "Saved to your menus." : "Removed from saved menus."
        );
      } catch (err) {
        toast.error(err?.message || "Could not update saved menus.");
      } finally {
        setToggling(false);
      }
    },
    [isCustomer, customerId, pid, toggling, onToggle]
  );

  return {
    isCustomer,
    isSaved,
    toggling,
    handleToggle,
  };
}
