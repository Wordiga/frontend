/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindFunctions: ["cn", "cva", "clsx", "twMerge"],
  tailwindStylesheet: "./src/shared/styles/globals.css",
  endOfLine: "auto",
};
