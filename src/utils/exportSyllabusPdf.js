import { jsPDF } from "jspdf";

function safeFilename(subject) {
  return (
    String(subject || "LifeOS_Study_Plan")
      .trim()
      .replace(/[^a-z0-9]+/gi, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 48) || "Study_Plan"
  );
}

function drawMiniBrandMark(doc, x, y, size) {
  // Rounded purple square app icon style
  doc.setFillColor(124, 58, 237); // #7c3aed
  doc.roundedRect(x, y, size, size, size * 0.22, size * 0.22, "F");

  const s = size / 100;
  // L base
  doc.setDrawColor(235, 229, 252);
  doc.setLineWidth(13.5 * s);
  doc.setLineCap("round");
  doc.setLineJoin("round");
  doc.line(x + 25 * s, y + 50 * s, x + 25 * s, y + 77 * s);
  doc.line(x + 25 * s, y + 77 * s, x + 76 * s, y + 77 * s);

  // Upper white detour loop (simplified smooth arcs via lines)
  doc.setDrawColor(255, 255, 255);
  doc.line(x + 25 * s, y + 20 * s, x + 46 * s, y + 20 * s);
  doc.line(x + 46 * s, y + 20 * s, x + 56 * s, y + 27 * s);
  doc.line(x + 56 * s, y + 27 * s, x + 58 * s, y + 35 * s);
  doc.line(x + 58 * s, y + 35 * s, x + 56 * s, y + 43 * s);
  doc.line(x + 56 * s, y + 43 * s, x + 46 * s, y + 50 * s);
  doc.line(x + 46 * s, y + 50 * s, x + 25 * s, y + 50 * s);

  // Orange priority dot
  doc.setFillColor(224, 138, 11); // #e08a0b
  doc.circle(x + 25 * s, y + 35 * s, 6.8 * s, "F");

  // Green goal dot
  doc.setFillColor(16, 163, 127); // #10a37f
  doc.circle(x + 76 * s, y + 77 * s, 10 * s, "F");
}

function phaseRgb(tone) {
  if (tone === "goal") return [16, 163, 127]; // #10a37f
  if (tone === "priority") return [224, 138, 11]; // #e08a0b
  return [124, 58, 237]; // #7c3aed
}

/**
 * Generates and downloads a clean, branded LifeOS Syllabus Study Plan PDF.
 */
export function exportSyllabusPlanToPdf(plan) {
  if (!plan || !plan.days || plan.days.length === 0) {
    throw new Error("Generate a study plan before exporting a PDF.");
  }

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  const footerSpace = 44;

  const drawPageBackground = () => {
    doc.setFillColor(245, 246, 250); // #f5f6fa
    doc.rect(0, 0, pageWidth, pageHeight, "F");
  };

  drawPageBackground();

  // Header brand bar
  let y = 38;
  drawMiniBrandMark(doc, margin, y, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(18, 24, 40); // #121828
  doc.text("LifeOS", margin + 39, y + 17);
  const wLife = doc.getTextWidth("LifeOS");
  doc.setTextColor(124, 58, 237);
  doc.text(".", margin + 39 + wLife, y + 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(89, 96, 117); // #596075
  doc.text("Your life. In context.  ·  Syllabus Study Plan", margin + 39, y + 29);

  // Date generated on right
  const genDate = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  doc.setFontSize(9);
  doc.setTextColor(89, 96, 117);
  doc.text(`Generated ${genDate}`, pageWidth - margin, y + 17, { align: "right" });

  y += 50;

  // Title banner card
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(228, 227, 240); // #e4e3f0
  doc.setLineWidth(1);
  doc.roundedRect(margin, y, contentWidth, 84, 12, 12, "FD");

  // Subtle purple left accent stripe
  doc.setFillColor(124, 58, 237);
  doc.roundedRect(margin, y, 5, 84, 3, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(124, 58, 237);
  doc.text("PERSONALIZED STUDY PLAN", margin + 20, y + 22);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(18, 24, 40);
  const titleLines = doc.splitTextToSize(plan.subject, contentWidth - 230);
  doc.text(titleLines[0], margin + 20, y + 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(89, 96, 117);
  doc.text(
    `${plan.unitCount} unit${plan.unitCount === 1 ? "" : "s"}  ·  ${plan.topicCount} topics  ·  ${plan.revisionDays} revision day${plan.revisionDays === 1 ? "" : "s"}`,
    margin + 20,
    y + 67
  );

  // Summary pills on right side of banner
  const stats = [
    { label: "DAYS", value: `${plan.totalDays}` },
    { label: "HRS / DAY", value: `${plan.dailyHours}h` },
    { label: "TOTAL", value: `${plan.totalHours}h` }
  ];
  let statX = pageWidth - margin - 186;
  stats.forEach((st) => {
    doc.setFillColor(245, 246, 250);
    doc.setDrawColor(228, 227, 240);
    doc.roundedRect(statX, y + 20, 56, 44, 8, 8, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(18, 24, 40);
    doc.text(st.value, statX + 28, y + 41, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(89, 96, 117);
    doc.text(st.label, statX + 28, y + 54, { align: "center" });
    statX += 62;
  });

  y += 102;

  // Render each day card
  for (const day of plan.days) {
    const wrappedItems = day.items.map((item) => {
      const lines = doc.splitTextToSize(item.title, contentWidth - 130);
      return { ...item, lines };
    });

    const itemsHeight = wrappedItems.length
      ? wrappedItems.reduce((sum, it) => sum + Math.max(18, it.lines.length * 13 + 7), 0)
      : 22;

    const tipLines = day.tip ? doc.splitTextToSize(`Tip: ${day.tip}`, contentWidth - 36) : [];
    const tipHeight = tipLines.length ? tipLines.length * 11 + 10 : 0;

    const cardHeight = 46 + itemsHeight + tipHeight + 10;

    // Add page if card doesn't fit
    if (y + cardHeight > pageHeight - footerSpace) {
      doc.addPage();
      drawPageBackground();
      y = 40;
    }

    const [r, g, b] = phaseRgb(day.tone);

    // Card box
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(228, 227, 240);
    doc.setLineWidth(0.9);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 10, 10, "FD");

    // Top bar inside card
    doc.setFillColor(r, g, b);
    doc.circle(margin + 18, y + 21, 4.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(18, 24, 40);
    doc.text(`Day ${day.dayNumber}`, margin + 30, y + 25);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(89, 96, 117);
    doc.text(`·  ${day.dateLabel}`, margin + 72, y + 25);

    // Phase pill on right
    const phaseText = day.phase.toUpperCase();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    const pillW = doc.getTextWidth(phaseText) + 14;
    doc.setFillColor(
      Math.round(r * 0.12 + 255 * 0.88),
      Math.round(g * 0.12 + 255 * 0.88),
      Math.round(b * 0.12 + 255 * 0.88)
    );
    doc.roundedRect(pageWidth - margin - 14 - pillW, y + 12, pillW, 18, 9, 9, "F");
    doc.setTextColor(r, g, b);
    doc.text(phaseText, pageWidth - margin - 14 - pillW / 2, y + 23.5, { align: "center" });

    // Divider line
    doc.setDrawColor(236, 236, 244);
    doc.setLineWidth(0.6);
    doc.line(margin + 14, y + 37, pageWidth - margin - 14, y + 37);

    // Topics with checkboxes
    let itemY = y + 53;
    if (wrappedItems.length === 0) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.setTextColor(89, 96, 117);
      doc.text("Open buffer / consolidation session", margin + 20, itemY);
      itemY += 18;
    } else {
      for (const it of wrappedItems) {
        // Checkbox square
        doc.setDrawColor(195, 196, 214);
        doc.setLineWidth(0.9);
        doc.roundedRect(margin + 16, itemY - 8.5, 9.5, 9.5, 2, 2, "S");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10.5);
        doc.setTextColor(18, 24, 40);
        doc.text(it.lines, margin + 33, itemY);

        // Minutes label right aligned
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(89, 96, 117);
        doc.text(`${it.minutes}m`, pageWidth - margin - 16, itemY, { align: "right" });

        itemY += Math.max(18, it.lines.length * 13 + 7);
      }
    }

    // Tip line at bottom of card
    if (tipLines.length) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.8);
      doc.setTextColor(105, 112, 134);
      doc.text(tipLines, margin + 16, itemY + 4);
    }

    y += cardHeight + 12;
  }

  // Footers with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(228, 227, 240);
    doc.setLineWidth(0.6);
    doc.line(margin, pageHeight - 30, pageWidth - margin, pageHeight - 30);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(115, 122, 144);
    doc.text("LifeOS Syllabus Planner — Built around your real capacity", margin, pageHeight - 16);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 16, { align: "right" });
  }

  const filename = `LifeOS_Syllabus_Plan_${safeFilename(plan.subject)}.pdf`;
  doc.save(filename);
  return filename;
}
