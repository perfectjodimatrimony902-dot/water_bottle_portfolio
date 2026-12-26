import { motion, useReducedMotion } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Eye } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

interface Project {
  _id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  department: string;
  state: string;
  scope: string;
  status: string;
  type: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

interface ProjectCategory {
  _id: string;
  name: string;
  order: number;
}

export default function ProjectsPage() {
  useVisitorTracking("Projects");
  const prefersReduced = useReducedMotion();

  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [projectsRes, categoriesRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/project-categories"),
      ]);

      const projectsData = await projectsRes.json();
      const categoriesData = await categoriesRes.json();

      if (projectsData.success) {
        setProjects(projectsData.data);
      } else {
        setError(projectsData.message || "Failed to fetch projects");
      }

      if (categoriesData.success) {
        setCategories(categoriesData.data);
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
      setError("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const activeProjects = projects
    .filter((p) => p.status === "Active")
    .filter((p) => selectedCategory === "All" || p.category === selectedCategory)
    .map((p, index) => ({
      id: p._id,
      srNo: index + 1,
      projectName: p.title,
      department: p.department,
      state: p.state,
      scope: p.scope,
      status: p.status,
      image: p.image,
    }));

  const upcomingProjects = projects
    .filter((p) => p.status === "Upcoming")
    .filter((p) => selectedCategory === "All" || p.category === selectedCategory)
    .map((p, index) => ({
      id: p._id,
      srNo: activeProjects.length + index + 1,
      projectName: p.title,
      department: p.department,
      state: p.state,
      scope: p.scope,
      status: p.status,
      image: p.image,
    }));

  const completedProjects = projects
    .filter((p) => p.status === "Completed")
    .filter((p) => selectedCategory === "All" || p.category === selectedCategory)
    .map((p, index) => ({
      id: p._id,
      srNo: activeProjects.length + upcomingProjects.length + index + 1,
      projectName: p.title,
      department: p.department,
      state: p.state,
      scope: p.scope,
      status: p.status,
      image: p.image,
    }));

  const categoryNames = categories.map((c) => c.name);

  return (
    <div style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}>
      <PageHero
        eyebrow="PORTFOLIO · WORK & DELIVERIES"
        title="Our"
        accentTitle="Projects."
        breadcrumb="Projects"
        subtitle="Explore ongoing, upcoming, and completed water supply & engineering engagements across Maharashtra and beyond."
      />

      <section
        className="relative min-h-[54vh] overflow-hidden py-12 sm:py-16 lg:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(150deg, #ffffff 0%, #f4f8ff 42%, #f5f1fc 76%, #fdf6f9 100%)",
        }}
      >
        {/* Drifting pastel ambient glows */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.div
            animate={prefersReduced ? undefined : { x: [0, 24, 0], y: [0, 16, 0] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 left-[-8%] h-[380px] w-[380px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(204, 234, 254, 0.55) 0%, transparent 70%)",
            }}
          />
          <motion.div
            animate={prefersReduced ? undefined : { x: [0, -24, 0], y: [0, -16, 0] }}
            transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 right-[-6%] h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(252, 214, 228, 0.45) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* Category Filter Glass Bar */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="mb-12 flex flex-col gap-4 rounded-2xl border border-white/90 bg-white/70 p-4 shadow-[0_14px_38px_-18px_rgba(11,82,184,0.16)] backdrop-blur-lg lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-all ${
                  selectedCategory === "All"
                    ? "bg-[#0b52b8] text-white shadow-md shadow-[#0b52b8]/25"
                    : "border border-[#0b52b8]/15 bg-white/80 text-[#354b6a] hover:border-[#0b52b8]/40 hover:text-[#0b52b8]"
                }`}
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                All
              </button>
              {categoryNames.slice(0, 5).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-all ${
                    selectedCategory === category
                      ? "bg-[#0b52b8] text-white shadow-md shadow-[#0b52b8]/25"
                      : "border border-[#0b52b8]/15 bg-white/80 text-[#354b6a] hover:border-[#0b52b8]/40 hover:text-[#0b52b8]"
                  }`}
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 lg:ml-auto lg:shrink-0">
              <label
                htmlFor="category-filter"
                className="whitespace-nowrap text-[10.5px] uppercase tracking-[0.16em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                Filter
              </label>
              <div className="relative w-full sm:w-56">
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#0b52b8]/20 bg-white/90 px-4 py-2.5 pr-10 text-sm font-medium text-[#0c1d38] shadow-sm transition-colors focus:border-[#0b52b8] focus:outline-none focus:ring-2 focus:ring-[#0b52b8]/20"
                >
                  <option value="All">All Categories</option>
                  {categoryNames.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#0b52b8]" />
              </div>
            </div>
          </motion.div>

          {error && (
            <div className="mb-10 flex flex-col items-center justify-center gap-3 rounded-3xl border border-white/90 bg-white/75 p-8 text-center shadow-sm backdrop-blur-lg">
              <p className="text-sm font-light text-[#354b6a]">
                Unable to load project records right now. Please check your connection or try again.
              </p>
              <button
                type="button"
                onClick={fetchData}
                className="rounded-full border border-[#0b52b8]/25 bg-white px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#0b52b8] transition-colors hover:border-[#0b52b8] hover:bg-[#0b52b8] hover:text-white"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-3xl border border-white/85 bg-white/60 shadow-sm backdrop-blur-md"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-16 sm:space-y-20">
              {/* Active Projects Section */}
              <div>
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55 }}
                  className="mb-8 flex flex-wrap items-end justify-between gap-4"
                >
                  <div>
                    <span
                      className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                      style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                    >
                      PORTFOLIO · ACTIVE DEPLOYMENTS
                    </span>
                    <h2 className="mt-1.5 text-2xl font-light tracking-tight text-[#0c1d38] sm:text-3xl lg:text-[2.25rem]">
                      On-Going <em className="font-normal italic text-[#0b52b8]">Projects.</em>
                    </h2>
                  </div>
                  <div className="h-[2px] w-24 rounded-full bg-gradient-to-r from-[#0b52b8] to-[#38bdf8]" />
                </motion.div>

                {activeProjects.length === 0 ? (
                  <div className="rounded-3xl border border-white/90 bg-white/70 p-10 text-center text-[#354b6a] shadow-sm backdrop-blur-lg">
                    No active projects found for the selected filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {activeProjects.map((project, index) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={index}
                        showViewAction
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Projects Section */}
              {upcomingProjects.length > 0 && (
                <div>
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.55 }}
                    className="mb-8 flex flex-wrap items-end justify-between gap-4"
                  >
                    <div>
                      <span
                        className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                        style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                      >
                        PIPELINE · NEXT ROLLOUTS
                      </span>
                      <h2 className="mt-1.5 text-2xl font-light tracking-tight text-[#0c1d38] sm:text-3xl lg:text-[2.25rem]">
                        Upcoming <em className="font-normal italic text-[#0b52b8]">Projects.</em>
                      </h2>
                    </div>
                    <div className="h-[2px] w-24 rounded-full bg-gradient-to-r from-[#0b52b8] to-[#38bdf8]" />
                  </motion.div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {upcomingProjects.map((project, index) => (
                      <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Projects Section */}
              {completedProjects.length > 0 && (
                <div>
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.55 }}
                    className="mb-8 flex flex-wrap items-end justify-between gap-4"
                  >
                    <div>
                      <span
                        className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                        style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                      >
                        TRACK RECORD · DELIVERED
                      </span>
                      <h2 className="mt-1.5 text-2xl font-light tracking-tight text-[#0c1d38] sm:text-3xl lg:text-[2.25rem]">
                        Completed <em className="font-normal italic text-[#0b52b8]">Projects.</em>
                      </h2>
                    </div>
                    <div className="h-[2px] w-24 rounded-full bg-gradient-to-r from-[#0b52b8] to-[#38bdf8]" />
                  </motion.div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {completedProjects.map((project, index) => (
                      <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

interface ProjectCardItem {
  id: string;
  projectName: string;
  department: string;
  state: string;
  scope: string;
  status: string;
  image?: string;
}

function ProjectCard({
  project,
  index = 0,
  showViewAction = false,
}: {
  project: ProjectCardItem;
  index?: number;
  showViewAction?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReduced ? undefined : { y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/90 bg-white/75 shadow-[0_20px_50px_-24px_rgba(11,82,184,0.22)] backdrop-blur-lg transition-all duration-300 hover:border-[#0b52b8]/35 hover:bg-white/90"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0b52b8] via-[#18a5df] to-[#38bdf8] transition-transform duration-300 group-hover:scale-x-100" />

      {/* Image Section */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {project.image ? (
          <img
            src={project.image}
            alt={project.projectName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e8f3ff] to-[#f5f1fc]">
            <span className="text-4xl font-light text-[#0b52b8]/35">
              {project.projectName.charAt(0)}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1d38]/35 via-transparent to-transparent" />
        <span
          className="absolute top-3.5 left-3.5 rounded-full border border-white/75 bg-white/85 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#0b52b8] shadow-sm backdrop-blur-md"
          style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        {showViewAction && project.status === "Active" && (
          <Link
            href={`/projects/${project.id}`}
            className="absolute top-3.5 right-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/75 bg-white/90 text-[#0b52b8] shadow-md transition-all hover:scale-105 hover:bg-[#0b52b8] hover:text-white"
            title="View project details"
          >
            <Eye className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="mb-3 line-clamp-2 text-[17px] font-medium leading-snug text-[#0c1d38] transition-colors group-hover:text-[#0b52b8]">
            {project.projectName}
          </h3>

          <div className="space-y-2 text-[13.5px] font-light text-[#435774]">
            <div className="flex items-start gap-2">
              <span
                className="shrink-0 pt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                Dept
              </span>
              <span className="line-clamp-1">{project.department}</span>
            </div>

            <div className="flex items-start gap-2">
              <span
                className="shrink-0 pt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                State
              </span>
              <span className="line-clamp-1">{project.state}</span>
            </div>

            <div className="flex items-start gap-2">
              <span
                className="shrink-0 pt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                Scope
              </span>
              <span className="line-clamp-2">{project.scope}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#e5edf6]/80 pt-3">
          <StatusBadge status={project.status} />
          {showViewAction && project.status === "Active" && (
            <Link
              href={`/projects/${project.id}`}
              className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.14em] text-[#0b52b8] hover:opacity-80"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              <span>View</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "Active";
  const isCompleted = status === "Completed";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
        isActive
          ? "border-[#0b52b8]/25 bg-[#0b52b8]/10 text-[#0b52b8]"
          : isCompleted
            ? "border-slate-300/70 bg-slate-100/80 text-[#354b6a]"
            : "border-emerald-300/70 bg-emerald-50/90 text-emerald-800"
      }`}
      style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
    >
      {status}
    </span>
  );
}
