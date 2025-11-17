// ETS/frontend/src/components/charts/ScopeTracker.jsx

import React from "react";
import { TrendingUp } from "lucide-react";

const ScopeTracker = ({ project }) => {
  if (!project) {
    return (
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <p className="text-gray-600">No scope data available.</p>
      </div>
    );
  }

  const totalScope = project.totalScope ?? 0;
  const completedScope = project.completedScope ?? 0;

  const percentComplete = totalScope
    ? Math.round((completedScope / totalScope) * 100)
    : 0;

  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
        Scope Completion
      </h3>

      <div className="space-y-3">
        <p className="text-3xl font-bold text-purple-600">
          {percentComplete}%
        </p>

        <p className="text-sm text-gray-600">
          {completedScope} of {totalScope} deliverables completed
        </p>

        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-purple-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${percentComplete}%` }}
          />
        </div>

        {project.scopeNotes && (
          <div className="mt-4 p-3 bg-gray-50 rounded">
            <p className="text-sm text-gray-700">{project.scopeNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScopeTracker;
