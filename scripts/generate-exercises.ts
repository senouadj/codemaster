/**
 * Builds data/exercises.json from the typed level specs.
 * Run: "$FREEBUFF_BUN" run scripts/generate-exercises.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { LANGS, type Lang, type ParamType, type Spec } from "./specs/types";
import { levels } from "./specs/index";

const PASS_REQUIRED = 7;
const EXERCISES_PER_LEVEL = 10;

const cParam: Record<ParamType, string> = {
  int: "int",
  long: "long long",
  double: "double",
  bool: "bool",
  string: "const char *",
};

const cRet: Record<ParamType, string> = {
  int: "int",
  long: "long long",
  double: "double",
  bool: "bool",
  string: "char *",
};

const cppParam: Record<ParamType, string> = {
  int: "int",
  long: "long long",
  double: "double",
  bool: "bool",
  string: "const std::string &",
};

const cppRet: Record<ParamType, string> = {
  int: "int",
  long: "long long",
  double: "double",
  bool: "bool",
  string: "std::string",
};

const csParam: Record<ParamType, string> = {
  int: "int",
  long: "long",
  double: "double",
  bool: "bool",
  string: "string",
};

function snake(name: string) {
  return name.replace(/([A-Z])/g, "_$1").toLowerCase();
}

function pascal(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function indentAll(text: string, spaces: number) {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line.trim().length === 0 ? "" : pad + line))
    .join("\n");
}

function defaultValue(lang: Lang, type: ParamType) {
  switch (type) {
    case "double":
      return lang === "c" || lang === "cpp" ? "0.0" : "0.0";
    case "bool":
      return lang === "python" ? "False" : "false";
    case "string":
      return lang === "c" ? '(char *)""' : '""';
    default:
      return "0";
  }
}

function bodyFor(spec: Spec, lang: Lang, starter: boolean) {
  if (!starter) return spec.bodies[lang];

  const todo = lang === "python" ? "# TODO: write your code here" : "// TODO: write your code here";
  return `${todo}\nreturn ${defaultValue(lang, spec.ret)};`;
}

function cCode(spec: Spec, lang: Lang, body: string) {
  const params = spec.params.map((p) => `${cParam[p.type]} ${p.name}`).join(", ");
  return `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>
#include <math.h>

${cRet[spec.ret]} ${spec.fn}(${params}) {
${indentAll(body, 4)}
}
`;
}

function cppCode(spec: Spec, body: string) {
  const params = spec.params.map((p) => `${cppParam[p.type]} ${p.name}`).join(", ");
  return `#include <bits/stdc++.h>
using namespace std;

${cppRet[spec.ret]} ${spec.fn}(${params}) {
${indentAll(body, 4)}
}
`;
}

function csharpCode(spec: Spec, body: string) {
  const params = spec.params.map((p) => `${csParam[p.type]} ${p.name}`).join(", ");
  return `using System;
using System.Text;

class Program
{
    static ${csParam[spec.ret]} ${pascal(spec.fn)}(${params})
    {
${indentAll(body, 8)}
    }
}
`;
}

function pythonCode(spec: Spec, body: string) {
  const params = spec.params.map((p) => p.name).join(", ");
  return `def ${snake(spec.fn)}(${params}):
${indentAll(body, 4)}
`;
}

function javascriptCode(spec: Spec, body: string) {
  const params = spec.params.map((p) => p.name).join(", ");
  return `function ${spec.fn}(${params}) {
${indentAll(body, 2)}
}
`;
}

function phpCode(spec: Spec, body: string) {
  const params = spec.params.map((p) => `$${p.name}`).join(", ");
  return `<?php

function ${spec.fn}(${params}) {
${indentAll(body, 4)}
}
`;
}

function codeFor(spec: Spec, lang: Lang, starter: boolean) {
  const body = bodyFor(spec, lang, starter);
  switch (lang) {
    case "c":
      return cCode(spec, lang, body);
    case "cpp":
      return cppCode(spec, body);
    case "csharp":
      return csharpCode(spec, body);
    case "python":
      return pythonCode(spec, body);
    case "javascript":
      return javascriptCode(spec, body);
    case "php":
      return phpCode(spec, body);
  }
}

const languageMeta = [
  { id: "c", name: "C", monaco: "c", ext: "c" },
  { id: "cpp", name: "C++", monaco: "cpp", ext: "cpp" },
  { id: "csharp", name: "C#", monaco: "csharp", ext: "cs" },
  { id: "python", name: "Python", monaco: "python", ext: "py" },
  { id: "javascript", name: "JavaScript", monaco: "javascript", ext: "js" },
  { id: "php", name: "PHP", monaco: "php", ext: "php" },
];

function build() {
  const exercises = levels.flatMap((level) =>
    level.exercises.map((spec, index) => ({
      id: `${level.id}-${String(index + 1).padStart(2, "0")}`,
      level: level.id,
      index: index + 1,
      slug: spec.slug,
      title: spec.title,
      difficulty: level.name,
      statement: spec.statement,
      task: spec.task,
      examples: spec.examples,
      constraints: spec.constraints,
      functionName: spec.fn,
      concept: spec.concept,
      estimatedMs: spec.estimatedMs,
      estimatedMb: spec.estimatedMb,
      starter: Object.fromEntries(LANGS.map((lang) => [lang, codeFor(spec, lang, true)])),
      solution: Object.fromEntries(LANGS.map((lang) => [lang, codeFor(spec, lang, false)])),
    })),
  );

  return {
    version: 1,
    passRequired: PASS_REQUIRED,
    exercisesPerLevel: EXERCISES_PER_LEVEL,
    levels: levels.map((level) => ({
      id: level.id,
      name: level.name,
      order: level.order,
      blurb: level.blurb,
      passRequired: PASS_REQUIRED,
      exerciseCount: level.exercises.length,
    })),
    languages: languageMeta,
    exercises,
  };
}

const data = build();

if (data.exercises.length !== levels.length * EXERCISES_PER_LEVEL) {
  throw new Error(`Expected ${levels.length * EXERCISES_PER_LEVEL} exercises, got ${data.exercises.length}`);
}

const target = resolve(process.cwd(), "data/exercises.json");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`, "utf8");

console.log(
  `Wrote ${data.exercises.length} exercises in ${data.levels.length} levels to ${target}`,
);
