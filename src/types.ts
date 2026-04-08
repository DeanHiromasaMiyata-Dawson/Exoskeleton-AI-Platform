export interface WorkerData {
  id: string;
  name: string;
  hr: number;
  stress: number;
  risk: number;
  status: 'NORMAL' | 'CAUTION' | 'ALERT';
  fatigue: 'Low' | 'Medium' | 'High';
}