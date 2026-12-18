import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Plus } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SearchBar } from '../../components/ui/SearchBar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  InnovationStage,
  MARKETPLACE_CATEGORIES,
} from '../../types';

const STAGES: Array<'All' | InnovationStage> = [
  'All',
  'Concept',
  'Prototype',
  'Pilot Testing',
  'Ready to Scale',
];

type SortOption = 'featured' | 'newest' | 'title' | 'stage';

const STAGE_ORDER: Record<InnovationStage, number> = {
  'Ready to Scale': 4,
  'Pilot Testing': 3,
  Prototype: 2,
  Concept: 1,
};

export function ExplorePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { innovations, savedInnovationIds, toggleSaveInnovation } = usePlatformData();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [technologyFilter, setTechnologyFilter] = useState<string>('All');
  const [stageFilter, setStageFilter] = useState<'All' | InnovationStage>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [favouritesOnly, setFavouritesOnly] = useState(false);

  // Only show public published innovations (plus user's own published items if collaborating)
  const visibleListings = useMemo(
    () =>
      innovations.filter(
        (item) =>
          item.publicationStatus === 'Published' &&
          (item.visibility === 'Public' || (user && item.authorId === user.id)),
      ),
    [innovations, user],
  );

  const technologies = useMemo(() => {
    const set = new Set<string>();
    visibleListings.forEach((item) => item.technologies.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [visibleListings]);

  const featuredListings = useMemo(
    () => visibleListings.filter((item) => item.isFeatured).slice(0, 3),
    [visibleListings],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = visibleListings.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (technologyFilter !== 'All' && !item.technologies.includes(technologyFilter)) return false;
      if (stageFilter !== 'All' && item.stage !== stageFilter) return false;
      if (favouritesOnly && !savedInnovationIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.problem.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.institution.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'stage') return STAGE_ORDER[b.stage] - STAGE_ORDER[a.stage];
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [
    visibleListings,
    query,
    categoryFilter,
    technologyFilter,
    stageFilter,
    sortBy,
    favouritesOnly,
    savedInnovationIds,
  ]);

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('All');
    setTechnologyFilter('All');
    setStageFilter('All');
    setFavouritesOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilters =
    Boolean(query.trim()) ||
    categoryFilter !== 'All' ||
    technologyFilter !== 'All' ||
    stageFilter !== 'All' ||
    favouritesOnly;

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#15966B]">
              Innovation Marketplace · {visibleListings.length} Listings · Sample Data
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
              Explore Innovations
            </h1>
            <p className="mt-2.5 text-[15px] text-[#64748B] leading-relaxed">
              Discover vetted ideas, prototypes, research protocols, physical products, and student
              projects across nine categories. Connect directly for collaboration, purchase, or
              licensing inquiries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button variant="outline" onClick={() => navigate('/ai-lab')}>
              AI Innovation Lab
            </Button>
            <Button variant="primary" onClick={() => navigate('/publish')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Publish Innovation
            </Button>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Featured Strip when unfiltered */}
          {!hasActiveFilters && featuredListings.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#102A43]">Featured Listings</h2>
                <p className="text-xs text-[#64748B]">Highlighted for readiness and open documentation</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredListings.map((item) => (
                  <InnovationCard
                    key={`feat-${item.id}`}
                    innovation={item}
                    saved={savedInnovationIds.includes(item.id)}
                    onToggleSave={(id) => {
                      const saved = toggleSaveInnovation(id);
                      addToast({
                        type: 'success',
                        title: saved ? 'Saved to favourites' : 'Removed from favourites',
                        description: item.title,
                      });
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              <SearchBar
                value={query}
                onChange={setQuery}
                placeholder="Search title, problem, creator, or technology..."
                className="lg:col-span-4"
              />

              <div className="lg:col-span-3">
                <label htmlFor="mp-category" className="sr-only">Category</label>
                <select
                  id="mp-category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                >
                  <option value="All">All categories (9)</option>
                  {MARKETPLACE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="mp-tech" className="sr-only">Technology</label>
                <select
                  id="mp-tech"
                  value={technologyFilter}
                  onChange={(e) => setTechnologyFilter(e.target.value)}
                  className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                >
                  {technologies.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech === 'All' ? 'All technologies' : tech}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="mp-sort" className="sr-only">Sort listings</label>
                <select
                  id="mp-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="stage">Sort: Highest Stage</option>
                  <option value="title">Sort: Title A–Z</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
              <div
                role="tablist"
                aria-label="Filter by development stage"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F6F8FA] rounded-lg"
              >
                {STAGES.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    role="tab"
                    aria-selected={stageFilter === stage}
                    onClick={() => setStageFilter(stage)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      stageFilter === stage
                        ? 'bg-white text-[#102A43] shadow-sm'
                        : 'text-[#64748B] hover:text-[#102A43]'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 text-[#172B3A] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={favouritesOnly}
                    onChange={(e) => setFavouritesOnly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#15966B]"
                  />
                  Favourites only
                </label>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-semibold text-[#15966B] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
                <span className="text-[#64748B] tabular-nums">
                  {filtered.length} result{filtered.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>

          {/* All Results Grid */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">
              {hasActiveFilters ? 'Filtered Innovations' : 'All Marketplace Listings'}
            </h2>
            {filtered.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No matching innovations found"
                description="Try clearing your search or adjusting the category, technology, or development-stage filters."
                actionLabel="Reset Filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((item) => (
                  <InnovationCard
                    key={item.id}
                    innovation={item}
                    saved={savedInnovationIds.includes(item.id)}
                    onToggleSave={(id) => {
                      const saved = toggleSaveInnovation(id);
                      addToast({
                        type: 'success',
                        title: saved ? 'Saved to favourites' : 'Removed from favourites',
                        description: item.title,
                      });
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
