export const categories = ["Seminer", "Atölye", "Söyleşi", "Yarışma"] as const;
export type Category = (typeof categories)[number];

export interface CampusEvent {
  _id: string;
  owner: string;
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
}

export type EventPayload = Omit<CampusEvent, "_id" | "owner">;

export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
