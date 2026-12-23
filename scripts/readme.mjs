import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
export function profile(f) {
  const [touch, template, academy] = [
    "heroui-native",
    "nextsolution",
    "academy",
  ].map((slug) => f.projects.find((p) => p.slug === slug));
  return `# 👋 I’m ${f.name}

I’m a ${f.role.toLowerCase()} in ${f.location}. I build .NET APIs and background workers for operations teams at ${f.experience[0].company}. I also work with TypeScript and React Native.

## 🔎 Three changes you can inspect

- [${touch.name}](${touch.proof}) — I added press feedback and [fixed the ripple position after scrolling](${touch.code}). The component measures the button when you tap it.
- [${template.name}](${template.code}) — I made Next.js and Expo optional so a team can start with just an ASP.NET API.
- [${academy.name}](${academy.code}) — I wrote the C# endpoint that gives learners the same certificate number when they download another copy as a PDF or JPEG.

Outside engineering, I use AI tools to make short videos about Ghana. I’m open to ${f.interests}.

[Email me](mailto:${f.email}) · [Portfolio](${f.url}) · [Download my CV](${f.url}${f.cv})
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  writeFileSync(
    "README.md",
    profile(JSON.parse(readFileSync("config/facts.json"))),
  );
