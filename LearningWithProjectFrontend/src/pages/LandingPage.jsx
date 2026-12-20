import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  Users,
  FolderKanban,
  MessageSquare,
  Sparkles,
  Search,
  Code2,
  Terminal,
  GitBranch,
  Layers,
  CheckCircle2,
  Share2,
  UserCheck,
  Shield,
  Zap,
} from "lucide-react";
import axios from "axios";
import { motion as Motion } from "framer-motion";
import { base_url } from "../utils/constants.js";
import { addUser } from "../utils/userSlice.js";
import DevCollabStackSection from "../components/DevCollabStackSection.jsx";
import devCollabLogo from "../assets/devcollab-logo.png";

const LandingPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If user is already authenticated, redirect to /dashboard
  useEffect(() => {
    if (user?._id) {
      navigate("/dashboard", { replace: true });
      return;
    }

    axios
      .get(`${base_url}/profile/view`, { withCredentials: true })
      .then((res) => {
        if (res.data?.user) {
          dispatch(addUser(res.data.user));
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        // Unauthenticated visitor: stay on public landing page
      });
  }, [user?._id, navigate, dispatch]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#E6EAF0] selection:bg-[#E8602E]/30 selection:text-white font-body">
      {/* ─── 1. FIXED FLOATING MINIMAL NAVBAR ────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-[#242120]/70 bg-[#000000]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark / Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 transition-transform active:scale-95 cursor-pointer"
          >
            <img
              src={devCollabLogo}
              alt="devCollab"
              className="h-8 md:h-9 w-auto object-contain brightness-110"
            />
          </Link>

          {/* Desktop Nav in Floating Rounded Pill */}
          <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#0D0D0E]/85 px-4 py-1.5 backdrop-blur-md md:flex shadow-inner">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#A6A4A2] transition-colors hover:text-white"
            >
              Platform
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("problem-solution")}
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#A6A4A2] transition-colors hover:text-white"
            >
              Why devCollab
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("workflow")}
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#A6A4A2] transition-colors hover:text-white"
            >
              How It Works
            </button>
            <Link
              to="/login"
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#A6A4A2] transition-colors hover:text-white"
            >
              Explore Projects
            </Link>
          </nav>

          {/* Auth Actions */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/10 active:scale-95"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_25px_rgba(232,96,46,0.35)] transition-all hover:shadow-[0_0_35px_rgba(232,96,46,0.6)] active:scale-95"
            >
              <span>Join devCollab</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-neutral-300 md:hidden hover:text-white"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="border-b border-[#242120] bg-[#0A0A0C] px-6 py-5 md:hidden">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => scrollToSection("features")}
                className="py-2 text-left text-sm font-semibold text-neutral-300 hover:text-white"
              >
                Platform Capabilities
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("problem-solution")}
                className="py-2 text-left text-sm font-semibold text-neutral-300 hover:text-white"
              >
                Why devCollab
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("workflow")}
                className="py-2 text-left text-sm font-semibold text-neutral-300 hover:text-white"
              >
                How It Works
              </button>
              <Link
                to="/login"
                className="py-2 text-left text-sm font-semibold text-neutral-300 hover:text-white"
              >
                Explore Projects
              </Link>
              <div className="mt-2 flex flex-col gap-2.5 border-t border-white/10 pt-4">
                <Link
                  to="/login"
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-bold text-white"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="w-full rounded-xl bg-[#E8602E] py-2.5 text-center text-xs font-bold text-white shadow-lg shadow-[#E8602E]/30"
                >
                  Join devCollab
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ─── 2. HERO SECTION: PURE BLACK, ORANGE ACCENT, REAL COLLABORATION UI ─── */}
      <section className="relative overflow-hidden bg-[#000000] px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28 lg:px-8">
        {/* Subtle geometric line grid background */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* Soft radial warm orange glow focused on bottom center */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[400px] w-[700px] rounded-full bg-[#E8602E]/10 blur-[130px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          {/* Eyebrow Tagline Badge with orange accent & 4 corner anchor dots */}
          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-block"
          >
            <div className="relative inline-flex items-center gap-2 border border-[#E8602E]/40 bg-[#E8602E]/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#E8602E] uppercase font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E] animate-pulse" />
              <span>THE DEVELOPER COLLABORATION NETWORK</span>
              <span className="absolute -top-1 -left-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -top-1 -right-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -bottom-1 -left-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -bottom-1 -right-1 h-1.5 w-1.5 bg-white" />
            </div>
          </Motion.div>

          {/* Headline communicating product mission */}
          <Motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mt-8 text-4xl sm:text-6xl md:text-7xl lg:text-[5rem] font-extrabold tracking-tight font-display leading-[1.08] text-white"
          >
            Ideas become projects. <br className="hidden sm:inline" />
            Projects become{" "}
            <span className="relative inline-block border border-[#E8602E] bg-[#E8602E]/15 px-3 py-0.5 text-white">
              <span className="relative z-10">Real Teams.</span>
              <span className="absolute -top-1 -left-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -top-1 -right-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -bottom-1 -left-1 h-1.5 w-1.5 bg-white" />
              <span className="absolute -bottom-1 -right-1 h-1.5 w-1.5 bg-white" />
            </span>
          </Motion.h1>

          {/* Description */}
          <Motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
            className="mx-auto mt-6 max-w-2xl text-base sm:text-xl text-[#C2C0BE] font-light leading-relaxed"
          >
            Stop coding in isolation. Discover developers with the exact skills you need, share your project ideas, send collaboration requests, and ship real software together.
          </Motion.p>

          {/* CTAs */}
          <Motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              to="/signup"
              className="group flex w-full sm:w-auto items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#E8602E] to-[#C94717] px-8 py-4 text-base font-bold text-white shadow-[0_0_35px_rgba(232,96,46,0.4)] transition-all hover:shadow-[0_0_50px_rgba(232,96,46,0.65)] active:scale-95"
            >
              <span>Start Collaborating Free</span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/login"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-8 py-4 text-base font-bold text-white transition-all hover:bg-white/10 active:scale-95"
            >
              <span>Explore Projects</span>
              <ArrowUpRight size={18} />
            </Link>
          </Motion.div>

          {/* Authentic Hero Visual Composition: Developer Cards + Connection Request + Live Project */}
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.26 }}
            className="mx-auto mt-14 max-w-4xl"
          >
            <div className="overflow-hidden rounded-2xl border border-[#272B36] bg-[#0E1016] shadow-2xl text-left">
              {/* Fake top workstation browser header */}
              <div className="flex h-10 items-center justify-between border-b border-[#232732] bg-[#090A0D] px-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E8602E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
                  <span className="ml-3 font-mono text-[11px] text-neutral-400">
                    devcollab.network/projects/hypertrace/workspace
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>3 Teammates Active</span>
                </div>
              </div>

              {/* Workstation Inner Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 p-5 sm:p-7 gap-5 bg-[#0C0E14]">
                {/* Left: Project & Team Card (7 cols) */}
                <div className="md:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-white">HyperTrace Engine</h3>
                        <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                          Active Squad
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-400">
                        Distributed span aggregator and real-time latency visualizer.
                      </p>
                    </div>
                  </div>

                  {/* Tech stack badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {["Go", "React 19", "Kafka", "Docker", "PostgreSQL"].map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[#171A24] border border-[#262C3D] px-2 py-0.5 text-[10px] font-mono text-neutral-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Teammates on the project */}
                  <div className="rounded-xl border border-[#232735] bg-[#12151E] p-3 text-xs">
                    <div className="text-[10px] font-mono uppercase text-neutral-400 mb-2">
                      Active Collaborators
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-[#E8602E] flex items-center justify-center font-bold text-xs text-white">
                          AK
                        </span>
                        <div>
                          <div className="font-semibold text-white">Arjun K. (Lead)</div>
                          <div className="text-[10px] text-neutral-400">Systems & Go</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                          SC
                        </span>
                        <div>
                          <div className="font-semibold text-white">Sarah C.</div>
                          <div className="text-[10px] text-neutral-400">Frontend / UI</div>
                        </div>
                      </div>
                      <div className="hidden sm:flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-purple-600 flex items-center justify-center font-bold text-xs text-white">
                          MD
                        </span>
                        <div>
                          <div className="font-semibold text-white">Marcus D.</div>
                          <div className="text-[10px] text-neutral-400">DevOps / K8s</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Join Request Card & Notification (5 cols) */}
                <div className="md:col-span-5 flex flex-col justify-between rounded-xl border border-[#E8602E]/30 bg-[#161210] p-4 text-xs">
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="font-bold text-[#E8602E] flex items-center gap-1.5">
                        <UserCheck size={14} />
                        Join Request
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">Just now</span>
                    </div>

                    <div className="mt-3">
                      <div className="font-bold text-white">Rohan Mehta</div>
                      <div className="text-[11px] text-neutral-400">Full Stack & Tailwind Specialist</div>
                      <p className="mt-2 text-[11px] text-neutral-300 leading-relaxed rounded bg-black/40 p-2 border border-white/5">
                        "Would love to take ownership of the real-time telemetry dashboard. I've built similar data streams in React!"
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 flex items-center gap-2">
                    <span className="flex-1 rounded-lg bg-[#E8602E] py-1.5 text-center text-xs font-bold text-white shadow-sm">
                      Accept to Team
                    </span>
                    <span className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-neutral-300">
                      Profile
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* ─── 3. PROBLEM & SOLUTION STORY SECTION (#problem-solution) ─── */}
      <section
        id="problem-solution"
        className="relative bg-[#090A0D] py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-t border-white/10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="text-xs font-mono font-bold tracking-widest text-[#E8602E] uppercase">
              THE HARD TRUTH ABOUT SOLO CODING
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white font-display leading-[1.1]">
              Great software isn't built in solitary confinement.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-neutral-400 leading-relaxed font-body">
              Every developer has folders filled with half-finished repositories. You have the backend done, but design stalls you. Or you have a killer frontend, but need database architecture.
            </p>
          </div>

          {/* Asymmetrical 3-column story grid */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-white/10 bg-[#11131A] p-7 transition-all hover:border-[#E8602E]/40">
              <div className="font-mono text-2xl font-bold text-[#E8602E]">01</div>
              <h3 className="mt-4 text-lg font-bold font-display text-white">
                The Solo Developer Bottleneck
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-neutral-400">
                Trying to master frontend, backend, security, DevOps, and UX all at once leads to burnout and abandoned projects.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11131A] p-7 transition-all hover:border-[#E8602E]/40">
              <div className="font-mono text-2xl font-bold text-[#E8602E]">02</div>
              <h3 className="mt-4 text-lg font-bold font-display text-white">
                Skill-Matched Discovery
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-neutral-400">
                devCollab lets you search specifically for people with complementary stacks. A Go developer finds their React partner in minutes.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11131A] p-7 transition-all hover:border-[#E8602E]/40">
              <div className="font-mono text-2xl font-bold text-[#E8602E]">03</div>
              <h3 className="mt-4 text-lg font-bold font-display text-white">
                From Idea to Deployed Product
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-neutral-400">
                With a dedicated project workspace, live squad chat, and sprint task tracking, your team actually finishes and deploys.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. CORE INTERACTION: STACKING FEATURE CARDS ON SCROLL ────── */}
      <DevCollabStackSection />

      {/* ─── 5. COLLABORATION WORKFLOW SECTION (#workflow) ────────────── */}
      <section id="workflow" className="relative bg-[#FFFFFF] text-black py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-t border-[#E8DFD9]">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-block relative mb-4">
              <span className="relative z-10 inline-flex items-center gap-2 border border-[#E8602E]/40 bg-[#E8602E]/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#E8602E] uppercase font-mono">
                THE SQUAD WORKFLOW
              </span>
              <span className="absolute -top-1 -left-1 h-2 w-2 bg-black" />
              <span className="absolute -top-1 -right-1 h-2 w-2 bg-black" />
              <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-black" />
              <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-black" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black font-display leading-[1.12]">
              How Developers Ship On devCollab.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-black/70 font-body leading-relaxed max-w-2xl mx-auto">
              A frictionless path engineered specifically for builders to meet, align, and construct real products.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-[#E5DFD9] bg-[#FAF8F5] p-6 transition-all hover:shadow-lg">
              <div className="font-mono text-3xl font-black text-[#E8602E]">01</div>
              <h3 className="mt-4 text-lg font-bold font-display text-black">Create Profile</h3>
              <p className="mt-2 text-xs leading-relaxed text-black/70">
                List your core technical competencies (Node, Python, React, Rust), interests, and what you want to build.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DFD9] bg-[#FAF8F5] p-6 transition-all hover:shadow-lg">
              <div className="font-mono text-3xl font-black text-[#E8602E]">02</div>
              <h3 className="mt-4 text-lg font-bold font-display text-black">Publish or Explore</h3>
              <p className="mt-2 text-xs leading-relaxed text-black/70">
                Post your project vision with open role specifications, or browse community projects looking for contributors.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DFD9] bg-[#FAF8F5] p-6 transition-all hover:shadow-lg">
              <div className="font-mono text-3xl font-black text-[#E8602E]">03</div>
              <h3 className="mt-4 text-lg font-bold font-display text-black">Connect & Match</h3>
              <p className="mt-2 text-xs leading-relaxed text-black/70">
                Send collaboration requests, chat 1-on-1 to verify technical alignment, and approve teammates into your project.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DFD9] bg-[#FAF8F5] p-6 transition-all hover:shadow-lg">
              <div className="font-mono text-3xl font-black text-[#E8602E]">04</div>
              <h3 className="mt-4 text-lg font-bold font-display text-black">Execute in Workspace</h3>
              <p className="mt-2 text-xs leading-relaxed text-black/70">
                Use your shared workspace with live group messaging and sprint task boards to ship your product into production.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. FINAL CALL TO ACTION ─────────────────────────────────── */}
      <section className="relative bg-[#000000] py-24 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="mx-auto max-w-5xl rounded-3xl border border-white/15 bg-gradient-to-b from-[#111319] to-[#0A0B0E] p-8 sm:p-14 text-center shadow-2xl relative overflow-hidden">
          {/* Subtle warm orange top ambient light */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-[#E8602E]/20 blur-[80px]" />

          <h2 className="relative z-10 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white font-display">
            Have a project idea? Find the developers to build it.
          </h2>
          <p className="relative z-10 mx-auto mt-4 max-w-xl text-sm sm:text-base text-neutral-400 leading-relaxed font-body">
            Join developers already connecting, assembling teams, and shipping production software together on devCollab.
          </p>

          <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/signup"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#E8602E] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#E8602E]/30 transition-all hover:bg-[#D34F1F] active:scale-95"
            >
              <span>Create Free Account</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/login"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-8 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95"
            >
              Explore Projects Feed
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 7. FOOTER ────────────────────────────────────────────────── */}
      <footer className="border-t border-[#1C1F26] bg-[#000000] px-4 py-14 sm:px-6 lg:px-8 text-neutral-400">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link to="/" className="inline-block">
                <img
                  src={devCollabLogo}
                  alt="devCollab"
                  className="h-8 w-auto object-contain brightness-110"
                />
              </Link>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-neutral-400 font-body">
                The premier developer collaboration and project networking platform. Discover peers with complementary skills, assemble squads, and ship real products.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("features")}
                    className="hover:text-white transition-colors"
                  >
                    Capabilities
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("workflow")}
                    className="hover:text-white transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Explore Projects
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                Account
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Log In
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-white transition-colors">
                    Sign Up
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    Dashboard Feed
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-[#1C1F26] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-body">
            <p>© {new Date().getFullYear()} devCollab. Engineered for builders.</p>
            <p>Connect. Collaborate. Ship.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
