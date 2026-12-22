export type IdeaTag = "BUILDING NOW" | "OPEN FOR COLLAB" | "IDEA" | "DEVLOG";

export interface IdeaPost {
  id: string;
  slug: string;
  title: string;
  tag: IdeaTag;
  excerpt: string;
  content: string;
  looking_for: string[];
  status: "draft" | "published";
  likes_count: number;
  views_count: number;
  created_at: string;
}
