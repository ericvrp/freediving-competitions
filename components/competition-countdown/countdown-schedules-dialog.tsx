"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { FolderOpen, ListX, Pencil, RefreshCw, Save, Sheet, Trash2, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { CountdownScheduleCommand } from "@/app/api/countdown-schedules/route";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { OfficialTopPicker } from "@/components/competition-countdown/official-top-picker";
import {
  DateTimeStringtoLocaleStringWithoutSeconds,
  DateTimetoLocaleStringWithoutSeconds,
} from "@/lib/dates";
import {
  appendSavedCountdownStarts,
  countdownDraftBaseline,
  countdownDraftSession,
  rememberCountdownDraftSource,
  replaceCountdownDraft,
  useCompetitionCountdown,
} from "@/hooks/use-competition-countdown";
import {
  countdownSchedulePayload,
  countdownScheduleVersion,
  localDateTime,
  resolveLocalStart,
  scheduleOverlap,
  scheduleSnapshot,
  startWindow,
  type CountdownScheduleGrant,
  type CountdownSchedulePayload,
  type CountdownScheduleRecord,
  type CountdownScheduleSummary,
} from "@/lib/countdown-schedule";

type Destination = { row: CountdownScheduleSummary; grants: CountdownScheduleGrant[] };
type Send = <T>(command: CountdownScheduleCommand) => Promise<T>;
type Panel =
  | { kind: "save" }
  | { kind: "rename"; row: CountdownScheduleSummary }
  | { kind: "delete"; row: CountdownScheduleSummary }
  | { kind: "load"; row: CountdownScheduleSummary; record: CountdownScheduleRecord; payload: CountdownSchedulePayload }
  | ({ kind: "overwrite" | "access" } & Destination);

function describeWindow(window: NonNullable<ReturnType<typeof startWindow>>) {
  const first = DateTimetoLocaleStringWithoutSeconds(new Date(window.first));
  const last = DateTimetoLocaleStringWithoutSeconds(new Date(window.last));
  return `${window.count} starts · ${first} – ${last}`;
}

function SchedulePreview({ title, timing, empty }: {
  title: string;
  timing: ReturnType<typeof startWindow>;
  empty?: string;
}) {
  return (
    <div className="rounded-md bg-muted/50 p-3 text-sm">
      <h3 className="mb-2 font-semibold">{title}</h3>
      {timing ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-muted-foreground">Starts</dt>
          <dd>{timing.count}</dd>
          <dt className="text-muted-foreground">First start</dt>
          <dd>{DateTimetoLocaleStringWithoutSeconds(new Date(timing.first))}</dd>
          <dt className="text-muted-foreground">Last start</dt>
          <dd>{DateTimetoLocaleStringWithoutSeconds(new Date(timing.last))}</dd>
        </dl>
      ) : <p className="text-muted-foreground">{empty}</p>}
    </div>
  );
}

async function request<T>(account: string, command: CountdownScheduleCommand, signal: AbortSignal): Promise<T> {
  const response = await fetch("/api/countdown-schedules", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ account, command }),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    throw new Error(result?.error ?? "The schedule request failed. Try again.");
  }
  return result;
}

function ScheduleAction({ icon: Icon, label, disabled, onClick }: {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" size="icon" variant="outline" className="h-8 w-8 shrink-0"
          aria-label={label} disabled={disabled} onClick={onClick}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function CountdownSchedulesDialog({
  account,
  onClose,
  restoreFocus,
}: {
  account: string;
  onClose: () => void;
  restoreFocus: () => void;
}) {
  const [rows, setRows] = useState<CountdownScheduleSummary[] | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [parentPanel, setParentPanel] = useState<Panel | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [online, setOnline] = useState(true);
  const [name, setName] = useState("");
  const [emails, setEmails] = useState("");
  const [replace, setReplace] = useState(false);
  const [rebase, setRebase] = useState(false);
  const [firstDate, setFirstDate] = useState(() => new Date());
  const [firstTime, setFirstTime] = useState("");
  const [reviewNewer, setReviewNewer] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const dialogHeading = useRef<HTMLHeadingElement>(null);
  const draft = useCompetitionCountdown();
  const currentWindow = startWindow(draft.officialTops);

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  const panelKind = panel?.kind;
  useEffect(() => {
    if (panelKind) panelHeading.current?.focus();
    else dialogHeading.current?.focus();
  }, [panelKind]);

  const run = useCallback(async (work: (send: Send) => Promise<void>, mutating = false) => {
    if (activeRequest.current || !navigator.onLine) return;
    const controller = new AbortController();
    const session = countdownDraftSession();
    activeRequest.current = controller;
    setBusy(true);
    setSaving(mutating);
    setError("");
    setNotice("");
    const current = () => !controller.signal.aborted && session === countdownDraftSession();
    try {
      await work(async <T,>(command: CountdownScheduleCommand) => {
        if (!current()) throw new Error("Session changed");
        const response = await request<T>(account, command, controller.signal);
        if (!current()) throw new Error("Session changed");
        return response;
      });
    } catch (failure) {
      if (current()) setError(failure instanceof Error && navigator.onLine ?
        failure.message : "The schedule request failed. Check your connection and retry.");
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        if (current()) {
          setBusy(false);
          setSaving(false);
        }
      }
    }
  }, [account]);

  const refresh = useCallback((send: Send) =>
    send<CountdownScheduleSummary[]>({ operation: "list" }).then(setRows), []);

  useEffect(() => {
    void run(refresh);
  }, [run, refresh]);

  function open(next: Panel | null, parent: Panel | null = null) {
    setError("");
    setNotice("");
    setName(next?.kind === "rename" ? next.row.name : "");
    setEmails("");
    setReviewNewer(false);
    setConfirmed(false);
    setPanel(next);
    setParentPanel(parent);
  }

  function load(row: CountdownScheduleSummary) {
    void run(async (send) => {
      const record = await send<CountdownScheduleRecord>({ operation: "load", target: row.id });
      if (record.schema_version !== countdownScheduleVersion) {
        throw new Error("This schedule uses an unsupported format. Update the app before loading it.");
      }
      const parsed = countdownSchedulePayload.safeParse(record.payload);
      if (!parsed.success) throw new Error("This saved schedule contains invalid starts or settings.");
      setReplace(false);
      setRebase(false);
      const savedFirst = startWindow(parsed.data.officialTops)!.first;
      setFirstDate(new Date(savedFirst));
      setFirstTime(localDateTime(savedFirst).slice(11));
      open({ kind: "load", row: { ...row, name: record.name }, record, payload: parsed.data });
    });
  }

  function review(row: CountdownScheduleSummary, kind: "overwrite" | "access") {
    void run(async (send) => {
      const grants = await send<CountdownScheduleGrant[]>({ operation: "access", target: row.id });
      open({ kind, row, grants });
    });
  }

  const firstDay = localDateTime(firstDate.getTime()).slice(0, 10);
  let proposed: CountdownSchedulePayload | undefined;
  let timingError = "";
  if (panel?.kind === "load") {
    try {
      const originalFirst = startWindow(panel.payload.officialTops)!.first;
      const shift = rebase ? resolveLocalStart(`${firstDay}T${firstTime}`) - originalFirst : 0;
      proposed = shift ? {
        ...panel.payload,
        officialTops: panel.payload.officialTops.map((top) => ({
          ...top,
          timestamp: new Date(Date.parse(top.timestamp) + shift).toISOString(),
        })),
      } : panel.payload;
      if (proposed.officialTops.some((top) => top.timestamp.length > 24 || top.timestamp.startsWith("0000"))) {
        throw new Error("Choose a date that keeps every start within the supported calendar range.");
      }
    } catch (failure) {
      proposed = undefined;
      timingError = failure instanceof Error ? failure.message : "Invalid new first start.";
    }
  }

  function applyLoad() {
    if (!proposed || panel?.kind !== "load") return;
    const latest = useCompetitionCountdown.getState();
    const hasStarts = latest.officialTops.length > 0;
    const merge = hasStarts && !replace;
    if (hasStarts && replace && !window.confirm("Replace your current starts and schedule settings? Unsaved edits will be discarded.")) return;
    if (merge) {
      const overlap = scheduleOverlap(latest.officialTops, proposed.officialTops);
      if (overlap.intersects && !window.confirm(
        `The start windows overlap.${overlap.duplicates ? ` ${overlap.duplicates} added starts have the same timestamp and zone as current starts.` : ""} Add all starts anyway?`
      )) return;
    }
    if (merge) appendSavedCountdownStarts(proposed, panel.record);
    else replaceCountdownDraft(proposed, panel.record);
    onClose();
    toast.success("Schedule loaded into the working draft.");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!panel) return;
    const latest = useCompetitionCountdown.getState();
    const snapshot = scheduleSnapshot(latest);
    const target = "row" in panel ? panel.row.id : "";
    const expected_revision = "row" in panel ? panel.row.revision : 0;
    switch (panel.kind) {
      case "save":
        void run(async (send) => {
          const created = await send<Pick<CountdownScheduleRecord, "id" | "revision">>({
            operation: "create", new_name: name, new_payload: snapshot,
          });
          rememberCountdownDraftSource(created.id, created.revision);
          open(null);
          setNotice("Saved as a new private schedule.");
          await refresh(send);
        }, true);
        break;
      case "rename":
        void run(async (send) => {
          await send({ operation: "rename", target, expected_revision, new_name: name });
          open(null);
          await refresh(send);
        }, true);
        break;
      case "delete":
        void run(async (send) => {
          await send(panel.row.owned ? { operation: "delete", target, expected_revision } :
            { operation: "remove", target });
          open(null);
          await refresh(send);
        }, true);
        break;
      case "overwrite": {
        const baseline = countdownDraftBaseline(target);
        if (panel.grants.length && !confirmed) return;
        void run(async (send) => {
          const revision = await send<number>({
            operation: "overwrite",
            target,
            expected_revision: reviewNewer ? expected_revision : baseline ?? expected_revision,
            expected_recipients: panel.grants.map(({ id }) => id).sort(),
            new_payload: snapshot,
          });
          rememberCountdownDraftSource(target, revision);
          open(null);
          setNotice("Saved schedule overwritten.");
          await refresh(send);
        }, true);
        break;
      }
      case "access":
        void run(async (send) => {
          const result = await send<{ shared: number; failed_addresses: string[] }>({
            operation: "share", target, emails,
          });
          setEmails("");
          const failures = result.failed_addresses.length
            ? ` Access could not be granted to: ${result.failed_addresses.join(", ")}.`
            : "";
          const granted = result.shared === 1 ? "1 address has access now." : `${result.shared} addresses have access now.`;
          setNotice(granted + failures);
          const grants = await send<CountdownScheduleGrant[]>({ operation: "access", target });
          setPanel({ ...panel, grants });
          await refresh(send);
        }, true);
        break;
      case "load":
        applyLoad();
        break;
    }
  }

  const unavailable = busy || !online;
  const newer = panel?.kind === "overwrite" &&
    countdownDraftBaseline(panel.row.id) !== undefined &&
    countdownDraftBaseline(panel.row.id) !== panel.row.revision;
  const overlap = panel?.kind === "load" && !replace && proposed
    ? scheduleOverlap(draft.officialTops, proposed.officialTops) : null;
  const loadOriginal = panel?.kind === "load" ? startWindow(panel.payload.officialTops) : null;
  const loadPreview = proposed ? startWindow(proposed.officialTops) : null;

  return (
    <Dialog open modal onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent
        onPointerDownOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }}
        className="max-h-[94dvh] w-[calc(100%-1rem)] max-w-6xl grid-cols-[minmax(0,1fr)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle ref={dialogHeading} tabIndex={-1}>Countdown schedules</DialogTitle>
          <DialogDescription>Work on a local draft, or save it and share read-only access. Loaded schedules can be edited locally and saved as a new copy.</DialogDescription>
        </DialogHeader>
        {!online && <p role="status">Offline. You can keep using the working draft. Reconnect to use the library.</p>}
        <span className="sr-only" role="status">{busy ? "Contacting the schedule library…" : ""}</span>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {!panel ? (
          <>
            <div className="flex flex-wrap gap-2">
              <ScheduleAction icon={Save} label="Save current as new" disabled={unavailable || !currentWindow} onClick={() => open({ kind: "save" })} />
              <ScheduleAction icon={RefreshCw} label="Refresh schedules" disabled={unavailable} onClick={() => void run(refresh)} />
            </div>
            {rows?.length === 0 && <p>No saved countdown schedules yet.</p>}
            {rows && rows.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm [&_td]:p-2 [&_th]:p-2 [&_th]:text-left">
                  <thead><tr><th>Name</th><th>Access</th><th>Starts</th><th>First start</th><th>Last updated</th><th>Actions</th></tr></thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-t">
                        <th scope="row">{row.name}</th>
                        <td>
                          {row.owned
                            ? (row.shared_with_others ? "Shared with others" : "Owned")
                            : <>
                              <span className="block break-all">Shared by {row.shared_by_email ?? "an unknown account"}</span>
                              <span className="text-muted-foreground">Read-only</span>
                            </>}
                        </td>
                        <td>{row.start_count}</td>
                        <td>{DateTimeStringtoLocaleStringWithoutSeconds(row.first_start)}</td>
                        <td>{DateTimeStringtoLocaleStringWithoutSeconds(row.updated_at)}</td>
                        <td><div className="flex gap-1">
                          <ScheduleAction icon={FolderOpen} label="Load" disabled={unavailable} onClick={() => load(row)} />
                          {row.owned && <>
                            <ScheduleAction icon={Pencil} label="Rename" disabled={unavailable} onClick={() => open({ kind: "rename", row })} />
                            <ScheduleAction icon={Sheet} label="Overwrite with current" disabled={unavailable || !currentWindow} onClick={() => review(row, "overwrite")} />
                            <ScheduleAction icon={Users} label="Share / Manage access" disabled={unavailable} onClick={() => review(row, "access")} />
                          </>}
                          <ScheduleAction icon={row.owned ? Trash2 : ListX} label={row.owned ? "Delete schedule" : "Remove from my list"} disabled={unavailable} onClick={() => open({ kind: "delete", row })} />
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={submit} className="grid gap-3">
            <h2 tabIndex={-1} ref={panelHeading} className="font-semibold">
              {panel.kind === "save" ? "Save current as new" : `${{
                rename: "Rename", delete: panel.row.owned ? "Delete" : "Remove access to",
                load: "Load", overwrite: "Overwrite", access: "Manage access to",
              }[panel.kind]} ${panel.row.name}`}
            </h2>
            {"row" in panel && !panel.row.owned && (
              <p className="break-all text-sm text-muted-foreground">
                Shared by {panel.row.shared_by_email ?? "an unknown account"} · Read-only
              </p>
            )}
            {(panel.kind === "save" || panel.kind === "rename") && (
              <label>Schedule name<Input required maxLength={100} disabled={busy} value={name} onChange={(event) => setName(event.target.value)} /></label>
            )}
            {panel.kind === "save" &&
              <p>Current draft: {currentWindow ? describeWindow(currentWindow) : "No starts"}</p>}
            {panel.kind === "load" && loadOriginal && (
              <>
                <fieldset className="grid gap-3 rounded-lg border p-4">
                  <legend className="px-2 font-semibold">1. Choose the timing</legend>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <label className="flex items-center gap-2">
                      <input type="radio" name="timing" checked={!rebase} onChange={() => setRebase(false)} />
                      Keep original timing
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="radio" name="timing" checked={rebase} onChange={() => setRebase(true)} />
                      Choose new first start
                    </label>
                  </div>
                  {rebase && (
                    <div className="grid gap-1 sm:max-w-xs">
                      <label htmlFor="saved-schedule-first-start">New first start</label>
                      <OfficialTopPicker
                        id="saved-schedule-first-start"
                        date={firstDate}
                        time={firstTime.slice(0, 5)}
                        displayText={firstTime ? `${firstDay} ${firstTime.slice(0, 5)}` : firstDay}
                        onDateSelect={setFirstDate}
                        onTimeChange={setFirstTime}
                      />
                    </div>
                  )}
                  {timingError && (
                    <Alert variant="destructive">
                      <TriangleAlert className="h-4 w-4" />
                      <AlertTitle>Choose another start time</AlertTitle>
                      <AlertDescription>{timingError}</AlertDescription>
                    </Alert>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <SchedulePreview title="Original schedule" timing={loadOriginal} />
                    <SchedulePreview title="When loaded" timing={loadPreview} empty="Waiting for a valid first start." />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {Intl.DateTimeFormat().resolvedOptions().timeZone}
                  </p>
                </fieldset>
                <fieldset className="grid gap-3 rounded-lg border p-4">
                  <legend className="px-2 font-semibold">2. Update the working draft</legend>
                  {currentWindow ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-start gap-2 rounded-md border p-3 text-sm has-[:checked]:border-primary">
                        <input className="mt-1" type="radio" name="mode" checked={!replace} onChange={() => setReplace(false)} />
                        <span><span className="block font-medium">Add to current schedule</span>
                          <span className="text-muted-foreground">Keep your existing starts and schedule settings.</span></span>
                      </label>
                      <label className="flex cursor-pointer items-start gap-2 rounded-md border p-3 text-sm has-[:checked]:border-primary">
                        <input className="mt-1" type="radio" name="mode" checked={replace} onChange={() => setReplace(true)} />
                        <span><span className="block font-medium">Replace current schedule</span>
                          <span className="text-muted-foreground">Replace your existing starts and schedule settings.</span></span>
                      </label>
                    </div>
                  ) : <p className="text-sm text-muted-foreground">Your draft is empty. The starts and schedule settings will be loaded directly.</p>}
                  {overlap?.intersects && (
                    <Alert role="status">
                      <TriangleAlert className="h-4 w-4" />
                      <AlertTitle>The start windows overlap</AlertTitle>
                      {overlap.duplicates > 0 && (
                        <AlertDescription>
                          {overlap.duplicates} {overlap.duplicates === 1 ? "added start matches" : "added starts match"} an existing time and zone.
                        </AlertDescription>
                      )}
                    </Alert>
                  )}
                </fieldset>
              </>
            )}
            {panel.kind === "delete" && <p>{panel.row.owned ?
              "Delete this saved schedule and remove access for all recipients?" :
              "Remove only your access to this schedule?"} Your working draft will stay as it is.</p>}
            {panel.kind === "overwrite" && (
              <>
                <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="overwrite-comparison">
                  <div>
                    <h3 id="overwrite-comparison" className="font-semibold">Compare schedules</h3>
                    <p className="text-sm text-muted-foreground">The working draft will replace the saved starts and schedule settings. The name and sharing access stay the same.</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <SchedulePreview title="Currently saved" timing={{
                      count: panel.row.start_count,
                      first: Date.parse(panel.row.first_start),
                      last: Date.parse(panel.row.last_start),
                    }} />
                    <SchedulePreview title="Replacement · Current draft" timing={currentWindow} empty="No starts to save." />
                  </div>
                  {newer && (
                    <Alert>
                      <TriangleAlert className="h-4 w-4" />
                      <AlertTitle>The saved schedule has changed</AlertTitle>
                      <AlertDescription>
                        <label className="flex items-start gap-2">
                          <input className="mt-1" type="checkbox" checked={reviewNewer} disabled={busy} onChange={(event) => setReviewNewer(event.target.checked)} />
                          I reviewed the newer saved schedule and want to overwrite it.
                        </label>
                      </AlertDescription>
                    </Alert>
                  )}
                </section>
                <section className="grid gap-2 rounded-lg border p-4 text-sm" aria-labelledby="overwrite-access">
                  <h3 id="overwrite-access" className="text-base font-semibold">Who will see the replacement</h3>
                  {panel.grants.length > 0 ? (
                    <>
                      <ul className="flex flex-wrap gap-2">
                        {panel.grants.map(({ id, email }) => (
                          <li key={id} className="max-w-full break-all rounded-md bg-muted px-2 py-1">
                            {email ?? "Account without an available email"}
                          </li>
                        ))}
                      </ul>
                      <label className="flex items-start gap-2 rounded-md border p-3">
                        <input className="mt-1" type="checkbox" checked={confirmed} disabled={busy} onChange={(event) => setConfirmed(event.target.checked)} />
                        Share the entire replacement draft with these recipients, including any starts added from other schedules.
                      </label>
                    </>
                  ) : <p className="text-muted-foreground">Only you have access to this schedule.</p>}
                </section>
              </>
            )}
            {panel.kind === "access" && <>
              <p>Recipients get live read-only access in the app. No email invitations are sent. Revoking access cannot remove previously loaded starts, copies, or exported links.</p>
              {panel.grants.length === 0 ? <p>No recipients.</p> : (
                <ul className="grid gap-2">
                  {panel.grants.map(({ id, email }) => (
                    <li key={id} className="flex flex-wrap items-center justify-between gap-2">
                      {email ?? "Account without an available email"}
                      <Button type="button" size="sm" variant="outline" disabled={unavailable} onClick={() => {
                        void run(async (send) => {
                          await send({ operation: "revoke", target: panel.row.id, recipient: id });
                          const grants = await send<CountdownScheduleGrant[]>({ operation: "access", target: panel.row.id });
                          setPanel({ ...panel, grants });
                          await refresh(send);
                        }, true);
                      }}>Revoke access</Button>
                    </li>
                  ))}
                </ul>
              )}
              <label>Recipient emails (comma-separated, up to 10)<Input required maxLength={3000} disabled={busy} value={emails} onChange={(event) => setEmails(event.target.value)} /></label>
            </>}
            <DialogFooter className="gap-2 sm:space-x-0">
              <Button type="button" variant="secondary" disabled={busy} onClick={() => open(parentPanel)}>Close</Button>
              {panel.kind === "overwrite" && (
                <Button type="button" variant="outline" disabled={busy || !currentWindow} onClick={() => open({ kind: "save" }, panel)}>
                  Save current as new
                </Button>
              )}
              <Button type="submit" variant={panel.kind === "delete" || panel.kind === "overwrite" ? "destructive" : "default"} disabled={
                (panel.kind === "load" ? !proposed : unavailable) ||
                ((panel.kind === "save" || panel.kind === "overwrite") && !currentWindow) ||
                (panel.kind === "overwrite" && ((panel.grants.length > 0 && !confirmed) || (newer && !reviewNewer)))
              }>{panel.kind === "load" ? "Apply load" :
                panel.kind === "access" ? "Grant access" :
                panel.kind === "delete" ? (panel.row.owned ? "Delete schedule" : "Remove access") :
                panel.kind === "overwrite" ? "Confirm overwrite" : "Save"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
