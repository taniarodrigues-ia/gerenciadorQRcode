import path from "node:path";

const relative = (filenames) =>
  filenames.map((f) => `"${path.relative(process.cwd(), f)}"`).join(" ");

// Roda o ESLint e depois o Prettier só nos arquivos que estão no stage.
const config = {
  "*.{js,jsx,mjs,ts,tsx}": (filenames) => [
    `eslint --fix ${relative(filenames)}`,
    `prettier --write ${relative(filenames)}`,
  ],
  "*.{json,css,md,yml,yaml}": (filenames) =>
    `prettier --write --ignore-unknown ${relative(filenames)}`,
};

export default config;
