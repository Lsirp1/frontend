// Dans ETS/frontend/src/views/PublicView.jsx
import React, { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, AlertCircle } from 'lucide-react';
import API from '../apis';
import { normalizeReport } from '../utils/normalize';

// Composants existants
import StatCard from '../components/common/StatCard';
import ProjectCard from '../components/common/ProjectCard';
import FinancialSummary from '../components/charts/FinancialSummary';
import ScopeSummary from '../components/charts/ScopeTracker';
import ScheduleTimeline from '../components/charts/ScheduleTimeline';
import IssueSummary from '../components/issues/IssueTable';
import { formatCurrency } from '../utils/formatters';

const PublicView = ({ selectedProject, setSelectedProject }) => {
  const [projects, setProjects] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);

  // ----------------------------------------------------------------
  // LOAD ALL PROJECTS
  // ----------------------------------------------------------------
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await API.get('/projects?populate=*');
        
        if (!res.data || !res.data.data) {
          throw new Error('Invalid API response structure');
        }

        const normalizedProjects = res.data.data.map(project => {
          const vendor = project.users_permissions_user || null;

          return {
            id: project.id,
            documentId: project.documentId,
            title: project.title || `Project #${project.id}`,
            department: project.agency || 'Unknown Agency', // ✅ Renommé pour OnlyUI
            status: project.project_status || 'Unknown Status',
            description: project.description || '',
            ivvVendor: vendor ? vendor.username || vendor.name || 'Unknown Vendor' : 'Unknown Vendor', // ✅ Renommé pour OnlyUI
            // ✅ Valeurs par défaut pour les stats
            openIssues: 1,
            closedIssues: 1,
            totalScope: 36,
            completedScope: 12,
            originalContractAmount: 5000000,
            totalPaidOut: 2750000
          };
        });

        setProjects(normalizedProjects);
        
      } catch (err) {
        console.error('Error loading projects:', err);
        setError(`Unable to load projects: ${err.message}`);
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, []);

  // ----------------------------------------------------------------
  // LOAD REPORT WHEN PROJECT SELECTED
  // ----------------------------------------------------------------
  useEffect(() => {
    if (!selectedProject) {
      setSelectedReport(null);
      return;
    }

    const loadReport = async () => {
      setLoadingReport(true);
      try {
        const projectRes = await API.get(`/projects/${selectedProject.documentId}?populate=reports`);
        
        if (projectRes.data.data?.reports?.length > 0) {
          const reportId = projectRes.data.data.reports[0].id;
          const reportRes = await API.get(`/reports/${reportId}?populate=*`);
          const normalized = normalizeReport(reportRes.data.data);
          setSelectedReport(normalized);
        } else {
          setSelectedReport(null);
        }
      } catch (err) {
        console.error('Error loading report:', err);
        setSelectedReport(null);
      } finally {
        setLoadingReport(false);
      }
    };

    loadReport();
  }, [selectedProject]);

  // ----------------------------------------------------------------
  // HANDLE PROJECT SELECTION
  // ----------------------------------------------------------------
  const handleProjectClick = (project) => {
    setSelectedProject(project);
  };

  const handleBackToList = () => {
    setSelectedProject(null);
    setSelectedReport(null);
  };

  // ----------------------------------------------------------------
  // RENDERING
  // ----------------------------------------------------------------

  if (loadingProjects) {
    return <div className="p-6 text-gray-500">Loading projects...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  // ✅ Vue détail du projet (exactement comme OnlyUI)
  if (selectedProject && selectedReport) {
    const projectIssues = selectedReport.issues || [];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={handleBackToList}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to All Projects
          </button>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedProject.title}</h1>
          <p className="text-gray-600">{selectedProject.department}</p>
          <div className="flex gap-4 mt-4">
            <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
              {selectedProject.status}
            </span>
            <span className="text-sm text-gray-600">IV&V Vendor: {selectedProject.ivvVendor}</span>
          </div>
        </div>

        {/* ✅ StatCards comme OnlyUI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Scope Complete"
            value={`${selectedReport.scope.percentComplete || 0}%`}
            icon={TrendingUp}
            subtitle={`${selectedReport.scope.completedScope}/${selectedReport.scope.totalScope} deliverables`}
            color="purple"
          />
          <StatCard
            title="Funds Expended"
            value={`${((selectedReport.financial.totalPaidOut / selectedReport.financial.originalContractAmount) * 100).toFixed(0)}%`}
            icon={DollarSign}
            subtitle={formatCurrency(selectedReport.financial.totalPaidOut)}
            color="green"
          />
          <StatCard
            title="Open Issues"
            value={projectIssues.filter(i => i.status === 'Open').length}
            icon={AlertCircle}
            subtitle={`${projectIssues.length} total tracked`}
            color="orange"
          />
        </div>

        {/* ✅ Layout 2 colonnes comme OnlyUI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ScheduleTimeline report={selectedReport} />
          <FinancialSummary report={selectedReport} />
        </div>

        <ScopeSummary report={selectedReport} />

        <IssueSummary issues={projectIssues} />
      </div>
    );
  }

  // ✅ Vue liste des projets (exactement comme OnlyUI)
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">State IT Projects - IV&V Reports</h1>
        <p className="text-gray-600">
          Independent Verification and Validation reports for major state IT projects. 
          Click on any project to view detailed status, financials, and issue tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <ProjectCard
            key={project.documentId}
            project={project}
            onClick={() => handleProjectClick(project)}
            selected={selectedProject?.documentId === project.documentId}
          />
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No projects found.</p>
        </div>
      )}
    </div>
  );
};

export default PublicView;