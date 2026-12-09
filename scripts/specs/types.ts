export const LANGS = ["c", "cpp", "csharp", "python", "javascript", "php"] as const;

export type Lang = (typeof LANGS)[number];

export type ParamType = "int" | "long" | "double" | "bool" | "string";

export type Param = { name: string; type: ParamType };

export type Spec = {
  slug: string;
  title: string;
  statement: string;
  task: string;
  examples: { input: string; output: string; note?: string }[];
  constraints: string[];
  /** Base name. The generator converts it per language (snake_case, PascalCase). */
  fn: string;
  params: Param[];
  ret: ParamType;
  /** Function body only, without the signature. */
  bodies: Record<Lang, string>;
  estimatedMs: number;
  estimatedMb: number;
  /** Short name of the technique used by the optimal solution. */
  concept: string;
};

export type LevelSpec = {
  id: string;
  name: string;
  order: number;
  blurb: string;
  exercises: Spec[];
};
