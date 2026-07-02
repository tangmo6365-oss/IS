export interface PdfAttachment {
  name: string;
  filename: string;
  url: string;
  size: string;
  uploadedAt: string;
}

export interface Finding {
  id: string;
  cat: string;
  std: string;
  clause: string;
  code: 'NC' | 'O' | 'C';
  loc: string;
  text: string;
  
  // Interactive properties for CAR/CAPA tracking
  status: 'pending' | 'progress' | 'resolved';
  responsible?: string;
  actionPlan?: string;
  dueDate?: string;
  notes?: string;
  pdfEvidence?: PdfAttachment[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  sub: string;
}

export interface AuditMetadata {
  title: string;
  subtitle: string;
  leadAuditor: string;
  dueDate: string;
  targetCompletionDays: number;
}
