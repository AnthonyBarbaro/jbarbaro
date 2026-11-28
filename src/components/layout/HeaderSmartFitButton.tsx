"use client";

import Link from "next/link";
import { ChevronDown, Ruler, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { FieldLabel, Input, Select } from "@/components/ui/Field";
import {
  buildFitProfile,
  normalizeFitProfileInput,
  type FitBuild,
  type FitProfile,
} from "@/lib/fit-profile";
import {
  getStoredSmartFit,
  saveSmartFitPreference,
  saveStoredFitProfile,
  subscribeToSmartFit,
} from "@/lib/fit-profile-storage";

const sizeFields = [
  { key: "knownDressShirtSize", label: "Dress shirt (neck × sleeve)", example: "16 x 36/37" },
  { key: "knownWaistSize", label: "Waist (in.)", example: "32/33" },
  { key: "knownSuitSize", label: "Jacket or suit (US)", example: "40L / 42L" },
  { key: "knownTopSize", label: "Casual shirt or top", example: "L/XL" },
  { key: "shoeSize", label: "Shoe (US)", example: "10.5" },
] as const;

type FitDraft = Record<(typeof sizeFields)[number]["key"], string> & {
  heightFeet: string;
  heightInches: string;
  weightLbs: string;
  build: FitBuild | "";
};

const buildOptions: FitBuild[] = ["slim", "average", "athletic", "broad", "full"];
const heightFields = [
  { key: "heightFeet", label: "Feet", options: [4, 5, 6, 7] },
  { key: "heightInches", label: "Inches", options: Array.from({ length: 12 }, (_, i) => i) },
] as const;

function draftFromProfile(profile: FitProfile | null): FitDraft {
  return {
    knownDressShirtSize: profile?.knownDressShirtSize ?? "",
    knownWaistSize: profile?.knownWaistSize ?? "",
    knownSuitSize: profile?.knownSuitSize ?? "",
    knownTopSize: profile?.knownTopSize ?? "",
    shoeSize: profile?.shoeSize ?? "",
    heightFeet: profile?.heightFeet?.toString() ?? "",
    heightInches: profile?.heightInches?.toString() ?? "",
    weightLbs: profile?.weightLbs?.toString() ?? "",
    build: profile?.build ?? "",
  };
}

export function HeaderSmartFitButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [profile, setProfile] = useState<FitProfile | null>(null);
  const [isEditing, setIsEditing] = useState(true);
  const [draft, setDraft] = useState(() => draftFromProfile(null));
  const panelRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    function syncSettings() {
      const settings = getStoredSmartFit();
      setProfile(settings.profile);
      setIsEnabled(settings.enabled);
    }

    const frameId = window.requestAnimationFrame(syncSettings);
    const unsubscribe = subscribeToSmartFit(syncSettings);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    const frameId = window.requestAnimationFrame(() => panelRef.current?.focus());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      const focusable = Array.from(
        panel?.querySelectorAll<HTMLElement>("a[href], button, input, select, summary") ?? [],
      ).filter((element) => !element.matches(":disabled") && element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable.at(-1);

      if (!first || !last) {
        event.preventDefault();
        panel?.focus();
      } else if (document.activeElement === panel || !panel?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  function openSmartFit() {
    const settings = getStoredSmartFit();
    setProfile(settings.profile);
    setIsEnabled(settings.enabled);
    setDraft(draftFromProfile(settings.profile));
    setIsEditing(!settings.profile);
    setIsOpen(true);
  }

  function editSizes() {
    setDraft(draftFromProfile(profile));
    setIsEditing(true);
  }

  const fitInput = normalizeFitProfileInput(draft);
  const savedSizes = profile
    ? [
        ["Dress shirt", profile.estimate.dressShirt],
        ["Waist", profile.estimate.waist],
        ["Jacket", profile.estimate.suit],
        ["Casual top", profile.estimate.alpha],
        ["Shoe", profile.estimate.shoe],
      ].filter(([, value]) => value)
    : [];

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fitInput) return;

    const nextProfile = buildFitProfile(fitInput);
    saveStoredFitProfile(nextProfile);
    setProfile(nextProfile);
    setIsEditing(false);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openSmartFit}
        className="relative inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md border border-deep-teal/20 bg-deep-teal/8 px-2 text-deep-teal transition-colors hover:bg-deep-teal/12 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-teal/30 xl:px-3"
        aria-label="Open Smart Fit"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? "header-smart-fit" : undefined}
      >
        <Ruler className="h-5 w-5" aria-hidden />
        <span className="hidden text-xs font-semibold xl:inline">Smart Fit</span>
        {profile && isEnabled ? (
          <span
            className="absolute top-1 right-1 h-2 w-2 rounded-full border border-white bg-deep-teal"
            aria-hidden
          />
        ) : null}
      </button>

      {isOpen
        ? createPortal(
            <div className="fixed inset-0 z-[190] flex items-start justify-center sm:px-4 sm:pt-[min(6vh,3rem)]">
              <div
                className="smart-fit-backdrop absolute inset-0 bg-ink/45 backdrop-blur-sm"
                onClick={() => setIsOpen(false)}
                aria-hidden
              />
              <aside
                id="header-smart-fit"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="header-smart-fit-title"
                tabIndex={-1}
                className="smart-fit-sheet relative flex max-h-[min(46rem,94dvh)] w-full max-w-xl flex-col overflow-hidden rounded-b-2xl bg-white shadow-[0_28px_80px_-26px_rgba(11,15,20,0.75)] sm:rounded-2xl"
              >
                <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-deep-teal/10 text-deep-teal">
                      <Ruler className="h-5 w-5" aria-hidden />
                    </span>
                    <h2 id="header-smart-fit-title" className="font-heading text-3xl text-ink">
                      Smart Fit
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-ink/15 text-ink hover:bg-stone"
                    aria-label="Close Smart Fit"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                  {profile && !isEditing ? (
                    <>
                      <h3 className="text-base font-semibold text-ink">Your saved sizes</h3>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-stone p-4 sm:grid-cols-3">
                        {savedSizes.map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-xs text-smoke">{label}</dt>
                            <dd className="mt-1 break-words text-sm font-semibold text-ink">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link
                          href="/shop?fit=1"
                          onNavigate={() => {
                            saveSmartFitPreference(true);
                            setIsOpen(false);
                          }}
                          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-deep-teal"
                        >
                          Shop my fit
                        </Link>
                        <button
                          type="button"
                          onClick={editSizes}
                          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-ink/15 px-4 text-sm font-semibold text-ink hover:bg-stone"
                        >
                          Edit sizes
                        </button>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={saveProfile}>
                      <details open className="group rounded-lg border border-ink/12">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 text-sm font-semibold text-deep-teal [&::-webkit-details-marker]:hidden">
                          Estimate sizes from measurements
                          <ChevronDown
                            className="h-4 w-4 shrink-0 group-open:rotate-180"
                            aria-hidden
                          />
                        </summary>
                        <div className="grid grid-cols-2 gap-3 border-t border-ink/10 p-3">
                          <p className="col-span-2 text-xs leading-5 text-smoke">
                            Add all four details to estimate sizes you haven’t entered.
                          </p>
                          {heightFields.map(({ key, label, options }) => (
                            <div key={key} className="min-w-0">
                              <FieldLabel htmlFor={`header-fit-${key}`}>
                                Height ({label.toLowerCase()})
                              </FieldLabel>
                              <Select
                                id={`header-fit-${key}`}
                                value={draft[key]}
                                onChange={(event) =>
                                  setDraft((current) => ({ ...current, [key]: event.target.value }))
                                }
                              >
                                <option value="">{label}</option>
                                {options.map((value) => (
                                  <option key={value} value={value}>
                                    {value}
                                  </option>
                                ))}
                              </Select>
                            </div>
                          ))}
                          <div className="min-w-0">
                            <FieldLabel htmlFor="header-fit-weight">Weight (lb)</FieldLabel>
                            <Input
                              id="header-fit-weight"
                              type="number"
                              inputMode="numeric"
                              min={95}
                              max={340}
                              value={draft.weightLbs}
                              onChange={(event) =>
                                setDraft((current) => ({
                                  ...current,
                                  weightLbs: event.target.value,
                                }))
                              }
                              placeholder="180"
                            />
                          </div>
                          <div className="min-w-0">
                            <FieldLabel htmlFor="header-fit-build">Build</FieldLabel>
                            <Select
                              id="header-fit-build"
                              value={draft.build}
                              onChange={(event) =>
                                setDraft((current) => ({
                                  ...current,
                                  build: event.target.value as FitDraft["build"],
                                }))
                              }
                              className="capitalize"
                            >
                              <option value="">Select build</option>
                              {buildOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option[0].toUpperCase() + option.slice(1)}
                                </option>
                              ))}
                            </Select>
                          </div>
                        </div>
                      </details>

                      <h3 className="mt-5 text-base font-semibold text-ink">
                        Enter your exact sizes
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-smoke">
                        Use sizes from clothes that fit. If you wear two jacket, waist, or top
                        sizes, separate them with a slash. Your sizes override estimates and are
                        saved in this browser.
                      </p>
                      <div className="mt-4 grid gap-x-4 gap-y-3 min-[400px]:grid-cols-2">
                        {sizeFields.map(({ key, label, example }) => (
                          <div key={key} className="min-w-0">
                            <FieldLabel htmlFor={`header-fit-${key}`}>{label}</FieldLabel>
                            <Input
                              id={`header-fit-${key}`}
                              value={draft[key]}
                              placeholder={example}
                              maxLength={32}
                              onChange={(event) =>
                                setDraft((current) => ({ ...current, [key]: event.target.value }))
                              }
                            />
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={!fitInput}
                          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-deep-teal disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-smoke"
                        >
                          Save my sizes
                        </button>
                        {profile ? (
                          <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-semibold text-smoke hover:bg-stone"
                          >
                            Cancel
                          </button>
                        ) : null}
                      </div>
                    </form>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
                    <p id="header-smart-fit-preference" className="text-sm text-smoke">
                      Show size recommendations while shopping
                    </p>
                    <button
                      type="button"
                      role="switch"
                      aria-labelledby="header-smart-fit-preference"
                      aria-checked={isEnabled}
                      onClick={() => saveSmartFitPreference(!isEnabled)}
                      className="inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-md"
                    >
                      <span
                        aria-hidden
                        className={`relative h-7 w-12 rounded-full ${isEnabled ? "bg-deep-teal" : "bg-ink/25"}`}
                      >
                        <span
                          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${isEnabled ? "translate-x-5" : ""}`}
                        />
                      </span>
                    </button>
                  </div>
                </div>
              </aside>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
