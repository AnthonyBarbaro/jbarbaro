import {
  FIT_PROFILE_STORAGE_KEY,
  SMART_FIT_ENABLED_STORAGE_KEY,
  isSmartFitPreferenceEnabled,
  parseFitProfile,
  type FitProfile,
} from "@/lib/fit-profile";

const settingsEvent = "jbarbaro:smart-fit-change";
let sessionProfile: FitProfile | null | undefined;
let sessionPreference: boolean | undefined;

export function getStoredSmartFit() {
  try {
    return {
      profile:
        sessionProfile === undefined
          ? parseFitProfile(window.localStorage.getItem(FIT_PROFILE_STORAGE_KEY))
          : sessionProfile,
      enabled:
        sessionPreference ??
        isSmartFitPreferenceEnabled(window.localStorage.getItem(SMART_FIT_ENABLED_STORAGE_KEY)),
    };
  } catch {
    return { profile: sessionProfile ?? null, enabled: sessionPreference ?? true };
  }
}

export function saveStoredFitProfile(profile: FitProfile | null) {
  try {
    if (profile) {
      window.localStorage.setItem(FIT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } else {
      window.localStorage.removeItem(FIT_PROFILE_STORAGE_KEY);
    }
    sessionProfile = undefined;
  } catch {
    sessionProfile = profile;
  }
  window.dispatchEvent(new CustomEvent(settingsEvent, { detail: FIT_PROFILE_STORAGE_KEY }));
}

export function saveSmartFitPreference(enabled: boolean) {
  try {
    window.localStorage.setItem(SMART_FIT_ENABLED_STORAGE_KEY, String(enabled));
    sessionPreference = undefined;
  } catch {
    sessionPreference = enabled;
  }
  window.dispatchEvent(new CustomEvent(settingsEvent, { detail: SMART_FIT_ENABLED_STORAGE_KEY }));
}

export function subscribeToSmartFit(onChange: (key: string | null) => void) {
  function handleStorage(event: StorageEvent) {
    if (
      event.key === null ||
      event.key === FIT_PROFILE_STORAGE_KEY ||
      event.key === SMART_FIT_ENABLED_STORAGE_KEY
    ) {
      onChange(event.key);
    }
  }

  function handleSettings(event: Event) {
    onChange((event as CustomEvent<string>).detail);
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(settingsEvent, handleSettings);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(settingsEvent, handleSettings);
  };
}
