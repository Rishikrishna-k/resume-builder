/**
 * PDF Export Utility
 * Converts the resume preview to a downloadable PDF
 */

import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Letter size in points (8.5 x 11 inches)
const PAGE_WIDTH_PT = 612;
const PAGE_HEIGHT_PT = 792;

// Margins in points (0.5 inch)
const MARGIN_PT = 36;

/**
 * Export the resume preview element to PDF
 */
export async function exportToPDF(
  elementId: string = 'resume-preview',
  filename: string = 'resume.pdf'
): Promise<void> {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  // Store original styles
  const originalTransform = element.parentElement?.style.transform;
  const originalZoom = element.parentElement?.style.zoom;
  
  try {
    // Remove any scaling for capture
    if (element.parentElement) {
      element.parentElement.style.transform = 'none';
      element.parentElement.style.zoom = '1';
    }

    // Wait for fonts to load
    await document.fonts.ready;

    // Capture the element as canvas
    const canvas = await html2canvas(element, {
      scale: 2, // Higher resolution for better quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      // Ensure we capture the full element
      width: element.scrollWidth,
      height: element.scrollHeight,
    });

    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'letter',
    });

    // Calculate dimensions to fit on page
    const imgWidth = PAGE_WIDTH_PT - (MARGIN_PT * 2);
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // Check if we need multiple pages
    const pageHeight = PAGE_HEIGHT_PT - (MARGIN_PT * 2);
    let heightLeft = imgHeight;
    let position = MARGIN_PT;
    let pageNumber = 1;

    // Convert canvas to image data
    const imgData = canvas.toDataURL('image/png', 1.0);

    // Add first page
    pdf.addImage(imgData, 'PNG', MARGIN_PT, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Add additional pages if needed
    while (heightLeft > 0) {
      position = heightLeft - imgHeight + MARGIN_PT;
      pdf.addPage();
      pageNumber++;
      pdf.addImage(imgData, 'PNG', MARGIN_PT, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Save the PDF
    pdf.save(filename);

  } finally {
    // Restore original styles
    if (element.parentElement) {
      if (originalTransform) {
        element.parentElement.style.transform = originalTransform;
      }
      if (originalZoom) {
        element.parentElement.style.zoom = originalZoom;
      }
    }
  }
}

/**
 * Export with custom filename based on user's name
 */
export async function exportResumeAsPDF(fullName?: string): Promise<void> {
  const sanitizedName = fullName
    ? fullName.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_')
    : 'resume';
  
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `${sanitizedName}_resume_${timestamp}.pdf`;
  
  await exportToPDF('resume-preview', filename);
}

