// frontend/src/components/ReportExportButtons.jsx

import React from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import htmlDocx from "html-docx-js/dist/html-docx";
import { FileDown, FileText } from "lucide-react";

/**
 * Props :
 *   - report : normalized report (from Strapi)
 *   - project : normalized project
 *   - compact : boolean → version compacte pour liste
 *
 * Usage :
 *   <ReportExportButtons report={report} project={project} />
 *   <ReportExportButtons report={rep} project={project} compact={true} />
 */

const ReportExportButtons = ({ report, project, compact = false }) => {
  if (!report || !project) return null;

  const elementId = "report-export-container";

  // ------------------------------------------------------------
  // EXPORT PDF
  // ------------------------------------------------------------
  const exportPDF = async () => {
    const element = document.getElementById(elementId);
    if (!element) return alert("Report container not found.");

    const canvas = await html2canvas(element, {
      scale: 2, // meilleure résolution
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "pt", "a4");

    const imgWidth = 595.28; // largeur A4
    const pageHeight = 841.89; // hauteur A4
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);

    // gestion multi-pages
    let heightLeft = imgHeight - pageHeight;

    while (heightLeft > 0) {
      position = -pageHeight + heightLeft;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    const fileName = `${project.title.replace(/\s+/g, "_")}_Report_${report.report_month}.pdf`;
    pdf.save(fileName);
  };

  // ------------------------------------------------------------
  // EXPORT WORD (.docx)
  // ------------------------------------------------------------
  const exportWord = () => {
    const element = document.getElementById(elementId);
    if (!element) return alert("Report container not found.");

    const htmlContent = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Report Export</title>
        </head>
        <body>
          ${element.innerHTML}
        </body>
      </html>
    `;

    const blob = htmlDocx.asBlob(htmlContent);
    const fileName = `${project.title.replace(/\s+/g, "_")}_Report_${
      report.report_month
    }.docx`;

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  };

  // ------------------------------------------------------------
  // RENDER BUTTONS
  // ------------------------------------------------------------
  if (compact) {
    return (
      <div className="flex gap-2">
        <button
          onClick={exportPDF}
          className="text-blue-600 hover:text-blue-800"
        >
          <FileDown className="w-4 h-4" />
        </button>

        <button
          onClick={exportWord}
          className="text-blue-600 hover:text-blue-800"
        >
          <FileText className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-3 my-4">
      <button
        onClick={exportPDF}
        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-black"
      >
        <FileDown className="w-4 h-4" />
        Export PDF
      </button>

      <button
        onClick={exportWord}
        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        <FileText className="w-4 h-4" />
        Export Word
      </button>
    </div>
  );
};

export default ReportExportButtons;
