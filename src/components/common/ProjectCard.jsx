// src/components/common/ProjectCard.jsx
import React from "react";
import { AlertCircle, FileText, TrendingUp, DollarSign } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";

/**
 * ProjectCard
 * -----------
 * Unified card for displaying a project in:
 *  - AdminView
 *  - PublicView
 *  - VendorView
 *
 * Props:
 *  - project: normalized project object
 *  - issues: list of normalized issues (optional)
 *  - onClick: callback
 *  - selected: highlight if selected
 */

const ProjectCard = ({ project, issues = [], onClick, selected }) => {
  if (!project) return null;

  // Count issues for this project
  // const projIssues = issues.filter((i) => {
  //   if (!i.project) return false;

  //   // numeric ID
  //   if (typeof i.project === "number") return i.project === project.id;

  //   // object { id, ... }
  //   return i.project.id === project.id;
  // });

  const openIssues = project.openIssues || 0;

  const closedIssues = project.closedIssues || 0 ;
  const projIssues = { length: openIssues + closedIssues };

  // Optional data
  const title = project.title || project.name || `Project #${project.id}`;
  const department = project.department || project.owner || "";
  const vendorName =
    project.vendor?.name ||
    project.vendor?.companyName ||
    project.ivvVendor ||
    "";

  const scopePercent = 
  project.totalScope && project.completedScope
    ? Math.round((project.completedScope / project.totalScope) * 100)
    : 0; // ✅ Valeur par défaut

  const budget =
    project.originalContractAmount != null
      ? project.originalContractAmount
      : null;

  return (
    <button
      className={`w-full text-left bg-white rounded-lg border p-5 shadow-sm transition 
        ${
          selected
            ? "border-blue-500 ring-2 ring-blue-200"
            : "border-gray-200 hover:shadow-md hover:border-gray-300"
        }
      `}
      onClick={onClick}
    >
      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>

      {/* Department */}
      {department && (
        <p className="text-sm text-gray-600 mt-1">{department}</p>
      )}

      {/* Vendor */}
      {vendorName && (
        <p className="text-sm text-gray-500 mt-1">
          Vendor: <span className="font-medium">{vendorName}</span>
        </p>
      )}

      {/* Divider */}
      <div className="my-3 border-t" />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 text-sm">

        {/* Issues */}
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-orange-500" />
          <div>
            <p className="font-semibold">{openIssues}</p>
            <p className="text-gray-500 text-xs">Open Issues</p>
          </div>
        </div>

        {/* Scope */}
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-purple-500" />
          <div>
            <p className="font-semibold">
              {scopePercent != null ? `${scopePercent}%` : "-"}
            </p>
            <p className="text-gray-500 text-xs">Scope</p>
          </div>
        </div>

        {/* Budget */}
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-green-600" />
          <div>
            <p className="font-semibold">
              {budget != null ? formatCurrency(budget) : "-"}
            </p>
            <p className="text-gray-500 text-xs">Budget</p>
          </div>
        </div>
      </div>

      {/* Footer: total issues */}
      <div className="mt-3 flex items-center text-xs text-gray-500">
        <FileText className="w-3 h-3 mr-1" />
        {projIssues.length} issues tracked ({closedIssues} closed)
      </div>
    </button>
  );
};

export default ProjectCard;
