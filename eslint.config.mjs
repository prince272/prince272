import core from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default [
  ...core,
  ...ts,
  {
    // Static, locally encoded srcsets and native document navigation preserve
    // browser scroll restoration, no-script links and cross-document transitions.
    rules: {
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];
