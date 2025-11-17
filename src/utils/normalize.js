// src/utils/normalize.js

// Petit helper générique pour déballer { id, attributes }
// src/utils/normalize.js

// Helper générique pour déballer { id, documentId, attributes }
export function unwrap(item) {
  if (!item) return null;
  if (item.attributes) {
    return { 
      id: item.id, 
      documentId: item.documentId, // AJOUTER CETTE LIGNE pour Strapi v5
      ...item.attributes 
    };
  }
  return item;
}

/**
 * PROJECT
 * Strapi: Project
 *  - title
 *  - slug
 *  - project_status
 *  - description
 *  - agency
 *  - vendor (relation Vendor)
 */
export function normalizeProject(raw) {
  const p = unwrap(raw);
  if (!p) return null;

  let vendor = p.vendor;
  if (vendor && vendor.data) {
    vendor = unwrap(vendor.data);
  }

  return {
    id: p.id,                // ID Strapi (SQL)
    slug: p.slug,            // UID qu’on va utiliser pour les filtres
    title: p.title,
    description: p.description,
    agency: p.agency,
    status: p.project_status,
    vendor,                  // { id, name, contact_email, ... } ou null
  };
}

/**
 * FINANCIAL_STATUS
 *  - original_award_amount
 *  - total_paid_to_date
 *  - flag_over_budget
 *  - notes
 */
export function normalizeFinancialStatus(raw) {
  const f = unwrap(raw);
  if (!f) return null;

  return {
    originalAwardAmount: f.original_award_amount ?? 0,
    totalPaidToDate: f.total_paid_to_date ?? 0,
    flagOverBudget: !!f.flag_over_budget,
    notes: f.notes || "",
  };
}

/**
 * SCOPE_STATUS
 *  - deliverables_completed
 *  - deliverables_commited
 *  - percent_complete
 *  - notes
 */
export function normalizeScopeStatus(raw) {
  const s = unwrap(raw);
  if (!s) return null;

  const totalScope = s.deliverables_commited ?? 0;
  const completedScope = s.deliverables_completed ?? 0;
  const percentComplete =
    s.percent_complete ??
    (totalScope ? (completedScope / totalScope) * 100 : 0);

  return {
    totalScope,
    completedScope,
    percentComplete,
    notes: s.notes || "",
  };
}

/**
 * SCHEDULE_STATUS
 *  - baseline_start / baseline_end
 *  - current_start / current_end
 *  - variance_days
 *  - notes
 */
export function normalizeScheduleStatus(raw) {
  const s = unwrap(raw);
  if (!s) return null;

  return {
    baselineStart: s.baseline_start || null,
    baselineEnd: s.baseline_end || null,
    currentStart: s.current_start || null,
    currentEnd: s.current_end || null,
    varianceDays: s.variance_days ?? 0,
    notes: s.notes || "",
  };
}

/**
 * ISSUE
 *  - title
 *  - description
 *  - impact
 *  - likelihood
 *  - risk_rating
 *  - date_first_raised
 *  - issue_status
 *  - Recommendation
 *  - age_days
 *  - tags (manyToMany Tag)
 */
// Dans utils/normalize.js, modifier la fonction normalizeIssue
export function normalizeIssue(raw) {
  console.log('Raw issue data:', raw); // DEBUG
  const i = unwrap(raw);
  console.log('Unwrapped issue data:', i);
  if (!i) return null;

  const tags =
    i.tags && i.tags.data ? i.tags.data.map((t) => unwrap(t)) : [];

  return {
    id: i.id,
    documentId: i.documentId, // Maintenant disponible grâce à unwrap corrigé
    title: i.title,
    description: i.description,
    impact: i.impact,
    likelihood: i.likelihood,
    riskRating: i.risk_rating,
    status: i.issue_status, // Utiliser status au lieu de issueStatus
    dateFirstRaised: i.date_first_raised,
    vendorRecommendation: i.Recommendation, // Mapper pour le modal
    ageDays: i.age_days,
    tags,
  };
}

/**
 * REPORT
 *  - report_month
 *  - summary
 *  - locked
 *  - public_slug
 *  - financial_status (1-1)
 *  - scope_status (1-1)
 *  - schedule_status (1-1)
 *  - issues (1-n)
 *  - project (n-1)
 *  - vendor (n-1 user)
 */
// utils / normalizeReport.js
//
// Normalise un report Strapi v4 pour le rendre compatible ETS C+

// Dans src/utils/normalize.js - fonction normalizeReport corrigée
// Dans src/utils/normalize.js
// Dans src/utils/normalize.js
// / Dans normalize.js - fonction normalizeReport
// Dans src/utils/normalize.js - fonction normalizeReport
// Dans utils/normalize.js
export function normalizeReport(raw) {
  if (!raw) return null;
  const documentId = raw.documentId || raw.document_id || attrs.documentId;
  
  if (!documentId) {
    console.error('❌ DocumentId missing in raw data!', raw);
  } else {
    console.log('✅ DocumentId found:', documentId);
  }

  console.log('=== NORMALIZING REPORT ===');
  console.log('Raw report:', raw);

  const attrs = raw.attributes || raw;
  const financial = attrs.financial_status || {};
  const schedule = attrs.schedule_status || {};
  const issues = attrs.issues || [];
  
  console.log('Raw issues:', issues);
  
  // Normaliser les issues correctement
  const normalizedIssues = Array.isArray(issues) ? issues.map((issue) => {
    console.log('Normalizing issue:', issue);
    
    // Si l'issue a une structure Strapi v5 avec attributes
    const issueData = issue.attributes || issue;
    
    return {
      id: issue.id,
      documentId: issue.documentId,
      title: issueData.title || 'No title',
      description: issueData.description || 'No description',
      impact: issueData.impact || 'Low',
      likelihood: issueData.likelihood || 'Low',
      riskRating: issueData.risk_rating || 1,
      vendorRecommendation: issueData.Recommendation || 'No recommendation',
      dateFirstRaised: issueData.date_first_raised || new Date().toISOString(),
      status: issueData.issue_status || 'Open',
      ageDays: issueData.age_days || 0,
    };
  }) : [];

  console.log('Normalized issues:', normalizedIssues);

  const normalized = {
    id: raw.id,
    documentId: raw.documentId,
    reportMonth: attrs.report_month,
    summary: attrs.summary || "",
    locked: attrs.locked || false,
    publicSlug: attrs.public_slug || "",

    financial: {
      id: financial.id,
      documentId: financial.documentId,
      originalContractAmount: financial.original_award_amount || 0,
      totalPaidOut: financial.total_paid_to_date || 0,
      notes: financial.notes || "",
      flagOverBudget: financial.flag_over_budget || false,
    },

    scope: {
      totalScope: schedule.deliverables_commited || 0,
      completedScope: schedule.deliverables_completed || 0,
      percentComplete: schedule.percent_complete || 0,
      notes: schedule.scope_notes || "",
    },

    schedule: {
      id: schedule.id,
      documentId: schedule.documentId,
      baselineStart: schedule.baseline_start || null,
      baselineEnd: schedule.baseline_end || null,
      currentStart: schedule.current_start || null,
      currentEnd: schedule.current_end || null,
      varianceDays: schedule.variance_days || 0,
      notes: schedule.schedule_notes || "",
    },

    issues: normalizedIssues, // Utiliser les issues normalisées

    vendor: {
      name: "Vendor Name", // À adapter selon votre structure
      email: null,
    },

    projectId: attrs.project?.id || null,
  };

  console.log('Final normalized report:', normalized);
  return normalized;
}

/**
 * Helpers dérivés pour les StatCards
 */

export function deriveScopeStats(report) {
  const scope = report?.scope;
  if (!scope) {
    return {
      totalScope: 0,
      completedScope: 0,
      percentComplete: 0,
    };
  }
  return {
    totalScope: scope.totalScope ?? 0,
    completedScope: scope.completedScope ?? 0,
    percentComplete: scope.percentComplete ?? 0,
  };
}

export function deriveFinancialStats(report) {
  const f = report?.financial;
  if (!f) {
    return {
      originalAwardAmount: 0,
      totalPaidToDate: 0,
      percentExpended: 0,
      flagOverBudget: false,
    };
  }
  const original = f.originalAwardAmount ?? 0;
  const paid = f.totalPaidToDate ?? 0;
  const percentExpended = original ? (paid / original) * 100 : 0;

  return {
    originalAwardAmount: original,
    totalPaidToDate: paid,
    percentExpended,
    flagOverBudget: f.flagOverBudget,
  };
}

export function deriveIssueStats(issues = []) {
  const total = issues.length;
  const open = issues.filter(
    (i) =>
      (i.issueStatus || "").toLowerCase() === "open" ||
      (i.issueStatus || "").toLowerCase() === "in progress"
  ).length;
  const closed = issues.filter(
    (i) => (i.issueStatus || "").toLowerCase() === "closed"
  ).length;

  return { total, open, closed };
}
