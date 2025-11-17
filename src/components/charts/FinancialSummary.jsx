import React from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const FinancialSummary = ({ financial }) => {
  // Fallback for empty data
  if (!financial) {
    return (
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <p className="text-gray-600">No financial data available.</p>
      </div>
    );
  }

  // Safe values
  const original = financial.originalContractAmount ?? 0;
  const paid = financial.totalPaidOut ?? 0;
  const remaining = Math.max(original - paid, 0);
  const percent = original ? (paid / original) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <DollarSign className="w-5 h-5 mr-2 text-green-600" />
        Financial Summary
      </h3>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Contract Amount</span>
            <span className="font-semibold">
              {formatCurrency(original)}
            </span>
          </div>

          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Total Paid Out</span>
            <span className="font-semibold text-green-600">
              {formatCurrency(paid)}
            </span>
          </div>

          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Remaining</span>
            <span className="font-semibold">
              {formatCurrency(remaining)}
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Expenditure Progress</span>
            <span className="font-semibold">
              {percent.toFixed(1)}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialSummary;
