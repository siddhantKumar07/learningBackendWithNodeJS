import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  ArrowRight,
  Users,
  FolderKanban,
  LayoutGrid,
  MessageSquare,
  CheckCircle2,
  ChevronRight,
  Menu,
  X,
  Code,
  Terminal,
  Sparkles,
  Shield,
  Layers,
  ListTodo,
  Check,
  Compass,
  ArrowUpRight,
} from "lucide-react";
import axios from "axios";
import { motion as Motion } from "framer-motion";
import { base_url } from "../utils/constants.js";
import { addUser } from "../utils/userSlice.js";

const LandingPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState("tasks");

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
    <div className="min-h-screen bg-[#0B0D10] text-[#E6EAF0] selection:bg-[#4F6BED]/30 selection:text-white">
      {/* ─── PUBLIC NAVBAR ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-[#2A313B] bg-[#0B0D10]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center transition-transform active:scale-90 cursor-pointer"
          >
            <img
              src="/devcollab-logo.png"
              alt="DevCollab"
              className="h-7 md:h-7.5 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="rounded-lg px-3.5 py-2 text-xs font-medium text-[#9AA4B2] transition-colors hover:bg-[#161B22] hover:text-[#E6EAF0]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="rounded-lg px-3.5 py-2 text-xs font-medium text-[#9AA4B2] transition-colors hover:bg-[#161B22] hover:text-[#E6EAF0]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("collaboration")}
              className="rounded-lg px-3.5 py-2 text-xs font-medium text-[#9AA4B2] transition-colors hover:bg-[#161B22] hover:text-[#E6EAF0]"
            >
              Collaboration
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg border border-[#2A313B] bg-[#161B22] px-3.5 py-1.5 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B] active:scale-90"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-[#4F6BED] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] active:scale-90"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#161B22] text-[#9AA4B2] md:hidden hover:text-[#E6EAF0]"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="border-b border-[#2A313B] bg-[#11151B] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => scrollToSection("features")}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0]"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("how-it-works")}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0]"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("collaboration")}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0]"
              >
                Collaboration
              </button>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#2A313B] pt-3">
                <Link
                  to="/login"
                  className="w-full rounded-lg border border-[#2A313B] bg-[#161B22] py-2 text-center text-xs font-semibold text-[#E6EAF0]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="w-full rounded-lg bg-[#4F6BED] py-2 text-center text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ─── HERO SECTION ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          {/* Developer badge */}
          <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#2A313B] bg-[#161B22] px-3 py-1 text-xs text-[#9AA4B2]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#4F6BED]" />
            <span>Developer collaboration & project networking platform</span>
          </Motion.div>

          {/* Main Heading */}
          <Motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="mt-6 text-4xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-5xl md:text-6xl"
          >
            Build together. <br className="hidden sm:inline" />
            <span className="text-[#E6EAF0]">Turn ideas into real projects.</span>
          </Motion.h1>

          {/* Supporting description */}
          <Motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#9AA4B2] sm:text-base"
          >
            Find developers who share your vision, build your team, and turn
            your ideas into real-world software. One platform to connect,
            collaborate, and create together.
          </Motion.p>

          {/* CTAs */}
          <Motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              to="/signup"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F6BED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#405BD0] active:scale-90 sm:w-auto"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2A313B] bg-[#161B22] px-6 py-3 text-sm font-semibold text-[#E6EAF0] transition-colors hover:bg-[#1C222B] active:scale-90 sm:w-auto"
            >
              Explore Projects
            </Link>
          </Motion.div>

          {/* Key highlights pill bar */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#717C8A]">
            <div className="flex items-center gap-2">
              <Check size={14} className="text-[#22A06B]" />
              <span>Skill-based discovery</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={14} className="text-[#22A06B]" />
              <span>Real-time team chat</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={14} className="text-[#22A06B]" />
              <span>Dedicated project workspaces</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={14} className="text-[#22A06B]" />
              <span>Integrated task boards</span>
            </div>
          </div>
        </div>

        {/* ─── REALISTIC PRODUCT PREVIEW MOCKUP ──────────────────────── */}
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mx-auto mt-14 max-w-6xl"
        >
          <div className="overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-2xl">
            {/* Window Topbar */}
            <div className="flex h-10 items-center justify-between border-b border-[#2A313B] bg-[#11151B] px-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D9534D]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#D9A441]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#22A06B]/80" />
                <span className="ml-3 text-[11px] font-mono text-[#717C8A]">
                  devcollab.io/projects/cloudpulse/workspace
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#717C8A]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#22A06B]" />
                <span className="hidden sm:inline">Workspace Active</span>
              </div>
            </div>

            {/* Inner Workstation Layout */}
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] bg-[#0B0D10]">
              {/* Mini Sidebar Preview */}
              <div className="hidden border-r border-[#2A313B] bg-[#11151B] p-3 text-xs md:block">
                <div className="mb-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#717C8A]">
                  Workspace
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 rounded-md bg-[#1C222B] px-2.5 py-1.5 font-medium text-[#E6EAF0]">
                    <Layers size={14} className="text-[#4F6BED]" />
                    <span>Overview</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 font-medium text-[#9AA4B2] hover:bg-[#161B22]">
                    <Users size={14} />
                    <span>Team (4)</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 font-medium text-[#9AA4B2] hover:bg-[#161B22]">
                    <MessageSquare size={14} />
                    <span>Group Chat</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 font-medium text-[#9AA4B2] hover:bg-[#161B22]">
                    <ListTodo size={14} />
                    <span>Tasks</span>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#2A313B] pt-4">
                  <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-[#717C8A]">
                    Team Members
                  </div>
                  <div className="space-y-2 px-2 text-[11px] text-[#9AA4B2]">
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full bg-[#1C222B] text-center text-[10px] leading-5 font-bold text-[#4F6BED]">
                        AK
                      </span>
                      <span>Alex (Owner)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full bg-[#1C222B] text-center text-[10px] leading-5 font-bold text-[#22A06B]">
                        SR
                      </span>
                      <span>Sarah (Backend)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full bg-[#1C222B] text-center text-[10px] leading-5 font-bold text-[#D9A441]">
                        MD
                      </span>
                      <span>Marcus (DevOps)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Workspace Body Preview */}
              <div className="p-4 sm:p-6 space-y-5">
                {/* Project Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A313B] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#E6EAF0]">
                        CloudPulse Observability Engine
                      </h3>
                      <span className="rounded bg-[#22A06B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22A06B] border border-[#22A06B]/30">
                        In Progress
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9AA4B2]">
                      High-throughput telemetry collector and trace analysis daemon.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[#161B22] border border-[#2A313B] px-2 py-1 text-[11px] font-mono text-[#9AA4B2]">
                      Go
                    </span>
                    <span className="rounded bg-[#161B22] border border-[#2A313B] px-2 py-1 text-[11px] font-mono text-[#9AA4B2]">
                      Docker
                    </span>
                    <span className="rounded bg-[#161B22] border border-[#2A313B] px-2 py-1 text-[11px] font-mono text-[#9AA4B2]">
                      Kafka
                    </span>
                  </div>
                </div>

                {/* Split Interactive Demonstration: Kanban + Team Chat */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Task Column Preview */}
                  <div className="rounded-lg border border-[#2A313B] bg-[#11151B] p-3.5">
                    <div className="flex items-center justify-between mb-3 text-xs font-semibold text-[#E6EAF0]">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#4F6BED]" />
                        <span>Sprint Tasks</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#717C8A]">
                        3 / 5 Done
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="rounded-md border border-[#2A313B] bg-[#161B22] p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-[#E6EAF0]">
                            Implement OTLP span receiver
                          </span>
                          <span className="rounded bg-[#D9A441]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#D9A441]">
                            High
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-[#717C8A]">
                          <span>Assigned: Marcus D.</span>
                          <span>In Progress</span>
                        </div>
                      </div>

                      <div className="rounded-md border border-[#2A313B] bg-[#161B22] p-2.5 text-xs opacity-75">
                        <div className="flex items-center justify-between">
                          <span className="line-through text-[#717C8A]">
                            Configure Prometheus scrape configs
                          </span>
                          <span className="rounded bg-[#22A06B]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#22A06B]">
                            Done
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-[#717C8A]">
                          <span>Assigned: Sarah R.</span>
                          <span>Completed</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Group Chat Preview */}
                  <div className="rounded-lg border border-[#2A313B] bg-[#11151B] p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3 text-xs font-semibold text-[#E6EAF0]">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={13} className="text-[#4F6BED]" />
                          <span># general-team-chat</span>
                        </div>
                        <span className="text-[10px] text-[#22A06B]">Live</span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-start gap-2 text-xs">
                          <span className="h-6 w-6 shrink-0 rounded-full bg-[#1C222B] text-center text-[10px] leading-6 font-bold text-[#22A06B]">
                            SR
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#E6EAF0]">
                                Sarah R.
                              </span>
                              <span className="text-[10px] text-[#717C8A]">
                                10:42 AM
                              </span>
                            </div>
                            <p className="mt-0.5 rounded-lg bg-[#161B22] border border-[#2A313B] px-2.5 py-1.5 text-xs text-[#9AA4B2]">
                              PR #14 is merged! The trace collector handles 12k req/sec cleanly.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-xs">
                          <span className="h-6 w-6 shrink-0 rounded-full bg-[#1C222B] text-center text-[10px] leading-6 font-bold text-[#4F6BED]">
                            AK
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#E6EAF0]">
                                Alex K.
                              </span>
                              <span className="text-[10px] text-[#717C8A]">
                                10:44 AM
                              </span>
                            </div>
                            <p className="mt-0.5 rounded-lg bg-[#1C222B] border border-[#2A313B] px-2.5 py-1.5 text-xs text-[#E6EAF0]">
                              Awesome work Sarah. Moving the ticket to Completed on the board now.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#161B22] px-3 py-1.5 text-xs text-[#717C8A]">
                      <span className="flex-1 truncate">Message team...</span>
                      <span className="text-[10px] font-mono text-[#4F6BED]">Enter ↵</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Motion.div>
      </section>

      {/* ─── PROBLEM / VALUE SECTION (#features) ──────────────────────── */}
      <section
        id="features"
        className="border-t border-[#2A313B] bg-[#11151B] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F6BED]">
              Why DevCollab
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-4xl">
              Great ideas shouldn't be built alone.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
              Building modern software requires diverse skills. DevCollab solves the
              friction of finding teammates, aligning on ideas, and coordinating execution.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-6 transition-colors hover:border-[#4F6BED]/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#4F6BED]">
                <Users size={20} />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#E6EAF0]">
                Find Your Team
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Discover developers with complementary skills. Whether you need a frontend
                architect, backend engineer, or DevOps specialist, find people who share your vision.
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#4F6BED]" />
                  <span>Skill-based profile matching</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#4F6BED]" />
                  <span>Direct connection requests</span>
                </li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-6 transition-colors hover:border-[#22A06B]/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#22A06B]">
                <FolderKanban size={20} />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#E6EAF0]">
                Build Real Projects
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Publish project ideas, explore opportunities, and collaborate on real
                software instead of working on everything alone.
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#22A06B]" />
                  <span>Open collaborator recruitment</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#22A06B]" />
                  <span>Role specifications & openings</span>
                </li>
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-6 transition-colors hover:border-[#D9A441]/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#D9A441]">
                <LayoutGrid size={20} />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#E6EAF0]">
                Work Together
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Communicate with your team, assign tasks, track progress, and work
                together from one unified project workspace.
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#D9A441]" />
                  <span>Integrated task board</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#D9A441]" />
                  <span>Real-time group team chat</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS SECTION (#how-it-works) ─────────────────────── */}
      <section
        id="how-it-works"
        className="border-t border-[#2A313B] bg-[#0B0D10] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F6BED]">
              Workflow
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-4xl">
              How DevCollab Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
              A straightforward process from finding developers to shipping software.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Step 1 */}
            <div className="relative rounded-xl border border-[#2A313B] bg-[#161B22] p-6">
              <span className="font-mono text-2xl font-bold text-[#4F6BED]">01</span>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">Discover</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Explore developers based on their skills, interests, and experience level.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-xl border border-[#2A313B] bg-[#161B22] p-6">
              <span className="font-mono text-2xl font-bold text-[#4F6BED]">02</span>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">Connect</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Connect with developers and expand your network through mutual collaboration interests.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-xl border border-[#2A313B] bg-[#161B22] p-6">
              <span className="font-mono text-2xl font-bold text-[#4F6BED]">03</span>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">Collaborate</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Publish projects, list open roles, and review join requests from interested contributors.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative rounded-xl border border-[#2A313B] bg-[#161B22] p-6">
              <span className="font-mono text-2xl font-bold text-[#4F6BED]">04</span>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">Build</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                Use your team workspace to chat, assign tasks, track progress, and ship code.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── EXPLORE PROJECTS SECTION (#projects) ──────────────────────── */}
      <section
        id="projects"
        className="border-t border-[#2A313B] bg-[#11151B] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4F6BED]">
                Explore Projects
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-4xl">
                Projects worth building. Teams worth joining.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
                Browse projects actively seeking developers across full-stack, systems, and AI.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 self-start rounded-lg border border-[#2A313B] bg-[#161B22] px-4 py-2 text-xs font-semibold text-[#E6EAF0] hover:bg-[#1C222B] active:scale-90"
            >
              <span>Sign In to Explore</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Clean Project Showcase Cards */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Project Card 1 */}
            <Link
              to="/login"
              className="flex flex-col justify-between rounded-xl border border-[#2A313B] bg-[#161B22] p-5 transition-colors hover:border-[#4F6BED]/50 cursor-pointer text-left"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-[#1C222B] border border-[#2A313B] px-2 py-0.5 text-[11px] font-medium text-[#9AA4B2]">
                    DevOps & Cloud
                  </span>
                  <span className="rounded bg-[#22A06B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22A06B] border border-[#22A06B]/30">
                    In Progress
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#E6EAF0]">
                  CloudPulse Engine
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2] line-clamp-2">
                  Distributed telemetry collector and trace analysis daemon engineered for microservices observability.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Go
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Docker
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Kafka
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Postgres
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <span>Team: 3 members</span>
                <span className="font-medium text-[#4F6BED]">Sign in to join ➔</span>
              </div>
            </Link>

            {/* Project Card 2 */}
            <Link
              to="/login"
              className="flex flex-col justify-between rounded-xl border border-[#2A313B] bg-[#161B22] p-5 transition-colors hover:border-[#4F6BED]/50 cursor-pointer text-left"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-[#1C222B] border border-[#2A313B] px-2 py-0.5 text-[11px] font-medium text-[#9AA4B2]">
                    Developer Tools
                  </span>
                  <span className="rounded bg-[#D9A441]/15 px-2 py-0.5 text-[10px] font-semibold text-[#D9A441] border border-[#D9A441]/30">
                    Planning
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#E6EAF0]">
                  OpenCollab CLI
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2] line-clamp-2">
                  Terminal-first project scaffolding and asynchronous team sync tool designed for remote engineering squads.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Rust
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    CLI
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    GitHub API
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <span>Team: 2 members</span>
                <span className="font-medium text-[#4F6BED]">Sign in to join ➔</span>
              </div>
            </Link>

            {/* Project Card 3 */}
            <Link
              to="/login"
              className="flex flex-col justify-between rounded-xl border border-[#2A313B] bg-[#161B22] p-5 transition-colors hover:border-[#4F6BED]/50 cursor-pointer text-left"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-[#1C222B] border border-[#2A313B] px-2 py-0.5 text-[11px] font-medium text-[#9AA4B2]">
                    AI & Machine Learning
                  </span>
                  <span className="rounded bg-[#22A06B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22A06B] border border-[#22A06B]/30">
                    In Progress
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#E6EAF0]">
                  NeuroLens Studio
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2] line-clamp-2">
                  Interactive model fine-tuning canvas and dataset evaluation environment for visual reasoning tasks.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    Python
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    FastAPI
                  </span>
                  <span className="rounded bg-[#11151B] border border-[#2A313B] px-2 py-0.5 text-[10px] font-mono text-[#9AA4B2]">
                    React
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2A313B] pt-4 text-xs text-[#717C8A]">
                <span>Team: 4 members</span>
                <span className="font-medium text-[#4F6BED]">Sign in to join ➔</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── COLLABORATION WORKSPACE SECTION (#collaboration) ────────── */}
      <section
        id="collaboration"
        className="border-t border-[#2A313B] bg-[#0B0D10] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F6BED]">
              Workspace Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-4xl">
              Everything your team needs to ship.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
              Stop fragmenting collaboration across five different disconnected apps.
              DevCollab consolidates team communication, tasks, and project management.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#4F6BED]">
                <MessageSquare size={16} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">
                Project Group Chat
              </h3>
              <p className="mt-1.5 text-xs text-[#9AA4B2] leading-relaxed">
                Communicate with your entire project squad in real time with organized project messaging.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#22A06B]">
                <Users size={16} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">
                Direct Messages
              </h3>
              <p className="mt-1.5 text-xs text-[#9AA4B2] leading-relaxed">
                Discuss implementation details 1-on-1 with developers across your connection network.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#D9A441]">
                <ListTodo size={16} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">
                Task Assignment
              </h3>
              <p className="mt-1.5 text-xs text-[#9AA4B2] leading-relaxed">
                Assign tickets to team members with clear priorities, deadlines, and ownership.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#4F6BED]">
                <CheckCircle2 size={16} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">
                Progress Tracking
              </h3>
              <p className="mt-1.5 text-xs text-[#9AA4B2] leading-relaxed">
                Track status changes across Kanban stages from To Do to In Progress to Completed.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5 sm:col-span-2 lg:col-span-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A313B] bg-[#1C222B] text-[#22A06B]">
                <Layers size={16} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#E6EAF0]">
                Unified Team Workspace
              </h3>
              <p className="mt-1.5 text-xs text-[#9AA4B2] leading-relaxed">
                One dedicated hub for project details, repository links, member roles, join requests, and execution boards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA SECTION ────────────────────────────────────────── */}
      <section className="border-t border-[#2A313B] bg-[#11151B] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#2A313B] bg-[#161B22] p-8 text-center sm:p-12">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#E6EAF0] sm:text-4xl">
            Have an idea? Find the people to build it with.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#9AA4B2]">
            Join developers who are learning, building, and collaborating on real projects.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F6BED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#405BD0] active:scale-90 sm:w-auto"
            >
              Create Your Account
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-6 py-3 text-sm font-semibold text-[#E6EAF0] transition-colors hover:bg-[#1C222B] active:scale-90 sm:w-auto"
            >
              Explore Projects
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="border-t border-[#2A313B] bg-[#0B0D10] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Col 1: Brand */}
            <div className="md:col-span-2">
              <Link to="/" className="inline-block">
                <img
                  src="/devcollab-logo.png"
                  alt="DevCollab"
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#9AA4B2]">
                The developer networking and project collaboration platform. Built for
                engineers who want to build real software together.
              </p>
            </div>

            {/* Col 2: Platform Links */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6EAF0]">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#9AA4B2]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("features")}
                    className="hover:text-[#E6EAF0] transition-colors"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("how-it-works")}
                    className="hover:text-[#E6EAF0] transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="hover:text-[#E6EAF0] transition-colors"
                  >
                    Explore Projects
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("collaboration")}
                    className="hover:text-[#E6EAF0] transition-colors"
                  >
                    Workspace
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Account */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6EAF0]">
                Account
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#9AA4B2]">
                <li>
                  <Link to="/login" className="hover:text-[#E6EAF0] transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-[#E6EAF0] transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[#2A313B] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#717C8A]">
            <p>© {new Date().getFullYear()} DevCollab. All rights reserved.</p>
            <p>Designed for developers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
