// import * as Sentry from "@sentry/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ArrowRight,
  Package,
  MessageSquare,
  Pill,
  Users,
  Bookmark,
  Stethoscope,
  Shield,
  FileText,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  X,
  HelpCircle,
  Thermometer,
} from "lucide-react";
import { CheckInForms } from "../../components/dashboard/CheckInForms";
import {
  CartProducts,
  type CartProductsRef,
} from "../../components/dashboard/CartProducts";
import { ImportantNotes } from "../../components/ImportantNotes";
import { storage } from "../../utils/storage";
// import { useHotjarIdentify } from "../../hooks/useHotjar";
import { SUPPORT_EMAIL } from "../../constants/site";
import { panelApi } from "../../services/api/config";

const quickNavItems = [
  { icon: Package, label: "Orders", href: "/orders" },
  { icon: MessageSquare, label: "Talk to Dr.", href: "/chat" },
  { icon: Pill, label: "Refills", href: "/refills" },
  { icon: Users, label: "Account", href: "/account" },
];

const whatIsItems = [
  {
    icon: Stethoscope,
    title: "Telehealth-first",
    description:
      "A licensed clinician reviews your medical intake—no in-person visits needed.",
  },
  {
    icon: Shield,
    title: "Clinician approval",
    description:
      "If approved, your medication is prepared by a licensed U.S. pharmacy.",
  },
  {
    icon: FileText,
    title: "Prescription-only",
    description: "You'll receive medication only after clinician approval.",
  },
  {
    icon: CreditCard,
    title: "Automatic refund",
    description:
      `If not approved, you'll be 100% refunded. Email ${SUPPORT_EMAIL} to confirm.`,
  },
];

const orderSteps = [
  {
    step: 1,
    title: "Order Placed",
    description: "You complete checkout and your medical intake is submitted.",
  },
  {
    step: 2,
    title: "Clinician Review",
    description: "1-3 business days. A licensed clinician reviews your intake.",
  },
  {
    step: 3,
    title: "Possible Follow-Up",
    description: "Your provider may message you in your patient portal.",
  },
  {
    step: 4,
    title: "Medication Preparation",
    description:
      "2-5 business days. Prescription sent to a licensed U.S. pharmacy.",
  },
  {
    step: 5,
    title: "Shipping & Tracking",
    description:
      "You'll receive a tracking email once your order leaves the pharmacy.",
  },
];

const importantReminders = [
  "Your dose is based on your provider's prescription, not the vial size",
  "The vial may contain multiple weekly doses",
  "Always follow the exact instructions from your provider",
  "Do not adjust your dose unless instructed by your clinician",
];

export function Dashboard() {
  const cartProductsRef = useRef<CartProductsRef>(null);
  const dashboardContentRef = useRef<HTMLDivElement>(null);
  const [medicationOpenPanel, setMedicationOpenPanel] = useState<string | null>(
    "injection-basics"
  );
  const [isOnboardingVisible, setIsOnboardingVisible] = useState(true);
  const [loginCount, setLoginCount] = useState<number | null>(null);

  // Identify user in Hotjar with email as userId and orderID in custom attributes
  // This is called after user data is available (best practice)
  // useHotjarIdentify();

  // Call update-login-count API every time dashboard is viewed; when login_count > 4 we hide onboarding sections
  const fetchLoginCount = useCallback(() => {
    const userData = storage.getUserData();
    const email = userData?.email?.trim();
    if (!email) return;
    const url = `${panelApi.ageshiftUrl("update-login-count")}?email=${encodeURIComponent(email)}`;
    const loginToken = storage.getLoginToken();
    fetch(url, {
      headers: loginToken ? { Authorization: loginToken } : undefined,
    })
      .then((res) => res.json())
      .then((data: { status?: number; email?: string; login_count?: number }) => {
        if (data != null && typeof data.login_count === "number") {
          setLoginCount(data.login_count);
        }
      })
      .catch((err) => console.warn("[Dashboard] update-login-count failed:", err));
  }, []);

  useEffect(() => {
    fetchLoginCount();
  }, [fetchLoginCount]);

  // When user returns to this tab/window, refresh login count so view stays dynamic
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchLoginCount();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [fetchLoginCount]);

  const handleFormCompleted = async () => {
    if (cartProductsRef.current) {
      await cartProductsRef.current.refresh();
    }
  };

  const scrollToContent = () => {
    const actionRequired = document.getElementById("action-required");
    if (actionRequired) {
      actionRequired.scrollIntoView({ behavior: "smooth" });
    } else {
      dashboardContentRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const hideOnboardingSections = loginCount !== null && loginCount > 4;

  // useEffect(() => {
  //   Sentry.captureMessage("Dashboard loaded");
  //   Sentry.logger.info('User triggered test log', { log_source: 'sentry_test' })
  // }, [])

  return (
    <div className="pb-4 animate-fade-in">
      {/* <section className="px-4 pt-4 pb-2">
        <ImportantNotes />
      </section> */}
      {/* Hero – match 8080/welcome */}
      <section className="px-4 pt-4 pb-2">
        <div className="gradient-bg rounded-2xl p-6 text-primary-foreground relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-5 h-5" />
              <span className="bg-white/20 text-primary-foreground border-0 text-xs font-medium px-2.5 py-1 rounded-full">
                Quick-Start Guide
              </span>
            </div>
            <h1 className="text-2xl font-bold mb-2">Welcome to FIT50MD</h1>
            <p className="text-sm opacity-90 leading-relaxed">
              We're glad you're here. Clear pricing, real clinicians, and no unnecessary friction—just the way healthcare should be.
            </p>
            {/* <p className="text-xs opacity-70 mt-3 flex items-center gap-1.5">
              <Clock className="w-3 h-3" /> 2–3 min read
            </p> */}
          </div>
        </div>
      </section>

      {/* Continue to Dashboard + Quick Links – match 8080/welcome */}
      <section className="px-4 py-2">
        <button
          type="button"
          onClick={scrollToContent}
          className="w-full h-12 rounded-full text-sm font-medium gap-2 mb-3 inline-flex items-center justify-center bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 transition-[background-color] px-6"
        >
          Continue to Dashboard <ArrowRight className="w-4 h-4" />
        </button>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {quickNavItems.map(({ icon: Icon, label, href }) => (
            <Link
              key={label}
              to={href}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 bg-[#FAF9F7] text-gray-700 shrink-0 transition-colors hover:border-gray-400"
            >
              <Icon className="w-4 h-4 shrink-0 text-gray-900" strokeWidth={2} />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div ref={dashboardContentRef} className="scroll-mt-4">
        {/* Bookmark tip – hidden after login count > 4 (same as Our Story / onboarding) */}
        {!hideOnboardingSections && (
          <section className="px-4 py-1">
            <div className="bookmark-box flex items-start gap-3 p-3 rounded-xl shadow-md animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_3]">
              <div className="relative shrink-0 mt-0.5">
                <Bookmark className="w-5 h-5 text-warning" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-destructive rounded-full animate-ping" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-destructive rounded-full" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground mb-0.5">📌 Bookmark this page!</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Most common questions are answered here. <strong className="text-foreground">Please read before emailing support</strong>—it'll save you time.
                </p>
              </div>
            </div>
          </section>
        )}

        {!hideOnboardingSections && (
          <>
            {/* Our Story – reference: white card, rounded corners, shadow, circular lavender icon */}
            <section className="px-4 py-3">
              <div className="rounded-xl p-4 bg-white shadow-sm" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gray-100">
                    <Users className="w-5 h-5 text-gray-900" strokeWidth={2} />
                  </div>
                  <h2 className="text-base font-bold text-gray-800">Our Story</h2>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  At FIT50MD, our vision propels us to transform healthcare accessibility and engagement.
                  <br />
                  <br />
                  Our aim is to embolden individuals in managing their health by providing a dependable, hassle-free avenue for prescription medications. We champion the belief that everyone merits seamless access to essential medications, and our commitment is unwavering in fulfilling that pledge.</p>
              </div>
            </section>

            {/* What FIT50MD Is – reference: white cards, rounded corners, shadow, circular blue icons */}
            <section className="px-4 py-2">
              <h2 className="text-lg font-bold text-gray-800 mb-3 px-1">What FIT50MD Is</h2>
              <div className="space-y-3">
                {whatIsItems.map(({ icon: Icon, title, description }) => (
                  <div
                    key={title}
                    className="rounded-xl p-4 flex items-start gap-3 bg-white shadow-sm"
                    style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gray-100">
                      <Icon className="w-5 h-5 text-gray-900" strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800">{title}</p>
                      <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                        {title === "Automatic refund" ? (
                          <>
                            If not approved, you'll be 100% refunded. Email{" "}
                            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-gray-900 hover:underline">{SUPPORT_EMAIL}</a> to confirm.
                          </>
                        ) : (
                          description
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* What Happens After You Order – match 8080/welcome */}
            <section className="px-4 py-4">
              <h2 className="text-lg font-semibold text-foreground mb-3 px-1">What Happens After You Order</h2>
              <div className="glass-card overflow-hidden">
                {orderSteps.map(({ step, title, description }, i, arr) => (
                  <div key={step} className={`flex items-start gap-4 p-4 ${i < arr.length - 1 ? "border-b border-border" : ""}`}>
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-primary-foreground text-xs font-bold">
                        {step}
                      </div>
                      {i < arr.length - 1 && <div className="w-px h-full bg-border mt-1" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="warning-note flex items-start gap-2 mt-3 p-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <p className="text-xs text-foreground leading-relaxed">
                  <strong>Most delays happen</strong> when messages in the patient portal aren't answered. Check your portal regularly.
                </p>
              </div>
            </section>

            {/* Your Patient Portal – exact 8080/welcome */}
            <section className="px-4 py-2">
              <h2 className="text-lg font-semibold text-foreground mb-3 px-1">Your Patient Portal</h2>
              <div className="glass-card p-4">
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  Your portal is the main hub for your care. Important updates live here—not everything comes through email.
                </p>
                <div className="space-y-2">
                  {[
                    "Message your licensed provider",
                    "Receive follow-up questions after ordering",
                    "Complete required check-ins",
                    "Get refill approvals for future shipments",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600" strokeWidth={2.5} />
                      <span className="text-xs text-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Plans, Shipments & Check-Ins – reference: dark blue/purple title, white cards, grey Check-in button */}
            <section className="px-4 py-4">
              <h2 className="text-xl font-bold mb-4 px-1 text-gray-900">Plans, Shipments & Check-Ins</h2>
              <div className="space-y-3">
                {[
                  { plan: "1-Month", shipments: "1 shipment", checkin: false },
                  { plan: "3-Month", shipments: "1 shipment", checkin: false },
                  { plan: "6-Month", shipments: "2 shipments", checkin: true },
                  { plan: "12-Month", shipments: "Quarterly shipments", checkin: true },
                ].map((p) => (
                  <div
                    key={p.plan}
                    className="rounded-xl p-4 flex items-center justify-between bg-white border border-gray-200 shadow-sm"
                    style={{ borderColor: "#EAEAEA" }}
                  >
                    <div>
                      <p className="text-base font-bold text-gray-900">{p.plan} Plan</p>
                      <p className="text-sm font-normal mt-0.5" style={{ color: "#6F7F9B" }}>{p.shipments}</p>
                    </div>
                    {p.checkin && (
                      <Link
                        to="/refills"
                        className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors"
                      >
                        Check-in required
                      </Link>
                    )}
                  </div>
                ))}
              </div>
              <div
                className="mt-4 rounded-2xl px-5 py-4 border"
                style={{ backgroundColor: "#F8F8F8", borderColor: "#E8E4EC" }}
              >
                <p className="text-sm leading-relaxed text-left">
                  <strong style={{ color: "#4A4560" }}>About check-ins:</strong>
                  <span style={{ color: "#5C5C7B" }}> Completed online—no calls or video visits. Recommended 2 weeks before your last supply runs out.</span>
                </p>
              </div>
            </section>

            {/* Your Medication & Vials – reference: dark purple-blue, white card, 8–12px radius, #E0E0EB dividers */}
            <section className="px-4 py-2">
              <h2 className="text-xl font-bold mb-5 px-1 text-gray-900">Your Medication & Vials</h2>
              <div
                className="bg-white overflow-hidden"
                style={{ border: "1px solid #E0E0EB", borderRadius: "10px" }}
              >
                <div style={{ borderBottom: "1px solid #E0E0EB" }}>
                  <button
                    type="button"
                    onClick={() => setMedicationOpenPanel((p) => (p === "injection-basics" ? null : "injection-basics"))}
                    className="flex w-full items-center justify-between py-4 px-5 text-left font-normal text-base text-gray-900 hover:bg-gray-50/50 transition-colors"
                  >
                    Injection basics
                    {medicationOpenPanel === "injection-basics" ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-gray-900" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-gray-900" />
                    )}
                  </button>
                  {medicationOpenPanel === "injection-basics" && (
                    <div className="px-6 pb-6 pt-4 text-sm text-gray-600 leading-relaxed space-y-2" style={{ borderTop: "1px solid #E0E0EB" }}>
                      <p>Most patients inject once per week. Your dose is determined by your provider, not the vial size. The same vial may last multiple weeks.</p>
                      <p>Your package includes supplies and instructions. If unsure about how or where to inject, we can provide a step-by-step guide.</p>
                    </div>
                  )}
                </div>
                <div style={{ borderBottom: "1px solid #E0E0EB" }}>
                  <button
                    type="button"
                    onClick={() => setMedicationOpenPanel((p) => (p === "vial-label" ? null : "vial-label"))}
                    className="flex w-full items-center justify-between py-4 px-5 text-left font-normal text-base text-gray-900 hover:bg-gray-50/50 transition-colors"
                  >
                    How to read your vial label
                    {medicationOpenPanel === "vial-label" ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-gray-900" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-gray-900" />
                    )}
                  </button>
                  {medicationOpenPanel === "vial-label" && (
                    <div className="px-6 pb-6 pt-4 text-sm text-gray-600 leading-relaxed space-y-3" style={{ borderTop: "1px solid #E0E0EB" }}>
                      <div className="p-3 rounded-lg bg-gray-100 border border-gray-200">
                        <p className="font-medium text-gray-900 mb-1">Example label:</p>
                        <p className="font-mono text-gray-800">Tirzepatide + Glycine</p>
                        <p className="font-mono text-gray-800">10 mg / 0.5 mg per 1 mL</p>
                      </div>
                      <p>This means every 1 mL contains 10 mg tirzepatide and 0.5 mg glycine (a stabilizer).</p>
                      <div className="p-3 rounded-lg bg-gray-100 border border-gray-200">
                        <p className="font-medium text-gray-900 mb-1">Example dose calculation:</p>
                        <p>Provider prescribes 5 mg/week → 0.5 mL → 50 units on a standard insulin syringe.</p>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setMedicationOpenPanel((p) => (p === "important-reminders" ? null : "important-reminders"))}
                    className="flex w-full items-center justify-between py-4 px-5 text-left font-normal text-base text-gray-900 hover:bg-gray-50/50 transition-colors"
                  >
                    Important reminders
                    {medicationOpenPanel === "important-reminders" ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-gray-900" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-gray-900" />
                    )}
                  </button>
                  {medicationOpenPanel === "important-reminders" && (
                    <div className="px-6 pb-6 pt-4 space-y-1.5 text-sm text-gray-600" style={{ borderTop: "1px solid #E0E0EB" }}>
                      {importantReminders.map((r) => (
                        <div key={r} className="flex items-start gap-2">
                          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Shipping & Packaging – screenshot: white card, light green Stability box, green icon */}
            <section className="px-4 py-4">
              <h2 className="text-lg font-semibold text-foreground mb-3 px-1">Shipping & Packaging</h2>
              <div className="glass-card p-4">
                <div className="space-y-2 text-xs text-foreground leading-relaxed">
                  <p>All medications ship from licensed U.S. compounding pharmacies, packaged cold with ice packs. Tracking is sent once your package leaves the pharmacy.</p>
                  <p>Short delays can occur due to severe weather, holidays, or pharmacy volume—this does not affect medication quality or safety.</p>
                </div>
                <div
                  className="mt-4 p-4 rounded-xl border"
                  style={{ backgroundColor: "#E8F5E9", borderColor: "#A5D6A7" }}
                >
                  <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Thermometer className="w-4 h-4 shrink-0 text-green-600" fill="currentColor" />
                    Stability Testing
                  </p>
                  <ul className="space-y-2 text-sm text-gray-800 list-disc list-inside leading-relaxed">
                    <li>Stable up to 21 days at 86°F (30°C)</li>
                    <li>Stable up to 4 days at 104°F (40°C)</li>
                    <li>Stable 72+ hours in transit without ice packs</li>
                  </ul>
                  <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                    Confirmed by ProRx Pharma, an FDA-registered 503B facility. Punctured vials must be refrigerated.
                  </p>
                </div>
              </div>
            </section>

            {/* Refills – exact 8080/welcome */}
            <section className="px-4 py-2">
              <h2 className="text-lg font-semibold text-foreground mb-3 px-1">Refills</h2>
              <div className="glass-card p-4">
                <div className="space-y-2 mb-3">
                  {[
                    { icon: X, text: "No auto-refills — nothing ships unless you request it", isCross: true },
                    { icon: X, text: "No surprise charges — you always know what you're paying", isCross: true },
                    { icon: CheckCircle2, text: "Same price even if your dose changes", isCross: false },
                    { icon: CheckCircle2, text: "You reorder when you're ready", isCross: false },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      {item.isCross ? (
                        <item.icon className="w-3.5 h-3.5 shrink-0" style={{ color: "#E57373" }} strokeWidth={2} />
                      ) : (
                        <item.icon className="w-4 h-4 shrink-0 text-green-600" strokeWidth={2.5} />
                      )}
                      <span className="text-xs text-foreground">{item.text}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  About two weeks before you run out, log into your portal and complete the Refill Check-In Form. No calls or appointments—just a quick online check-in.
                </p>
              </div>
            </section>

            {/* Getting Help – reference: dark blue title, lavender Provider icon, teal Support icon */}
            <section className="px-4 py-4">
              <h2 className="text-lg font-bold mb-3 px-1 text-gray-900">Getting Help</h2>
              <div className="grid grid-cols-2 gap-2">
                <div className="glass-card p-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center mb-2 shrink-0 bg-gray-100">
                    <Stethoscope className="w-4 h-4 text-gray-900" strokeWidth={2} />
                  </div>
                  <p className="text-xs font-bold mb-1 text-gray-900">Provider</p>
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    Dose changes, side effects, missed doses, medication concerns
                  </p>
                  <Link to="/chat" className="text-[10px] mt-2 font-medium block underline text-gray-900 hover:opacity-80">
                    Via patient portal
                  </Link>
                </div>
                <Link
                  to="/member-support"
                  className="glass-card p-3 block hover:opacity-95 transition-opacity active:scale-[0.98]"
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center mb-2 shrink-0 bg-gray-100">
                    <HelpCircle className="w-4 h-4 text-gray-900" strokeWidth={2} />
                  </div>
                  <p className="text-xs font-bold mb-1 text-gray-900">Support</p>
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    Order status, shipping, billing, portal access, general questions
                  </p>
                  <p className="text-[10px] text-gray-600 mt-2">Mon–Fri, 9–6 PM ET</p>
                </Link>
              </div>
            </section>

            {/* Quick Tips – exact 8080/welcome */}
            <section className="px-4 py-2">
              <h2 className="text-lg font-semibold text-foreground mb-3 px-1">Quick Tips</h2>
              <div className="glass-card p-4 text-card-foreground">
                <div className="space-y-3">
                  {[
                    { tip: "Check your patient portal regularly", detail: "Important messages don't always come by email." },
                    { tip: "Respond to provider questions promptly", detail: "Unanswered messages are the #1 reason for delays." },
                    { tip: "Set realistic shipping expectations", detail: "Medication ships after review and preparation—not same day." },
                    { tip: "Don't assume vial size equals your dose", detail: "Your weekly dose is based on your provider's prescription." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[10px] font-bold text-primary">{i + 1}</span>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground">{item.tip}</p>
                        <p className="text-[10px] text-muted-foreground">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Closing – match 8080/welcome */}
            <section className="px-4 py-4">
              {isOnboardingVisible ? (
                <div className="glass-card overflow-hidden">
                  <div className="gradient-bg p-5 text-primary-foreground text-center">
                    <Heart className="w-6 h-6 mx-auto mb-2 opacity-80" />
                    <h2 className="text-lg font-semibold mb-1">You're in good hands</h2>
                    <p className="text-xs opacity-90 leading-relaxed max-w-xs mx-auto">
                      You're not just an order number. You're working with real clinicians and a real support team who care about doing this the right way.
                    </p>
                  </div>
                  <div className="p-4 bg-white border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsOnboardingVisible(false)}
                      className="w-full text-sm font-medium text-gray-900 hover:text-black transition-colors"
                    >
                      I've read the onboarding information, please hide
                    </button>
                  </div>
                </div>
              ) : (
                <div className="glass-card overflow-hidden">
                  <div className="p-4 text-center">
                    <button
                      type="button"
                      onClick={() => setIsOnboardingVisible(true)}
                      className="text-sm font-medium text-gray-900 hover:text-black transition-colors"
                    >
                      See onboarding information
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <div className="pt-6">
        <CheckInForms
          onFormCompleted={handleFormCompleted}
          onContinueToDashboard={scrollToContent}
        />
      </div>
      <div className="pt-2">
        <CartProducts ref={cartProductsRef} />
      </div>
    </div>
  );
}