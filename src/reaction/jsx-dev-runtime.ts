import * as React from "react/jsx-dev-runtime";
import { transformType } from "./jsx-utils.js";

export const jsxDEV: typeof React.jsxDEV = (type, ...args) => {
  const transformedType = transformType(type);
  return React.jsxDEV(transformedType, ...args);
};
