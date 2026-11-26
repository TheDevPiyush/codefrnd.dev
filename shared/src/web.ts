/**
 * Web projects: HTML, CSS and JavaScript (or React) previewed live in the browser. They never run
 * on the lab, so "web" is a project language but not a lab language (LANGUAGE_IDS).
 */

export const WEB_TEMPLATE_IDS = ["vanilla", "react", "react-ts"] as const;
export type WebTemplateId = (typeof WEB_TEMPLATE_IDS)[number];

export interface WebTemplate {
  id: WebTemplateId;
  label: string;
  /** Always index.html: the page the preview opens. */
  entryPath: string;
  files: { path: string; content: string }[];
}

const REACT_PACKAGE = (name: string) =>
  `${JSON.stringify(
    {
      name,
      private: true,
      dependencies: { react: "^19.3.1", "react-dom": "^19.3.1" },
    },
    null,
    2,
  )}\n`;

const reactIndexHtml = (main: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My React app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/${main}"></script>
  </body>
</html>
`;

const REACT_CSS = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
}

button {
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  border-radius: 0.6rem;
  border: 1px solid #ccc;
  cursor: pointer;
}
`;

const reactMain = (app: string) => `import { createRoot } from "react-dom/client";
import App from "./${app}";
import "./index.css";

createRoot(document.getElementById("root")${app.endsWith("tsx") ? "!" : ""}).render(<App />);
`;

const reactApp = (typed: boolean) => `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState${typed ? "<number>" : ""}(0);

  return (
    <main>
      <h1>Hello, React!</h1>
      <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>
    </main>
  );
}
`;

export const WEB_TEMPLATES: Record<WebTemplateId, WebTemplate> = {
  vanilla: {
    id: "vanilla",
    label: "HTML, CSS & JS",
    entryPath: "index.html",
    files: [
      {
        path: "index.html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My page</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <h1>Hello, web!</h1>
    <button id="counter">Clicked 0 times</button>
    <script src="script.js"></script>
  </body>
</html>
`,
      },
      {
        path: "styles.css",
        content: `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 3rem auto;
  padding: 0 1rem;
}

button {
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  border-radius: 0.6rem;
  border: 1px solid #ccc;
  cursor: pointer;
}
`,
      },
      {
        path: "script.js",
        content: `const button = document.getElementById("counter");
let count = 0;

button.addEventListener("click", () => {
  count++;
  button.textContent = \`Clicked \${count} times\`;
  console.log("count is", count);
});
`,
      },
    ],
  },
  react: {
    id: "react",
    label: "React",
    entryPath: "index.html",
    files: [
      { path: "index.html", content: reactIndexHtml("main.jsx") },
      { path: "package.json", content: REACT_PACKAGE("my-react-app") },
      { path: "src/main.jsx", content: reactMain("App.jsx") },
      { path: "src/App.jsx", content: reactApp(false) },
      { path: "src/index.css", content: REACT_CSS },
    ],
  },
  "react-ts": {
    id: "react-ts",
    label: "React + TypeScript",
    entryPath: "index.html",
    files: [
      { path: "index.html", content: reactIndexHtml("main.tsx") },
      { path: "package.json", content: REACT_PACKAGE("my-react-app") },
      { path: "src/main.tsx", content: reactMain("App.tsx") },
      { path: "src/App.tsx", content: reactApp(true) },
      { path: "src/index.css", content: REACT_CSS },
    ],
  },
};

export const WEB_TEMPLATE_LIST = WEB_TEMPLATE_IDS.map((id) => WEB_TEMPLATES[id]);
