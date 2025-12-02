import GObject from "gi://GObject?version=2.0";
import { typeMap } from "./type-map.js";

function isGtkWidgetClass(type: unknown): type is typeof GObject.Object {
  return typeof type === "function" && type.prototype instanceof GObject.Object;
}

export const transformType = <T>(type: T): T => {
  if (isGtkWidgetClass(type)) {
    const type_name = GObject.type_name(type.$gtype);
    if (!typeMap.has(type_name)) {
      typeMap.set(type_name, type);
    }
    return type_name as T;
  }
  return type;
};
