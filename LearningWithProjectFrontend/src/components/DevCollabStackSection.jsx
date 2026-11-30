import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  Sparkles,
  ArrowUpRight,
  FolderKanban,
  MessageSquare,
  CheckCircle2,
  GitBranch,
  Shield,
  Terminal,
  Code2,
  UserCheck,
  Send,
  Zap,
} from "lucide-react";

/**
 * 4 Core Capabilities of devCollab:
 * 1. Discover Builders (Near-Black Card #0D0E12 with Warm Border)
 * 2. Explore Live Projects (Vibrant Burnt Orange #E35927)
 * 3. Form Project Teams & Role Requests (Soft Warm Off-White #FFF6F2)
 * 4. Realtime Team Chat & Workspace (Deep Charcoal #14171E)
 */
export const COLLAB_FEATURES = [
  {
    id: "discover-developers",
    number: "01",
    tagline: "TALENT & SKILL DISCOVERY",
    title: "Find developers who match your exact vision.",
    description:
      "Tired of posting in dead Discord servers? Search developers indexed by real verified skills—from React, Go, and Rust to systems engineering and UI design. Send direct connection requests and talk 1-on-1 before writing code.",
    theme: "dark",
    badge: "SKILL-FIRST SEARCH",
    ctaText: "Discover Developers",
    ctaLink: "/signup",
    points: [
      "Filter by technical competencies and role availability",
      "Mutual connection request and approval system",
      "Direct asynchronous private messaging",
    ],
  },
  {
    id: "explore-projects",
    number: "02",
    tagline: "COMMUNITY REPOSITORY FEED",
    title: "Discover projects you actually want to build.",
    description:
      "Browse an active stream of open-source and early-stage startup projects actively recruiting collaborators. Inspect the tech stack, open role requirements, and codebase direction before deciding to jump in.",
    theme: "orange",
    badge: "PROJECT SHOWCASE",
    ctaText: "Explore Open Projects",
    ctaLink: "/login",
    points: [
      "Live project feed with clear role requirements",
      "Explicit technology stacks and architectural blueprints",
      "Instant request-to-join submission flow",
    ],
  },
  {
    id: "build-teams",
    number: "03",
    tagline: "COLLABORATION REQUEST ENGINE",
    title: "Assemble your squad without the awkward recruiting.",
    description:
      "Publish your project idea with targeted openings (e.g. 'Backend Architect', 'Design Systems Engineer'). Review incoming join requests with developer profile previews, accept the right fits, and auto-provision their workspace.",
    theme: "light",
    badge: "TEAM ASSEMBLY",
    ctaText: "Post Your Project",
    ctaLink: "/signup",
    points: [
      "Targeted role specs (Frontend, Backend, DevOps, AI)",
      "Project owner approval pipeline for join requests",
      "Zero-overhead team onboarding into private workspace",
    ],
  },
  {
    id: "realtime-workspace",
    number: "04",
    tagline: "EXECUTION & REALTIME SYNC",
    title: "Chat in real-time, coordinate sprints, and ship.",
    description:
      "Stop juggling between Slack, WhatsApp, and fragmented boards. Every approved project unlocks a unified workspace equipped with real-time squad chat, member role directories, and agile task tracking.",
    theme: "charcoal",
    badge: "INTEGRATED WORKSPACE",
    ctaText: "Start Collaborating",
    ctaLink: "/signup",
    points: [
      "Dedicated socket-powered group channel for every project",
      "Sprint task assignment with status tracking (To Do / Done)",
      "Centralized project repo links and documentation hub",
    ],
  },
];

const FeatureCard = ({ feature, index }) => {
  const isDark = feature.theme === "dark";
  const isOrange = feature.theme === "orange";
  const isLight = feature.theme === "light";
  const isCharcoal = feature.theme === "charcoal";

  // Visual classes based on theme
  let cardBg = "bg-[#0B0C10] text-[#E6EAF0] border border-[#232730]";
  let pillClass = "bg-[#E8602E]/10 text-[#E8602E] border border-[#E8602E]/30";
  let ctaBtnClass = "bg-[#E8602E] text-white hover:bg-[#D34F1F]";
  let statBoxClass = "bg-[#14161F] border-[#222733] text-white";
  let numColor = "text-[#E8602E]";
  let textMuted = "text-[#9BA1AE]";
  let titleColor = "text-white";

  if (isOrange) {
    cardBg = "bg-[#E35927] text-white border border-[#F26C3B] shadow-[0_30px_70px_rgba(227,89,39,0.28)]";
    pillClass = "bg-black/20 text-white border border-white/25";
    ctaBtnClass = "bg-white text-black hover:bg-neutral-100 shadow-md";
    statBoxClass = "bg-black/25 border-white/20 text-white";
    numColor = "text-black/80";
    textMuted = "text-white/85";
    titleColor = "text-white";
  } else if (isLight) {
    cardBg = "bg-[#FFF6F2] text-black border border-[#E8DFD9] shadow-[0_25px_60px_rgba(0,0,0,0.08)]";
    pillClass = "bg-[#E8602E]/10 text-[#E8602E] border border-[#E8602E]/30";
    ctaBtnClass = "bg-black text-white hover:bg-neutral-800";
    statBoxClass = "bg-white border-[#EADFD8] text-black";
    numColor = "text-[#E8602E]";
    textMuted = "text-black/70";
    titleColor = "text-[#0E0F12]";
  } else if (isCharcoal) {
    cardBg = "bg-[#111319] text-white border border-[#272B38] shadow-[0_30px_70px_rgba(0,0,0,0.6)]";
    pillClass = "bg-[#E8602E]/15 text-[#E8602E] border border-[#E8602E]/35";
    ctaBtnClass = "bg-gradient-to-r from-[#E8602E] to-[#C94717] text-white hover:shadow-lg hover:shadow-[#E8602E]/30";
    statBoxClass = "bg-[#181B24] border-[#2D3344] text-white";
    numColor = "text-[#E8602E]";
    textMuted = "text-neutral-400";
    titleColor = "text-white";
  }

  // Stepped sticky offset calculation:
  // Card 0: 92px
  // Card 1: 140px
  // Card 2: 188px
  // Card 3: 236px
  // This physically lets each subsequent card slide up and overlap the previous card while showing the top edge
  const topStickyOffset = 92 + index * 48;

  return (
    <div
      style={{
        top: `${topStickyOffset}px`,
        zIndex: 10 + index,
      }}
      className="sticky w-full rounded-3xl transition-transform duration-200 ease-out"
    >
      <div className={`w-full rounded-3xl p-6 sm:p-9 md:p-11 lg:p-12 transition-all ${cardBg}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Narrative, Problem Solved, CTAs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold font-mono tracking-wider uppercase ${pillClass}`}
                  >
                    <Sparkles size={12} />
                    {feature.badge}
                  </span>
                  <span className={`text-xs font-mono font-semibold tracking-wide uppercase ${textMuted}`}>
                    {feature.tagline}
                  </span>
                </div>
                <span className={`text-2xl sm:text-3xl font-black font-mono ${numColor}`}>
                  {feature.number}
                </span>
              </div>

              <h3
                className={`mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight font-display leading-[1.12] ${titleColor}`}
              >
                {feature.title}
              </h3>

              <p className={`mt-4 text-sm sm:text-base leading-relaxed ${textMuted}`}>
                {feature.description}
              </p>

              {/* Bullet highlights */}
              <div className="mt-6 space-y-2.5">
                {feature.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm">
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isOrange ? "bg-white text-black" : "bg-[#E8602E] text-white"
                      }`}
                    >
                      ✓
                    </span>
                    <span className={textMuted}>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Action Row */}
            <div
              className={`mt-8 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                isOrange ? "border-white/20" : isLight ? "border-black/10" : "border-white/10"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isOrange ? "bg-black/20 text-white" : "bg-[#E8602E]/15 text-[#E8602E]"
                  }`}
                >
                  {index === 0 && <Users size={20} />}
                  {index === 1 && <FolderKanban size={20} />}
                  {index === 2 && <UserCheck size={20} />}
                  {index === 3 && <MessageSquare size={20} />}
                </div>
                <div>
                  <div
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isOrange ? "text-white/80" : isLight ? "text-black/60" : "text-neutral-400"
                    }`}
                  >
                    Feature capability
                  </div>
                  <div
                    className={`text-sm font-bold ${
                      isOrange ? "text-white" : isLight ? "text-black" : "text-white"
                    }`}
                  >
                    Included in devCollab
                  </div>
                </div>
              </div>

              <Link
                to={feature.ctaLink}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer ${ctaBtnClass}`}
              >
                <span>{feature.ctaText}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right Column: Tailored Product Interface Preview (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            {/* Visual 1: Developer Profile & Skill Tags */}
            {index === 0 && (
              <div
                className={`rounded-2xl border p-4 sm:p-5 shadow-2xl ${
                  isLight ? "bg-white border-[#E6DDD6]" : "bg-[#14161F] border-[#292E3D]"
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E8602E]" />
                    <span className="text-xs font-mono font-bold text-white">devCollab Network</span>
                  </div>
                  <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-400">
                    Online
                  </span>
                </div>

                {/* Developer Card preview */}
                <div className="rounded-xl border border-white/10 bg-[#0E1017] p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-full bg-gradient-to-tr from-[#E8602E] to-[#F59E0B] flex items-center justify-center text-sm font-bold text-white shadow-md">
                      AK
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">Arjun Kumar</div>
                      <div className="text-xs text-neutral-400">Systems & Backend Engineer</div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-neutral-300 leading-relaxed">
                    Building high-concurrency event telemetry collectors. Looking for a frontend specialist to craft a clean dashboard.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["Go", "Docker", "Kafka", "PostgreSQL", "Redis"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#1C202C] border border-[#2D3346] px-2 py-0.5 text-[10px] font-mono text-neutral-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-400">Open to collab</span>
                    <button
                      type="button"
                      className="rounded-lg bg-[#E8602E] px-3 py-1.5 text-xs font-bold text-white shadow-sm flex items-center gap-1.5 active:scale-95"
                    >
                      <UserCheck size={13} />
                      <span>Connect</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Visual 2: Project Showcase with Tech Stack & Openings */}
            {index === 1 && (
              <div className="rounded-2xl border border-white/20 bg-black/80 p-4 sm:p-5 text-white shadow-2xl backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                      Open Project
                    </span>
                    <span className="text-xs font-mono text-white/80">Active Squad</span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400">2 Roles Needed</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-base font-bold text-white">CloudPulse Telemetry Hub</h4>
                    <p className="mt-1 text-xs text-white/80 leading-relaxed">
                      Distributed observability engine that parses distributed tracing spans into real-time metrics.
                    </p>
                  </div>

                  {/* Open roles needed badge */}
                  <div className="rounded-xl bg-white/10 p-3 border border-white/15 text-xs space-y-2">
                    <div className="text-[11px] font-mono uppercase text-white/70">Role Openings</div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">Frontend Architect (Next.js)</span>
                      <span className="rounded bg-[#E8602E] px-2 py-0.5 text-[10px] font-bold">1 Open</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">DevOps / Kubernetes</span>
                      <span className="rounded bg-[#E8602E] px-2 py-0.5 text-[10px] font-bold">1 Open</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      <span className="h-6 w-6 rounded-full bg-blue-600 text-[10px] flex items-center justify-center font-bold">
                        S
                      </span>
                      <span className="h-6 w-6 rounded-full bg-emerald-600 text-[10px] flex items-center justify-center font-bold">
                        R
                      </span>
                    </div>
                    <span className="rounded-lg bg-white text-black px-3 py-1.5 text-xs font-bold shadow-sm">
                      Apply to Join ➔
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Visual 3: Collaboration Request Pipeline */}
            {index === 2 && (
              <div className="rounded-2xl border border-[#E0D5CE] bg-white p-4 sm:p-5 text-black shadow-xl">
                <div className="flex items-center justify-between border-b border-[#EFE6E0] pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#E8602E]" />
                    <span className="text-xs font-mono font-bold text-black">Project Inquiries</span>
                  </div>
                  <span className="rounded-full bg-[#E8602E]/10 px-2 py-0.5 text-[10px] font-bold text-[#E8602E]">
                    Pending Approval
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Join Request Item 1 */}
                  <div className="rounded-xl border border-[#ECE2DB] bg-[#FAF6F2] p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-black">Sarah Chen</div>
                      <span className="text-[10px] font-mono text-neutral-500">10 mins ago</span>
                    </div>
                    <div className="text-[11px] text-[#E8602E] font-medium mt-0.5">Role: Backend Engineer</div>
                    <p className="mt-1 text-[11px] text-neutral-600 line-clamp-2">
                      "Hey! I saw your Kafka streaming project. I have 2 years experience with Go microservices and would love to contribute."
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-black px-3 py-1 text-[11px] font-bold text-white active:scale-95"
                      >
                        Accept Member
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-neutral-300 px-3 py-1 text-[11px] font-semibold text-neutral-600 active:scale-95"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>

                  {/* Join Request Item 2 */}
                  <div className="rounded-xl border border-[#ECE2DB] bg-[#FAF6F2] p-3 text-xs opacity-80">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-black">Vikram Patel</div>
                      <span className="text-[10px] font-mono text-neutral-500">1 hour ago</span>
                    </div>
                    <div className="text-[11px] text-[#E8602E] font-medium mt-0.5">Role: UI/UX & Tailwind</div>
                    <div className="mt-2 text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                      <span>✓ Added to Project Squad</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Visual 4: Live Team Workspace & Socket Chat */}
            {index === 3 && (
              <div className="rounded-2xl border border-[#2B3040] bg-[#0C0E14] p-4 sm:p-5 text-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={14} className="text-[#E8602E]" />
                    <span className="text-xs font-mono font-bold text-white"># dev-sprint-chat</span>
                  </div>
                  <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live WebSocket
                  </span>
                </div>

                <div className="space-y-3 font-body text-xs">
                  {/* Chat message 1 */}
                  <div className="flex items-start gap-2.5">
                    <span className="h-6 w-6 shrink-0 rounded-full bg-purple-600 text-[10px] font-bold flex items-center justify-center">
                      SC
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white">Sarah Chen</span>
                        <span className="text-[10px] text-neutral-500 font-mono">11:04 AM</span>
                      </div>
                      <div className="mt-1 rounded-xl bg-[#161822] border border-[#272B3A] px-3 py-1.5 text-xs text-neutral-300">
                        Just pushed the PR for connection pool optimization! Tests are passing.
                      </div>
                    </div>
                  </div>

                  {/* Chat message 2 */}
                  <div className="flex items-start gap-2.5">
                    <span className="h-6 w-6 shrink-0 rounded-full bg-[#E8602E] text-[10px] font-bold flex items-center justify-center">
                      AK
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white">Arjun Kumar</span>
                        <span className="text-[10px] text-neutral-500 font-mono">11:06 AM</span>
                      </div>
                      <div className="mt-1 rounded-xl bg-[#1E2333] border border-[#303850] px-3 py-1.5 text-xs text-white">
                        Reviewing now. Merging into staging branch. Moving task to Done! 🚀
                      </div>
                    </div>
                  </div>

                  {/* Input box mockup */}
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#272B3A] bg-[#141620] px-3 py-2 text-xs text-neutral-400">
                    <span className="flex-1">Message your project squad...</span>
                    <Send size={13} className="text-[#E8602E]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const DevCollabStackSection = () => {
  return (
    <section id="features" className="relative bg-[#FFF6F2] py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-t border-[#E8DFD9]">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 sm:mb-20 text-center max-w-3xl mx-auto">
          {/* Section Tag Badge with corner anchor squares */}
          <div className="inline-block relative mb-4">
            <span className="relative z-10 inline-flex items-center gap-2 border border-[#E8602E]/40 bg-[#E8602E]/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#E8602E] uppercase font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
              HOW DEVCOLLAB POWERS TEAMS
            </span>
            <span className="absolute -top-1 -left-1 h-2 w-2 bg-black" />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-black" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-black" />
            <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-black" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-black font-display leading-[1.08]">
            Everything You Need To Go From Solo Coder To Full Squad.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-black/70 font-body leading-relaxed max-w-2xl mx-auto">
            Stop letting side projects sit in repository graveyards. Connect with motivated developers, match complementary skills, and build software together.
          </p>
        </div>

        {/* Sticky Overlapping Card Stack Container */}
        <div className="relative pb-24 space-y-12">
          {COLLAB_FEATURES.map((feature, index) => (
            <FeatureCard key={feature.id} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DevCollabStackSection;
