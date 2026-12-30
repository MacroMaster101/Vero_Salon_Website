import path from "node:path";

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // a full path: Turbopack runs this file from its own build folder
    [path.join(process.cwd(), "postcss-big-screens.cjs")]: {},
  },
};

export default config;
