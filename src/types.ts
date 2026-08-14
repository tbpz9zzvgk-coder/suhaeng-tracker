export type Assessment = {
  id: string;
  subject: string;
  title: string;
  description: string | null;
  due_date: string; // YYYY-MM-DD
  completed: boolean;
  created_at: string;
};

export type NewAssessment = {
  subject: string;
  title: string;
  description: string;
  due_date: string;
};
