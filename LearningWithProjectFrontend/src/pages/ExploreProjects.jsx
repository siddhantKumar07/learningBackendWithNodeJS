import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Search, SlidersHorizontal, X, Plus, ChevronDown, Sparkles,
  Layers, Compass, Flame, Filter, RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import {
  setExploreFeed, appendExploreFeed,
  setProjectLoading, clearExploreFeed, setRecommended,
} from "../utils/projectSlice";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectSkeleton from "../components/projects/ProjectSkeleton";
import ProjectEmptyState from "../components/projects/ProjectEmptyState";

const CATEGORIES = [
  "Web Development","Mobile Development","AI / Machine Learning",
  "Data Science","DevOps / Cloud","Cybersecurity","Open Source",
  "Blockchain","Game Development","Other",
];

const STATUSES = ["Planning", "In Development", "Completed", "On Hold"];
const SORTS = [
  { value: "latest", label: "Latest" },
  { value: "updated", label: "Recently Updated" },
  { value: "openings", label: "Most Openings" },
];

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
};

const ExploreProjects = () => {
  const dispatch = useDispatch();
  const { exploreFeed, total, hasMore, loading, recommended, exploreLoaded, recommendedLoaded } = useSelector((s) => s.projects);
  const currentUser = useSelector((s) => s.user);

  const [searchInput, setSearchInput] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [collaboratorsOnly, setCollaboratorsOnly] = useState(false);
  const [sortBy, setSortBy] = useState("latest");
  const [bookmarkLoading, setBookmarkLoading] = useState(null);
  const [page, setPage] = useState(1);
  const [isFetching, setIsFetching] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 400);

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() ||
    selectedCategory ||
    selectedStatus ||
    collaboratorsOnly ||
    sortBy !== "latest"
  );

  const fetchProjects = useCallback(async (p = 1, append = false) => {
    if (isFetching) return;
    setIsFetching(true);
    if (!append) dispatch(setProjectLoading(true));

    try {
      const params = {
        page: p,
        limit: 9,
        sort: sortBy,
      };
      if (debouncedSearch.trim()) params.q = debouncedSearch.trim();
      if (selectedCategory) params.category = selectedCategory;
      if (selectedStatus) params.status = selectedStatus;
      if (collaboratorsOnly) params.lookingForCollaborators = "true";

      const { data } = await axios.get(`${base_url}/projects`, {
        params,
        withCredentials: true,
      });

      if (append) {
        dispatch(appendExploreFeed({ ...data, limit: 9 }));
      } else {
        dispatch(setExploreFeed({ ...data, limit: 9 }));
      }
      setPage(p);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load projects");
    } finally {
      dispatch(setProjectLoading(false));
      setIsFetching(false);
    }
  }, [dispatch, debouncedSearch, selectedCategory, selectedStatus, collaboratorsOnly, sortBy, isFetching]);

  // Load recommended projects only once (uses Redux cache)
  useEffect(() => {
    if (recommendedLoaded) return;
    const fetchRecommendations = async () => {
      if (!currentUser?._id) return;
      try {
        const { data } = await axios.get(`${base_url}/projects/recommended`, {
          withCredentials: true,
        });
        dispatch(setRecommended(data.projects || []));
      } catch (err) {
        console.error("Failed to load recommendations", err);
      }
    };

    fetchRecommendations();
  }, [dispatch, currentUser?._id, recommendedLoaded]);

  // Fetch projects when filters change; if no filters and already loaded in Redux, skip network call!
  useEffect(() => {
    // If returning to default Explore view and Redux already has cached projects, don't refetch
    if (!hasActiveFilters && exploreLoaded && exploreFeed.length > 0) {
      return;
    }
    dispatch(clearExploreFeed());
    fetchProjects(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, selectedCategory, selectedStatus, collaboratorsOnly, sortBy]);

  const handleResetFilters = () => {
    setSearchInput("");
    setSelectedCategory("");
    setSelectedStatus("");
    setCollaboratorsOnly(false);
    setSortBy("latest");
  };

  const handleLoadMore = () => {
    if (hasMore && !isFetching) {
      fetchProjects(page + 1, true);
    }
  };

  const handleBookmark = async (projectId) => {
    setBookmarkLoading(projectId);
    try {
      const { data } = await axios.post(
        `${base_url}/projects/${projectId}/bookmark`,
        {},
        { withCredentials: true }
      );
      toast.success(data.message);
      // Refresh feed in place
      fetchProjects(1, false);
    } catch {
      toast.error("Failed to update bookmark");
    } finally {
      setBookmarkLoading(null);
    }
  };

  return (
    <main className="h-full overflow-y-auto bg-[#000000] text-[#F1F4F9] font-body selection:bg-[#E8602E]/30 selection:text-white">
      {/* Top Banner / Navigation */}
      <div className="sticky top-0 z-20 border-b border-[#222634] bg-[#000000]/90 px-4 py-3.5 backdrop-blur-xl sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl border border-[#222634] bg-[#12151F] p-2 text-[#E8602E]">
                <Layers size={18} />
              </div>
              <div>
                <h1 className="text-base font-bold font-display tracking-tight text-white">
                  Explore Projects
                </h1>
                <p className="text-xs text-[#9FA7B6]">
                  Discover developer projects, team collaborations, and open roles
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  dispatch(clearExploreFeed());
                  fetchProjects(1, false);
                }}
                title="Refresh projects"
                className="flex items-center gap-1.5 rounded-xl border border-[#222634] bg-[#12151F] px-3 py-1.5 text-xs font-semibold text-[#9FA7B6] transition-colors hover:text-[#F1F4F9] hover:bg-[#151821] active:scale-95"
              >
                <RefreshCw size={13} className={loading ? "animate-spin text-[#E8602E]" : ""} />
              </button>
              <Link
                to="/my-projects"
                className="flex items-center gap-1.5 rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-1.5 text-xs font-semibold text-[#F1F4F9] transition-colors hover:bg-[#151821] active:scale-95"
              >
                My Projects
              </Link>
              <Link
                to="/projects/create"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow-md shadow-[#E8602E]/25 hover:shadow-[#E8602E]/40 active:scale-95"
              >
                <Plus size={14} />
                Create Project
              </Link>
            </div>
          </div>

          {/* Search Bar & Controls */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6C7484]" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search projects by name, description, tech stack, roles..."
                className="w-full rounded-xl border border-[#222634] bg-[#12151F] py-2 pl-9 pr-8 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E] transition-colors"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6C7484] hover:text-[#F1F4F9]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Sort & Filter Toggle */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-[#222634] bg-[#12151F] px-3 py-2 text-xs font-semibold text-[#F1F4F9] focus:border-[#E8602E] focus:outline-none cursor-pointer"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value} className="bg-[#0A0C11] text-[#F1F4F9]">
                    {s.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setShowFilters((v) => !v)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-95 ${
                  showFilters || hasActiveFilters
                    ? "border-[#E8602E] bg-[#E8602E]/10 text-[#E8602E]"
                    : "border-[#222634] bg-[#12151F] text-[#9FA7B6] hover:bg-[#151821] hover:text-white"
                }`}
              >
                <SlidersHorizontal size={13} />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="flex h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <Motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className="mt-2.5 overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] p-4 shadow-xl"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Category Filter */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#9AA4B2]">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-2.5 py-1.5 text-xs text-[#E6EAF0] focus:outline-none focus:border-[#4F6BED]"
                    >
                      <option value="" className="bg-[#161B22]">All Categories</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#161B22]">{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#9AA4B2]">
                      Project Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-2.5 py-1.5 text-xs text-[#E6EAF0] focus:outline-none focus:border-[#4F6BED]"
                    >
                      <option value="" className="bg-[#161B22]">All Statuses</option>
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-[#161B22]">{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Collaboration Status */}
                  <div className="flex items-center pt-5">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={collaboratorsOnly}
                        onChange={(e) => setCollaboratorsOnly(e.target.checked)}
                        className="checkbox checkbox-primary checkbox-sm border-[#2A313B]"
                      />
                      <span className="text-xs font-medium text-[#E6EAF0]">
                        Open for Collaborators Only
                      </span>
                    </label>
                  </div>

                  {/* Reset action */}
                  <div className="flex items-end justify-end">
                    <button
                      onClick={handleResetFilters}
                      className="flex items-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-1.5 text-xs font-medium text-[#9AA4B2] transition-colors hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <RefreshCw size={13} />
                      Reset Filters
                    </button>
                  </div>
                </div>
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 space-y-10">
        {/* Recommended for You Section (only shown when user has matching skills) */}
        {!hasActiveFilters &&
          currentUser?.skills?.length > 0 &&
          recommended?.length > 0 &&
          recommended.some((p) => {
            const userSkills = (currentUser.skills || []).map((s) => s.toLowerCase().trim());
            const techLower = (p.techStack || []).map((t) => t.toLowerCase().trim());
            const roleSkills = (p.openRoles || []).flatMap((r) =>
              (r.requiredSkills || []).map((s) => s.toLowerCase().trim())
            );
            const allProjectSkills = [...new Set([...techLower, ...roleSkills])];
            return userSkills.some((s) => allProjectSkills.includes(s));
          }) && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#4F6BED]" />
              <h2 className="text-sm font-semibold tracking-tight text-[#E6EAF0]">Recommended for Your Skills</h2>
              <span className="rounded-full bg-[#4F6BED]/10 px-2 py-0.5 text-[10px] font-medium text-[#4F6BED]">
                Skill Match
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommended
                .filter((p) => {
                  const userSkills = (currentUser.skills || []).map((s) => s.toLowerCase().trim());
                  const techLower = (p.techStack || []).map((t) => t.toLowerCase().trim());
                  const roleSkills = (p.openRoles || []).flatMap((r) =>
                    (r.requiredSkills || []).map((s) => s.toLowerCase().trim())
                  );
                  const allProjectSkills = [...new Set([...techLower, ...roleSkills])];
                  return userSkills.some((s) => allProjectSkills.includes(s));
                })
                .slice(0, 3)
                .map((project) => (
                  <ProjectCard
                    key={`rec-${project._id}`}
                    project={project}
                    currentUserId={currentUser?._id}
                    onBookmark={handleBookmark}
                    bookmarkLoading={bookmarkLoading}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Main Explore Feed */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-[#E6EAF0]">
              {hasActiveFilters ? "Filtered Projects" : "All Projects"}
              <span className="ml-2 text-xs font-normal text-[#9AA4B2]">
                ({total} available)
              </span>
            </h2>
          </div>

          {loading && exploreFeed.length === 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProjectSkeleton key={i} />
              ))}
            </div>
          ) : exploreFeed.length === 0 ? (
            <ProjectEmptyState variant="explore" />
          ) : (
            <>
              <AnimatePresence mode="popLayout">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {exploreFeed.map((project) => (
                    <ProjectCard
                      key={project._id}
                      project={project}
                      currentUserId={currentUser?._id}
                      onBookmark={handleBookmark}
                      bookmarkLoading={bookmarkLoading}
                    />
                  ))}
                </div>
              </AnimatePresence>

              {/* Load More Button */}
              {hasMore && (
                <div className="mt-8 flex justify-center pb-8">
                  <button
                    onClick={handleLoadMore}
                    disabled={isFetching}
                    className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#161B22] px-5 py-2 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B] disabled:opacity-50"
                  >
                    {isFetching ? (
                      <span className="loading loading-spinner loading-sm" />
                    ) : (
                      <>
                        Load More Projects
                        <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {!hasMore && exploreFeed.length > 0 && (
                <p className="mt-8 text-center text-xs text-[#717C8A] pb-8">
                  You've reached the end of the project feed ({total} projects)
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default ExploreProjects;
