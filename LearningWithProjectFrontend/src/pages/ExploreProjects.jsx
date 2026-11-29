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
  const { exploreFeed, total, hasMore, loading, recommended } = useSelector((s) => s.projects);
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

  // Load recommended projects once
  useEffect(() => {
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
  }, [dispatch, currentUser?._id]);

  // Fetch projects when filters change
  useEffect(() => {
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

  const hasActiveFilters = !!(selectedCategory || selectedStatus || collaboratorsOnly || debouncedSearch);

  return (
    <main className="h-full overflow-y-auto bg-[#080d1d] text-slate-100">
      {/* Top Banner / Navigation */}
      <div className="sticky top-0 z-20 border-b border-white/5 bg-[#080d1d]/90 px-4 py-4 backdrop-blur-xl sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gradient-to-br from-primary to-secondary p-2.5 text-white shadow-lg shadow-primary/20">
                <Layers size={22} />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  Explore Projects
                </h1>
                <p className="text-xs text-slate-400">
                  Discover developer projects, team collaborations, and open roles
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/my-projects"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                My Projects
              </Link>
              <Link
                to="/projects/create"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-95"
              >
                <Plus size={16} />
                Create Project
              </Link>
            </div>
          </div>

          {/* Search Bar & Controls */}
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search projects by name, description, tech stack, roles..."
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Sort & Filter Toggle */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-200 focus:border-primary focus:outline-none cursor-pointer"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value} className="bg-slate-900 text-white">
                    {s.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setShowFilters((v) => !v)}
                className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                  showFilters || hasActiveFilters
                    ? "border-primary/50 bg-primary/15 text-primary shadow-sm"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <SlidersHorizontal size={15} />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="flex h-2 w-2 rounded-full bg-primary" />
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
                transition={{ duration: 0.2 }}
                className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Category Filter */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none"
                    >
                      <option value="" className="bg-slate-900">All Categories</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-slate-900">{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Project Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none"
                    >
                      <option value="" className="bg-slate-900">All Statuses</option>
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-slate-900">{s}</option>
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
                        className="checkbox checkbox-primary checkbox-sm"
                      />
                      <span className="text-sm font-medium text-slate-300">
                        Open for Collaborators Only
                      </span>
                    </label>
                  </div>

                  {/* Reset action */}
                  <div className="flex items-end justify-end">
                    <button
                      onClick={handleResetFilters}
                      className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/10 hover:text-white"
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
        {/* Recommended for You Section (if available) */}
        {!hasActiveFilters && recommended?.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-primary" />
              <h2 className="text-base font-black text-white">Recommended for Your Skills</h2>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                Skill Match
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.slice(0, 3).map((project) => (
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
            <h2 className="text-base font-black text-white">
              {hasActiveFilters ? "Filtered Projects" : "All Projects"}
              <span className="ml-2 text-xs font-normal text-slate-400">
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
                    className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-300 shadow-lg transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                  >
                    {isFetching ? (
                      <span className="loading loading-spinner loading-sm" />
                    ) : (
                      <>
                        Load More Projects
                        <ChevronDown size={16} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {!hasMore && exploreFeed.length > 0 && (
                <p className="mt-8 text-center text-xs text-slate-500 pb-8">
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
