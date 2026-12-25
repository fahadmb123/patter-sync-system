// [data] Three-step cross-device PatterSync workflow definitions

export interface WorkflowStep {
  number: string;
  icon: string;
  title: string;
  description: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    icon: 'qr_code_2',
    title: 'Pair Phone & PC',
    description:
      'Open PatterSync on Windows and link your Android phone with a 6-digit PIN or QR scan.',
  },
  {
    number: '02',
    icon: 'mic',
    title: 'Speak Malayalam',
    description:
      'Tap the floating glass mic button on Android to capture natural spoken Malayalam in real time.',
  },
  {
    number: '03',
    icon: 'content_paste',
    title: 'Paste Anywhere',
    description:
      'Copy standard Unicode or legacy ML-TT Karthika straight into Word 2007, browsers, or email.',
  },
];
