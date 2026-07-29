import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2, XCircle, Loader2, Play, RotateCcw, ArrowLeft, Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useConfigMap } from "@/hooks/useSiteConfig";

type PathKey = "stripe" | "paypal" | "whatsapp";
type StepStatus = "pending" | "running" | "pass" | "fail";

interface LogEntry {
  ts: string;
  path: PathKey | "system";
  level: "info" | "success" | "warn" | "error";
  msg: string;
}

interface PathResult {
  key: PathKey;
  label: string;
  status: StepStatus;
  steps: { name: string; status: StepStatus; detail?: string }[];
  bookingId?: string;
  redirectTarget?: string;
  error?: string;
}

const NPR_RATE = 154.22;

const FIXTURE = {
  customer_name: "Dev Tester",
  customer_email: "devtest@himalayansync.local",
  customer_phone: "9800000000",
  trek_name: "DEV — Sandbox Trek",
  trek_price_usd: 1234,
  travelers: "2",
  special_requests: "Automated dev sandbox run — safe to delete.",
};

const initialPaths = (): PathResult[] => [
  {
    key: "stripe",
    label: "Stripe (card)",
    status: "pending",
    steps: [
      { name: "Insert booking (status=processing)" },
      { name: "Resolve checkout URL" },
      { name: "Simulate provider verification (1s)" },
      { name: "Update booking status=paid" },
      { name: "Verify status persisted" },
      { name: "Compute /booking-success redirect payload" },
    ].map((s) => ({ ...s, status: "pending" as StepStatus })),
  },
  {
    key: "paypal",
    label: "PayPal",
    status: "pending",
    steps: [
      { name: "Insert booking (status=processing)" },
      { name: "Resolve checkout URL" },
      { name: "Simulate provider verification (1s)" },
      { name: "Update booking status=paid" },
      { name: "Verify status persisted" },
      { name: "Compute /booking-success redirect payload" },
    ].map((s) => ({ ...s, status: "pending" as StepStatus })),
  },
  {
    key: "whatsapp",
    label: "Bank transfer (WhatsApp)",
    status: "pending",
    steps: [
      { name: "Insert booking (status=pending)" },
      { name: "Verify status persisted as pending" },
      { name: "Compute /payment-pending redirect payload" },
    ].map((s) => ({ ...s, status: "pending" as StepStatus })),
  },
];

const DevPaymentTest = () => {
  const navigate = useNavigate();
  const { config } = useConfigMap();
  const [paths, setPaths] = useState<PathResult[]>(initialPaths());
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // DEV-only guard
  useEffect(() => {
    if (!import.meta.env.DEV) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [logs]);

  const log = (path: LogEntry["path"], level: LogEntry["level"], msg: string) => {
    const entry: LogEntry = {
      ts: new Date().toLocaleTimeString(),
      path,
      level,
      msg,
    };
    // eslint-disable-next-line no-console
    console.log(`[devtest:${path}] ${msg}`);
    setLogs((p) => [...p, entry]);
  };

  const updateStep = (
    pathKey: PathKey,
    stepIdx: number,
    status: StepStatus,
    detail?: string,
  ) => {
    setPaths((prev) =>
      prev.map((p) => {
        if (p.key !== pathKey) return p;
        const steps = p.steps.map((s, i) =>
          i === stepIdx ? { ...s, status, detail } : s,
        );
        return { ...p, steps };
      }),
    );
  };

  const setPathStatus = (
    pathKey: PathKey,
    patch: Partial<PathResult>,
  ) => {
    setPaths((prev) =>
      prev.map((p) => (p.key === pathKey ? { ...p, ...patch } : p)),
    );
  };

  const runStripeOrPaypal = async (key: "stripe" | "paypal") => {
    setPathStatus(key, { status: "running" });
    const label = key === "stripe" ? "Stripe" : "PayPal";
    log(key, "info", `▶ Starting ${label} simulation`);

    try {
      // Step 1: insert
      updateStep(key, 0, "running");
      const priceNPR = Math.round(FIXTURE.trek_price_usd * NPR_RATE);
      const { data: inserted, error } = await supabase
        .from("bookings")
        .insert({
          ...FIXTURE,
          trek_price_npr: priceNPR,
          travel_date: new Date().toISOString().slice(0, 10),
          payment_method: key,
          status: "processing",
        })
        .select("id")
        .single();
      if (error || !inserted) throw new Error(error?.message || "Insert failed");
      const bookingId = inserted.id;
      setPathStatus(key, { bookingId });
      updateStep(key, 0, "pass", `id=${bookingId.slice(0, 8)}…`);
      log(key, "success", `Inserted booking ${bookingId} (status=processing)`);

      // Step 2: resolve URL
      updateStep(key, 1, "running");
      const url =
        key === "stripe"
          ? (config["payment_stripe_url"] || "").trim()
          : (config["payment_paypal_url"] || "").trim();
      const hasUrl = !!url && /^https?:\/\//i.test(url);
      updateStep(key, 1, "pass", hasUrl ? "configured" : "missing (skipped open)");
      log(
        key,
        hasUrl ? "info" : "warn",
        hasUrl ? `Checkout URL resolved: ${url}` : `No ${label} URL in site_config — skipping window.open`,
      );

      // Step 3: simulated verification (shortened from 3s to 1s for tests)
      updateStep(key, 2, "running");
      await new Promise((r) => setTimeout(r, 1000));
      updateStep(key, 2, "pass");
      log(key, "info", "Simulated provider verification complete");

      // Step 4: mark paid
      updateStep(key, 3, "running");
      const { error: updErr } = await supabase
        .from("bookings")
        .update({ status: "paid" })
        .eq("id", bookingId);
      if (updErr) throw new Error(`Update failed: ${updErr.message}`);
      updateStep(key, 3, "pass");
      log(key, "success", "Booking updated → status=paid");

      // Step 5: verify persisted
      updateStep(key, 4, "running");
      const { data: row, error: readErr } = await supabase
        .from("bookings")
        .select("status")
        .eq("id", bookingId)
        .maybeSingle();
      if (readErr || !row) throw new Error(readErr?.message || "Read-back failed");
      if (row.status !== "paid")
        throw new Error(`Expected status=paid, got ${row.status}`);
      updateStep(key, 4, "pass", `status=${row.status}`);
      log(key, "success", `Read-back confirmed status=${row.status}`);

      // Step 6: redirect payload
      updateStep(key, 5, "running");
      const payload = {
        bookingId,
        customerName: FIXTURE.customer_name,
        customerEmail: FIXTURE.customer_email,
        trekName: FIXTURE.trek_name,
        priceUSD: FIXTURE.trek_price_usd,
        priceNPR,
        travelDate: new Date().toDateString(),
        paymentMethod: key,
      };
      updateStep(key, 5, "pass", "→ /booking-success");
      setPathStatus(key, { redirectTarget: "/booking-success" });
      log(key, "success", `Redirect payload ready: ${JSON.stringify(payload)}`);

      setPathStatus(key, { status: "pass" });
      log(key, "success", `✔ ${label} path PASSED`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      log(key, "error", `✘ ${label} path FAILED: ${msg}`);
      setPathStatus(key, { status: "fail", error: msg });
      // mark any running step as fail
      setPaths((prev) =>
        prev.map((p) =>
          p.key === key
            ? {
                ...p,
                steps: p.steps.map((s) =>
                  s.status === "running" ? { ...s, status: "fail" as StepStatus } : s,
                ),
              }
            : p,
        ),
      );
    }
  };

  const runWhatsApp = async () => {
    const key: PathKey = "whatsapp";
    setPathStatus(key, { status: "running" });
    log(key, "info", "▶ Starting Bank transfer simulation");

    try {
      updateStep(key, 0, "running");
      const priceNPR = Math.round(FIXTURE.trek_price_usd * NPR_RATE);
      const { data: inserted, error } = await supabase
        .from("bookings")
        .insert({
          ...FIXTURE,
          trek_price_npr: priceNPR,
          travel_date: new Date().toISOString().slice(0, 10),
          payment_method: "whatsapp",
          status: "pending",
        })
        .select("id")
        .single();
      if (error || !inserted) throw new Error(error?.message || "Insert failed");
      const bookingId = inserted.id;
      setPathStatus(key, { bookingId });
      updateStep(key, 0, "pass", `id=${bookingId.slice(0, 8)}…`);
      log(key, "success", `Inserted booking ${bookingId} (status=pending)`);

      updateStep(key, 1, "running");
      const { data: row } = await supabase
        .from("bookings")
        .select("status")
        .eq("id", bookingId)
        .maybeSingle();
      if (!row || row.status !== "pending")
        throw new Error(`Expected pending, got ${row?.status}`);
      updateStep(key, 1, "pass", `status=${row.status}`);
      log(key, "success", `Read-back confirmed status=${row.status}`);

      updateStep(key, 2, "running");
      const payload = {
        customerName: FIXTURE.customer_name,
        customerEmail: FIXTURE.customer_email,
        trekName: FIXTURE.trek_name,
      };
      updateStep(key, 2, "pass", "→ /payment-pending");
      setPathStatus(key, { redirectTarget: "/payment-pending" });
      log(key, "success", `Redirect payload ready: ${JSON.stringify(payload)}`);

      setPathStatus(key, { status: "pass" });
      log(key, "success", "✔ Bank transfer path PASSED");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      log(key, "error", `✘ Bank transfer path FAILED: ${msg}`);
      setPathStatus(key, { status: "fail", error: msg });
      setPaths((prev) =>
        prev.map((p) =>
          p.key === key
            ? {
                ...p,
                steps: p.steps.map((s) =>
                  s.status === "running" ? { ...s, status: "fail" as StepStatus } : s,
                ),
              }
            : p,
        ),
      );
    }
  };

  const runAll = async () => {
    setRunning(true);
    setDone(false);
    setPaths(initialPaths());
    setLogs([]);
    log("system", "info", "════ Dev Payment Test Suite started ════");
    await runStripeOrPaypal("stripe");
    await runStripeOrPaypal("paypal");
    await runWhatsApp();
    log("system", "info", "════ Suite finished ════");
    setRunning(false);
    setDone(true);
  };

  const reset = () => {
    setPaths(initialPaths());
    setLogs([]);
    setDone(false);
  };

  const passCount = paths.filter((p) => p.status === "pass").length;
  const failCount = paths.filter((p) => p.status === "fail").length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-6 py-10 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            DEV ONLY · Payment Sandbox
          </span>
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
          Payment Path Test Suite
        </h1>
        <p className="text-muted-foreground mb-6">
          Runs Stripe, PayPal, and Bank-transfer flows against real fixture bookings
          (no live provider calls). Verifies inserts, status transitions, and redirect
          payloads.
        </p>

        <div className="flex flex-wrap gap-3 mb-8">
          <Button onClick={runAll} disabled={running} className="gap-2">
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {running ? "Running…" : "Run all tests"}
          </Button>
          <Button onClick={reset} variant="outline" disabled={running} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
          {done && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-muted">
              <span className="text-sm font-medium">
                {passCount}/{paths.length} passed
              </span>
              {failCount > 0 && (
                <span className="text-sm text-destructive font-medium">
                  · {failCount} failed
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {paths.map((p) => (
            <div
              key={p.key}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold">{p.label}</h3>
                <StatusBadge status={p.status} />
              </div>
              <ul className="space-y-2">
                {p.steps.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <StepIcon status={s.status} />
                    <div className="flex-1 min-w-0">
                      <span
                        className={
                          s.status === "fail"
                            ? "text-destructive"
                            : s.status === "pass"
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        {s.name}
                      </span>
                      {s.detail && (
                        <span className="block text-xs text-muted-foreground truncate">
                          {s.detail}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {p.error && (
                <p className="mt-3 text-xs text-destructive break-words">
                  {p.error}
                </p>
              )}
              {p.redirectTarget && p.status === "pass" && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Would redirect to <code>{p.redirectTarget}</code>
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/50">
            <Terminal className="h-4 w-4" />
            <span className="text-sm font-medium">Live log feed</span>
            <span className="ml-auto text-xs text-muted-foreground">
              {logs.length} entries
            </span>
          </div>
          <div
            ref={logRef}
            className="h-72 overflow-auto p-4 font-mono text-xs bg-background"
          >
            {logs.length === 0 ? (
              <p className="text-muted-foreground">No log entries yet. Click "Run all tests".</p>
            ) : (
              logs.map((l, i) => (
                <div key={i} className="flex gap-2 py-0.5">
                  <span className="text-muted-foreground shrink-0">{l.ts}</span>
                  <span
                    className={
                      l.path === "stripe"
                        ? "text-blue-500 shrink-0"
                        : l.path === "paypal"
                        ? "text-yellow-500 shrink-0"
                        : l.path === "whatsapp"
                        ? "text-green-500 shrink-0"
                        : "text-muted-foreground shrink-0"
                    }
                  >
                    [{l.path}]
                  </span>
                  <span
                    className={
                      l.level === "error"
                        ? "text-destructive"
                        : l.level === "success"
                        ? "text-emerald-500"
                        : l.level === "warn"
                        ? "text-amber-500"
                        : "text-foreground"
                    }
                  >
                    {l.msg}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Note: This route is only available in development builds. Test bookings are
          inserted into the live <code>bookings</code> table with the prefix
          "DEV — Sandbox Trek" so you can filter and delete them later.
        </p>
      </div>
    </div>
  );
};

const StepIcon = ({ status }: { status: StepStatus }) => {
  if (status === "pass") return <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />;
  if (status === "fail") return <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />;
  if (status === "running")
    return <Loader2 className="h-4 w-4 text-primary animate-spin mt-0.5 shrink-0" />;
  return <span className="h-4 w-4 rounded-full border border-border mt-0.5 shrink-0" />;
};

const StatusBadge = ({ status }: { status: StepStatus }) => {
  const map: Record<StepStatus, { label: string; cls: string }> = {
    pending: { label: "Idle", cls: "bg-muted text-muted-foreground" },
    running: { label: "Running", cls: "bg-primary/15 text-primary" },
    pass: { label: "Pass", cls: "bg-emerald-500/15 text-emerald-600" },
    fail: { label: "Fail", cls: "bg-destructive/15 text-destructive" },
  };
  const v = map[status];
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${v.cls}`}>
      {v.label}
    </span>
  );
};

export default DevPaymentTest;
