import jsPDF from 'jspdf';

export const generateSampleWaiverPDF = (): Blob => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const lineHeight = 7;
  let y = margin;

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('VOLUNTEER WAIVER AND RELEASE', pageWidth / 2, y, { align: 'center' });
  y += lineHeight * 2;

  // Subtitle
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('Kansas City Dream Center', pageWidth / 2, y, { align: 'center' });
  y += lineHeight * 3;

  // Body text
  doc.setFontSize(11);
  const bodyText = [
    'I, ________________________________ (Volunteer Name), hereby acknowledge that I am',
    'voluntarily participating in activities organized by the Kansas City Dream Center.',
    '',
    'Date of Birth: _____/_____/_________ (Volunteer Birthday)',
    '',
    'ASSUMPTION OF RISK',
    'I understand that participating in volunteer activities may involve certain risks, including but',
    'not limited to physical injury, property damage, or other unforeseen circumstances.',
    '',
    'RELEASE AND WAIVER',
    'In consideration of being permitted to participate in volunteer activities, I hereby release,',
    'waive, discharge, and hold harmless the Kansas City Dream Center, its officers, directors,',
    'employees, agents, and representatives from any and all liability, claims, demands, actions,',
    'or causes of action arising out of or related to any loss, damage, or injury that may be',
    'sustained by me during volunteer activities.',
    '',
    'MEDICAL TREATMENT',
    'I authorize the Kansas City Dream Center to provide or arrange for emergency medical',
    'treatment in the event of injury or illness during volunteer activities.',
    '',
    'PHOTO RELEASE',
    'I grant permission for photos or videos taken during volunteer activities to be used for',
    'promotional purposes by the Kansas City Dream Center.',
    '',
    'AGREEMENT',
    'I have read this waiver and release form and fully understand its contents. I am aware that',
    'this is a release of liability and a contract between me and the Kansas City Dream Center.',
    '',
    'Volunteer Signature: ________________________________  Date: _____/_____/_________',
    '                                     (Signature)                                        (Signature Date)',
    '',
    'Volunteer Initials: ________',
    '                        (Initials)'
  ];

  bodyText.forEach(line => {
    if (y > pageHeight - margin * 2) {
      doc.addPage();
      y = margin;
    }
    
    if (line === 'ASSUMPTION OF RISK' || line === 'RELEASE AND WAIVER' || 
        line === 'MEDICAL TREATMENT' || line === 'PHOTO RELEASE' || line === 'AGREEMENT') {
      doc.setFont('helvetica', 'bold');
      y += lineHeight / 2;
    } else {
      doc.setFont('helvetica', 'normal');
    }
    
    if (line !== '') {
      doc.text(line, margin, y);
    }
    y += lineHeight;
  });

  // Add page 2 with additional content
  doc.addPage();
  y = margin;
  
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('EMERGENCY CONTACT INFORMATION', pageWidth / 2, y, { align: 'center' });
  y += lineHeight * 2;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const page2Text = [
    'Emergency Contact Name: _____________________________________________',
    '',
    'Relationship: _______________________________________________________',
    '',
    'Phone Number: ______________________________________________________',
    '',
    'Alternative Phone: __________________________________________________',
    '',
    'Medical Conditions/Allergies: _______________________________________',
    '',
    '____________________________________________________________________',
    '',
    '____________________________________________________________________',
    '',
    'Medications: ________________________________________________________',
    '',
    '____________________________________________________________________',
    '',
    'Insurance Provider: _________________________________________________',
    '',
    'Policy Number: ______________________________________________________',
    '',
    'Additional Notes: ___________________________________________________',
    '',
    '____________________________________________________________________',
    '',
    '____________________________________________________________________'
  ];

  page2Text.forEach(line => {
    doc.text(line, margin, y);
    y += lineHeight;
  });

  return doc.output('blob');
};

export const saveGeneratedPDF = async (): Promise<File> => {
  const blob = generateSampleWaiverPDF();
  const file = new File([blob], 'sample-waiver.pdf', { type: 'application/pdf' });
  return file;
};