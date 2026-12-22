import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import tailwind from "eslint-plugin-tailwindcss";

export default [
  { ignores: [".next/**", "next-env.d.ts", "app/(payload)/admin/importMap.js"] },
  ...tailwind.configs["flat/recommended"],
  ...nextVitals,
  ...nextTypescript,
];
