export type Course = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
};

export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
};
