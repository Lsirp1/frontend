//  src/views/AdminView.jsx
import React, { useEffect, useState } from "react";
import API from "../apis";
import {
  normalizeProject,
  normalizeReport,
  unwrap,
} from "../utils/normalize";
import ProjectCard from "../components/common/ProjectCard";
import StatCard from "../components/common/StatCard";
import ScheduleTimeline from "../components/charts/ScheduleTimeline";
import FinancialSummary from "../components/charts/FinancialSummary";
import ScopeTracker from "../components/charts/ScopeTracker";
import IssueTable from "../components/issues/IssueTable";
import ReportExportButtons from "../components/ReportExportButtons";
import { Edit, Trash2, Plus, AlertCircle, DollarSign, TrendingUp, Users, FileText} from "lucide-react";

// Temporary compatibility wrappers
const normalizeProjectEntity = (raw) => normalizeProject(raw);
const normalizeReportEntity = (raw) => normalizeReport(raw);

const normalizeProjectWithReport = (project, report) => {
  return {
    ...project,
    _report: report || null,
    completedScope: report?.scope?.completedScope ?? 0,
    totalScope: report?.scope?.totalScope ?? 0,
    totalPaidOut: report?.financial?.totalPaidOut ?? 0,
    originalContractAmount: report?.financial?.originalContractAmount ?? 0,
    ivvVendor: report?.vendor?.name ?? "—",
    lastUpdated: report?.reportMonth ?? null,
  };
};




 const AdminView = () => {
   const [projects, setProjects] = useState([]);  //raw projects
   const [projectReports, setProjectReports] = useState({});  //{ projectId: normalizeReport }
   const [selectedProject, setSelectedProject] = useState(null);  //projectId
   const [selectedReport, setSelectedReport] = useState(null); // normalized report

   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   //------------------------------------------------------------
    //Fetch Projects + Latest Locked Reports
    //------------------------------------------------------------
   useEffect(() => {
     const loadData = async () => {
       setLoading(true);
       setError(null);
       try {
          //1. Fetch all projects
         const projRes = await API.get("/projects?populate=*");
         const rawProjects = projRes.data?.data || [];

         const normalizedProjects = rawProjects.map(normalizeProjectEntity);
         setProjects(normalizedProjects);

          //2. For each project, fetch its latest locked report
         const reportsMap = {};

         for (const p of normalizedProjects) {
           const repRes = await API.get(
             `/reports?filters[project][id][$eq]=${p.id}&filters[locked][$eq]=true&sort=report_month:desc&populate=*`
           );

           const rawReports = repRes.data?.data || [];
           if (rawReports.length > 0) {
             const latest = normalizeReportEntity(rawReports[0]);
             reportsMap[p.id] = latest;
           } else {
             reportsMap[p.id] = null;
           }
         }

         setProjectReports(reportsMap);
       } catch (err) {
         console.error("AdminView API error:", err);
         setError("Failed to load admin dashboard data from Strapi.");
       } finally {
         setLoading(false);
       }
     };

     loadData();
   }, []);

    //Selected project data
   const normalizedSelectedProject = selectedProject
     ? normalizeProjectWithReport(
         projects.find((p) => p.id === selectedProject),
         projectReports[selectedProject]
       )
     : null;

   const issuesForProject = selectedReport?._issues || [];

  //  ------------------------------------------------------------
    //Render loading / errors
    //------------------------------------------------------------
   if (loading) {
     return (
       <div className="p-6">
         <p>Loading Admin Dashboard...</p>
       </div>
     );
   }

   if (error) {
     return (
       <div className="p-6 text-red-600">
         <p>{error}</p>
       </div>
     );
   }

   // ------------------------------------------------------------
    //Render ALL PROJECTS LIST (root view)
    //------------------------------------------------------------
   if (!selectedProject) {
     return (
       <div className="space-y-6 p-6">

         {/* Header */}
         <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
           <div className="flex justify-between items-center">
             <div>
               <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
               <p className="text-gray-600">Manage all ETS IV&V reports and projects.</p>
             </div>

             <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
               <Plus className="w-4 h-4" />
               Create New Project
             </button>
           </div>
         </div>

         {/* Stats */}
         <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           <StatCard
             title="Total Projects"
             value={projects.length}
             icon={AlertCircle}
             subtitle="All active"
             color="blue"
           />
           <StatCard
             title="Reports Submitted"
             value={Object.values(projectReports).filter((r) => r !== null).length}
             icon={FileText}
             subtitle="Latest locked reports"
             color="green"
           />
           <StatCard
             title="Vendors"
             value="—"
             icon={Users}
             subtitle="Managed via Strapi"
             color="orange"
           />
           <StatCard
             title="Total Issues"
             value={Object.values(projectReports)
               .flatMap((r) => (r?._issues ? r._issues : []))
               .length}
             icon={AlertCircle}
             subtitle="Across all projects"
             color="red"
           />
         </div>

         {/* Projects Table */}
         <div className="bg-white rounded-lg shadow border border-gray-200">
           <div className="p-6 border-b border-gray-200">
             <h2 className="text-xl font-bold">All Projects</h2>
           </div>

           <div className="overflow-x-auto">
             <table className="w-full">
               <thead className="bg-gray-50">
                 <tr>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                 </tr>
               </thead>

               <tbody className="bg-white divide-y divide-gray-200">
                 {projects.map((proj) => {
                   const rep = projectReports[proj.id];
                   return (
                     <tr key={proj.id} className="hover:bg-gray-50">
                       <td className="px-6 py-4">
                         <button
                           onClick={() => {
                             setSelectedProject(proj.id);
                             setSelectedReport(rep);
                           }}
                           className="text-blue-600 hover:text-blue-800 font-medium text-left"
                         >
                           {proj.title || proj.name || `Project #${proj.id}`}
                         </button>
                       </td>

                       <td className="px-6 py-4 text-sm text-gray-900">{proj.department || "—"}</td>

                       <td className="px-6 py-4 text-sm">
                         {rep?.vendor?.username || rep?.vendor?.fullName || "—"}
                       </td>

                       <td className="px-6 py-4">
                         <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                           {proj.project_status || "Active"}
                         </span>
                       </td>

                       <td className="px-6 py-4 flex gap-2">
                         <button className="text-blue-600 hover:text-blue-800">
                           <Edit className="w-4 h-4" />
                         </button>

                         <button className="text-red-600 hover:text-red-800">
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </td>
                     </tr>
                   );
                 })}
               </tbody>

             </table>
           </div>
         </div>
       </div>
     );
   }

   // ------------------------------------------------------------
    //RENDER SELECTED PROJECT DASHBOARD
    //------------------------------------------------------------
   const project = normalizedSelectedProject;
   const report = project?._report;

   return (
     <div className="space-y-6 p-6">
       {/* BACK BUTTON */}
       <button
         onClick={() => {
           setSelectedProject(null);
           setSelectedReport(null);
         }}
         className="text-blue-600 hover:text-blue-800 font-medium"
       >
         ← Back to All Projects
       </button>

       {/* HEADER */}
       <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
         <h1 className="text-3xl font-bold text-gray-900 mb-4">{project.title}</h1>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
           <div>
             <p className="text-gray-600">Department</p>
             <p className="font-semibold">{project.department}</p>
           </div>

           <div>
             <p className="text-gray-600">Status</p>
             <p className="font-semibold">{project.status}</p>
           </div>

           <div>
             <p className="text-gray-600">IV&V Vendor</p>
             <p className="font-semibold">{project.ivvVendor}</p>
           </div>

           <div>
             <p className="text-gray-600">Last Updated</p>
             <p className="font-semibold">
               {project.lastUpdated ? new Date(project.lastUpdated).toLocaleDateString() : "—"}
             </p>
           </div>
         </div>
       </div>

       {/* EXPORT BUTTONS */}
       {report && <ReportExportButtons report={report} project={project} />}

       {/* STAT CARDS */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard
           title="Scope Complete"
           value={`${Math.round((project.completedScope / project.totalScope) * 100)} percent`}
           icon={TrendingUp}
           subtitle={`${project.completedScope}/${project.totalScope} deliverables`}
           color="purple"
         />

         <StatCard
           title="Funds Expended"
           value={`${Math.round((project.totalPaidOut / project.originalContractAmount) * 100)} percent`}
           icon={DollarSign}
           subtitle={`Paid: $${project.totalPaidOut.toLocaleString()}`}
           color="green"
         />

         <StatCard
           title="Open Issues"
           value={issuesForProject.filter((i) => i.status === "Open").length}
           icon={AlertCircle}
           subtitle={`${issuesForProject.length} total`}
           color="orange"
         />
       </div>

       {/* TIMELINE + FINANCIAL */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <ScheduleTimeline schedule={report?.schedule}/>
         <FinancialSummary financial={report?.financial} />
       </div>

       {/* SCOPE TRACKER */}
       <ScopeTracker project={project} />

       {/* ISSUES TABLE */}
       <IssueTable issues={issuesForProject} />
     </div>
   );
 };

 export default AdminView;
