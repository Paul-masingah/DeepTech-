import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Brain,
  Search,
  Filter,
  Calendar,
  Code2,
  Eye,
  Trash2,
  Download,
  Clock,
  Tag,
  ChevronLeft,
  ChevronRight,
  Loader,
  X,
} from "lucide-react";

export default function ProjectHistoryPage() {
  const { data: user, loading: userLoading } = useUser();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedComplexity, setSelectedComplexity] = useState("");
  const [selectedTechnology, setSelectedTechnology] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);

  const complexityLevels = ["low", "medium", "high"];
  const technologies = [
    "HTML",
    "CSS",
    "JavaScript",
    "React Native",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Kafka",
    "Nginx",
  ];

  // Fetch projects with filters
  const fetchProjects = async (page = 1) => {
    if (!user) return;

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "12",
      });

      if (searchTerm) params.append("search", searchTerm);
      if (selectedComplexity) params.append("complexity", selectedComplexity);
      if (selectedTechnology) params.append("technology", selectedTechnology);

      const response = await fetch(`/api/projects?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch project details
  const fetchProjectDetails = async (projectId) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch project: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setSelectedProject(data.project);
        setShowProjectModal(true);
      }
    } catch (error) {
      console.error("Error fetching project details:", error);
      alert("Failed to load project details");
    }
  };

  // Delete project
  const deleteProject = async (projectId) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Failed to delete project: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        alert("Project deleted successfully");
        fetchProjects(currentPage);
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      alert("Failed to delete project");
    }
  };

  // Download project code
  const downloadProject = (project) => {
    const content = `/**
 * ${project.title}
 * Generated: ${new Date(project.created_at).toLocaleDateString()}
 * Technologies: ${project.technologies.join(", ")}
 * 
 * PROMPT:
 * ${project.prompt}
 * 
 * COGNITIVE RATIONALE:
 * ${project.cognitive_rationale || "N/A"}
 */

${project.generated_code}

/* CSS */
${project.css_code || ""}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.js`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Effects
  useEffect(() => {
    if (user) {
      fetchProjects(1);
      setCurrentPage(1);
    }
  }, [user, searchTerm, selectedComplexity, selectedTechnology]);

  useEffect(() => {
    if (user) {
      fetchProjects(currentPage);
    }
  }, [currentPage]);

  // Redirect if not authenticated
  if (!userLoading && !user) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-[#667eea] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#1E1E1E] dark:text-white mb-2">
            Sign In Required
          </h1>
          <p className="text-[#70757F] dark:text-[#A8ADB4] mb-6">
            Please sign in to view your project history
          </p>
          <a
            href="/account/signin"
            className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white px-6 py-3 rounded-2xl font-semibold hover:from-[#5a6fd8] hover:to-[#6a4190] transition-all duration-200"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] font-inter">
      {/* Header */}
      <div className="border-b border-[#EDEDED] dark:border-[#333333] bg-white dark:bg-[#121212]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a href="/" className="flex items-center mr-8">
                <Brain className="w-6 h-6 mr-3 text-[#667eea]" />
                <span className="text-lg font-medium text-[#1E1E1E] dark:text-white">
                  Deep Thought
                </span>
                <span className="text-lg font-medium text-[#667eea] ml-1">
                  AI Builder
                </span>
              </a>
              <div>
                <h1 className="text-2xl font-bold text-[#1E1E1E] dark:text-white">
                  Project History
                </h1>
                <p className="text-[#70757F] dark:text-[#A8ADB4]">
                  Manage your generated code projects
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="bg-white dark:bg-[#1E1E1E] border border-[#E2E2E2] dark:border-[#333333] rounded-3xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#70757F]"
              />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-[#E2E2E2] dark:border-[#404040] rounded-2xl text-base outline-none focus:border-[#667eea] bg-transparent text-[#1E1E1E] dark:text-white"
              />
            </div>

            {/* Complexity Filter */}
            <select
              value={selectedComplexity}
              onChange={(e) => setSelectedComplexity(e.target.value)}
              className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#404040] rounded-2xl text-base outline-none focus:border-[#667eea] bg-white dark:bg-[#1E1E1E] text-[#1E1E1E] dark:text-white"
            >
              <option value="">All Complexity Levels</option>
              {complexityLevels.map((level) => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)} Complexity
                </option>
              ))}
            </select>

            {/* Technology Filter */}
            <select
              value={selectedTechnology}
              onChange={(e) => setSelectedTechnology(e.target.value)}
              className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#404040] rounded-2xl text-base outline-none focus:border-[#667eea] bg-white dark:bg-[#1E1E1E] text-[#1E1E1E] dark:text-white"
            >
              <option value="">All Technologies</option>
              {technologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-[#667eea]" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <Code2 className="w-16 h-16 text-[#70757F] mx-auto mb-4" />
            <h3 className="text-xl font-bold text-[#1E1E1E] dark:text-white mb-2">
              No Projects Found
            </h3>
            <p className="text-[#70757F] dark:text-[#A8ADB4] mb-6">
              {searchTerm || selectedComplexity || selectedTechnology
                ? "Try adjusting your filters or create a new project"
                : "Start generating code to see your projects here"}
            </p>
            <a
              href="/"
              className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white px-6 py-3 rounded-2xl font-semibold hover:from-[#5a6fd8] hover:to-[#6a4190] transition-all duration-200"
            >
              Generate Code
            </a>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white dark:bg-[#1E1E1E] border border-[#E2E2E2] dark:border-[#333333] rounded-3xl p-6 hover:border-[#667eea] hover:shadow-md transition-all duration-200"
                >
                  {/* Project Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-[#1E1E1E] dark:text-white mb-1 truncate">
                        {project.title}
                      </h3>
                      <div className="flex items-center text-xs text-[#70757F] dark:text-[#A8ADB4]">
                        <Calendar size={12} className="mr-1" />
                        {new Date(project.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <span
                        className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          project.complexity_level === "high"
                            ? "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                            : project.complexity_level === "medium"
                              ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400"
                              : "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400"
                        }`}
                      >
                        {project.complexity_level}
                      </span>
                    </div>
                  </div>

                  {/* Technologies */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-1 bg-[#F5F5F5] dark:bg-[#262626] text-[#1E1E1E] dark:text-white rounded-lg text-xs font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 3 && (
                      <span className="px-2 py-1 bg-[#F5F5F5] dark:bg-[#262626] text-[#70757F] dark:text-[#A8ADB4] rounded-lg text-xs">
                        +{project.technologies.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Prompt Preview */}
                  <p className="text-sm text-[#70757F] dark:text-[#A8ADB4] mb-4 line-clamp-2">
                    {project.prompt}
                  </p>

                  {/* Code Length */}
                  <div className="flex items-center text-xs text-[#70757F] dark:text-[#A8ADB4] mb-4">
                    <Code2 size={12} className="mr-1" />
                    {project.code_length} characters
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => fetchProjectDetails(project.id)}
                      className="flex items-center text-[#667eea] hover:text-[#5a6fd8] text-sm font-medium transition-colors"
                    >
                      <Eye size={14} className="mr-1" />
                      View
                    </button>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => downloadProject(project)}
                        className="p-2 hover:bg-[#F5F5F5] dark:hover:bg-[#262626] rounded-xl transition-colors"
                        title="Download"
                      >
                        <Download
                          size={14}
                          className="text-[#70757F] dark:text-[#A8ADB4]"
                        />
                      </button>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="flex items-center px-4 py-2 text-[#70757F] dark:text-[#A8ADB4] hover:text-[#1E1E1E] dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} className="mr-1" />
                  Previous
                </button>

                <span className="text-sm text-[#70757F] dark:text-[#A8ADB4]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="flex items-center px-4 py-2 text-[#70757F] dark:text-[#A8ADB4] hover:text-[#1E1E1E] dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight size={16} className="ml-1" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Project Detail Modal */}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-[#E2E2E2] dark:border-[#333333]">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#1E1E1E] dark:text-white">
                  {selectedProject.title}
                </h2>
                <button
                  onClick={() => setShowProjectModal(false)}
                  className="p-2 hover:bg-[#F5F5F5] dark:hover:bg-[#262626] rounded-xl transition-colors"
                >
                  <X size={20} className="text-[#70757F] dark:text-[#A8ADB4]" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {/* Project Info */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#1E1E1E] dark:text-white mb-2">
                  Project Details
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[#70757F] dark:text-[#A8ADB4]">
                      Created:
                    </span>
                    <span className="ml-2 text-[#1E1E1E] dark:text-white">
                      {new Date(
                        selectedProject.created_at,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#70757F] dark:text-[#A8ADB4]">
                      Complexity:
                    </span>
                    <span className="ml-2 text-[#1E1E1E] dark:text-white capitalize">
                      {selectedProject.complexity_level}
                    </span>
                  </div>
                </div>
              </div>

              {/* Prompt */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#1E1E1E] dark:text-white mb-2">
                  Original Prompt
                </h3>
                <p className="text-[#70757F] dark:text-[#A8ADB4] bg-[#F8F9FA] dark:bg-[#0D1117] p-4 rounded-2xl">
                  {selectedProject.prompt}
                </p>
              </div>

              {/* Generated Code */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#1E1E1E] dark:text-white mb-2">
                  Generated Code
                </h3>
                <pre className="bg-[#F8F9FA] dark:bg-[#0D1117] border border-[#E1E4E8] dark:border-[#30363D] rounded-2xl p-4 overflow-x-auto text-sm">
                  <code className="text-[#24292E] dark:text-[#E1E4E8]">
                    {selectedProject.generated_code}
                  </code>
                </pre>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4">
                <button
                  onClick={() => downloadProject(selectedProject)}
                  className="bg-[#F5F5F5] dark:bg-[#262626] text-[#1E1E1E] dark:text-white px-6 py-3 rounded-2xl font-semibold hover:bg-[#E8E8E8] dark:hover:bg-[#333333] transition-all duration-200 flex items-center"
                >
                  <Download size={16} className="mr-2" />
                  Download
                </button>
                <button
                  onClick={() => {
                    deleteProject(selectedProject.id);
                    setShowProjectModal(false);
                  }}
                  className="bg-red-500 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-red-600 transition-all duration-200 flex items-center"
                >
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
