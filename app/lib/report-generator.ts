
import { jsPDF } from 'jspdf';
import { AnalysisReport } from '@/lib/types';

export const generatePDFReport = (report: AnalysisReport) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let y = margin;
  const lineHeight = 7;

  // Helper: Text Wrapping with Auto-Paging
  const addText = (text: string, x: number, fontSize: number = 10, fontStyle: string = 'normal', color: string = '#000000', align: 'left' | 'center' | 'right' = 'left') => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', fontStyle); // Changed to Helvetica (Sans-Serif)
    doc.setTextColor(color);
    
    const maxLineWidth = pageWidth - margin * 2;
    const lines = doc.splitTextToSize(text, maxLineWidth);
    
    // Check if we need a new page
    if (y + lines.length * lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }

    doc.text(lines, align === 'center' ? pageWidth / 2 : x, y, { align });
    y += lines.length * lineHeight; // Increment y by height of text block
  };

  const addLine = () => {
    if (y + 5 > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, y - 2, pageWidth - margin, y - 2);
    y += 5;
  };

  // 1. Header
  addText('LEETCODE DETECTIVE', margin, 12, 'normal', '#666666', 'center');
  addText('FORENSIC ANALYSIS REPORT', margin, 18, 'bold', '#000000', 'center');
  y += 5;
  
  // Metadata Box
  doc.setFillColor(248, 248, 248);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 25, 3, 3, 'F');
  y += 6;
  
  addText(`SUBJECT: ${report.username.toUpperCase()}`, margin + 5, 11, 'bold', '#dc2626');
  y -= 4; // Adjust since addText adds line height
  addText(`DATE: ${new Date().toLocaleString()}`, margin + 5, 9, 'normal', '#444444');
  y += 10;

  // 2. Verdict
  addText('VERDICT & CONFIDENCE', margin, 12, 'bold');
  addLine();
  addText(report.verdict.toUpperCase(), margin, 14, 'bold', '#000000');
  addText(`Confidence Score: ${report.overallScore}/100`, margin, 11, 'normal', '#333333');
  y += 8;

  // 3. Profile Overview
  addText('PROFILE OVERVIEW', margin, 12, 'bold');
  addLine();
  const stats = [
    `Total Solved: ${report.stats.totalSolved}`,
    `Difficulty Split: ${report.stats.easySolved} Easy / ${report.stats.mediumSolved} Medium / ${report.stats.hardSolved} Hard`,
    `Acceptance Rate: ${report.stats.acceptanceRate.toFixed(1)}%`,
    `Contest Rating: ${Math.round(report.contest.contestRating || 0)}`,
    `Global Rank: #${report.stats.ranking?.toLocaleString() || 'N/A'}`,
    `Contests Attended: ${report.contest.contestAttend || 0}`
  ];
  stats.forEach(s => {
    addText(s, margin + 2);
    y -= 2; // Reduce spacing for list
  });
  y += 8;

  // 4. Forensic Analysis
  addText('SCORING DIMENSIONS', margin, 12, 'bold');
  addLine();
  report.dimensions.forEach(dim => {
    addText(`${dim.name.toUpperCase()}`, margin, 10, 'bold');
    y -= 3;
    addText(`Severity: ${dim.severity.toUpperCase()} | Score: ${dim.score}%`, margin, 9, 'normal', '#555555');
    y -= 2;
    addText(dim.detail, margin, 9, 'italic', '#666666');
    y += 2;
  });
  y += 5;

  // 5. Key Findings
  if (y > pageHeight - 50) { doc.addPage(); y = margin; } // Pre-emptive break
  addText('KEY FINDINGS', margin, 12, 'bold');
  addLine();
  
  if (report.findings.length === 0) {
    addText('No significant anomalies detected.', margin);
  } else {
    report.findings.forEach(f => {
      const severityColor = f.severity === 'critical' ? '#dc2626' : (f.severity === 'suspicious' ? '#d97706' : '#222222');
      addText(`[${f.severity.toUpperCase()}] ${f.title}`, margin, 10, 'bold', severityColor);
      y -= 2;
      addText(f.description, margin + 2, 9, 'normal', '#333333');
      y += 2;
    });
  }
  y += 5;

  // 6. Recent Contests
  if (y > pageHeight - 60) { doc.addPage(); y = margin; }
  addText('RECENT CONTEST HISTORY', margin, 12, 'bold');
  addLine();
  
  // Custom Table Header
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100);
  doc.text('DATE', margin, y);
  doc.text('CONTEST', margin + 30, y);
  doc.text('SOLVED', margin + 90, y);
  doc.text('RANK', margin + 120, y);
  doc.text('RATING', margin + 150, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0);
  
  report.contest.contestParticipation.slice(0, 15).forEach((c, index) => {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin + 10;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100);
      doc.text('DATE', margin, y - 6);
      doc.text('CONTEST', margin + 30, y - 6);
      doc.text('SOLVED', margin + 90, y - 6);
      doc.text('RANK', margin + 120, y - 6);
      doc.text('RATING', margin + 150, y - 6);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0);
    }
    
    const date = new Date(c.contest.startTime * 1000).toLocaleDateString(undefined, { month: '2-digit', day: '2-digit', year: '2-digit' });
    const title = c.contest.title.length > 28 ? c.contest.title.substring(0, 25) + '...' : c.contest.title;
    
    // Background stripe
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin - 2, y - 4, pageWidth - margin * 2 + 4, 6, 'F');
    }

    doc.text(date, margin, y);
    doc.text(title, margin + 30, y);
    doc.text(`${c.problemsSolved}/${c.totalProblems}`, margin + 90, y);
    doc.text(`#${c.ranking}`, margin + 120, y);
    doc.text(Math.round(c.rating).toString(), margin + 150, y);
    
    y += 6;
  });

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${totalPages} • Generated by LeetCode Detective • Confidential`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  doc.save(`LeetCode_Report_${report.username}.pdf`);
};
