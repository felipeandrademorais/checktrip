export type Trip = {
  id: string;
  name: string;
  destination: string | null;
  start_date: string | null;
  end_date: string | null;
  owner_id: string;
  created_at: string;
};

export type TripParticipant = {
  id: string;
  trip_id: string;
  user_id: string;
  role: 'OWNER' | 'MEMBER';
  added_at: string;
};

export type ChecklistCategory = {
  id: string;
  trip_id: string;
  name: string;
  order: number;
};

export type ChecklistItem = {
  id: string;
  category_id: string;
  name: string;
  completed: boolean;
  created_by: string | null;
  created_at: string;
};

export type Template = {
  id: string;
  name: string;
};

export type TemplateCategory = {
  id: string;
  template_id: string;
  name: string;
  order: number;
};

export type TemplateItem = {
  id: string;
  template_category_id: string;
  name: string;
};
