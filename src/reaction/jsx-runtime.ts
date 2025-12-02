import * as React from "react/jsx-runtime";
import { transformType } from "./jsx-utils.js";

export const jsx: typeof React.jsx = (type, ...args) => {
  const transformedType = transformType(type);
  return React.jsx(transformedType, ...args);
};

export const jsxs: typeof React.jsxs = (type, ...args) => {
  const transformedType = transformType(type);
  return React.jsxs(transformedType, ...args);
};

export const Fragment = React.Fragment;
