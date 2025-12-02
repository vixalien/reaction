import Gtk from "gi://Gtk?version=4.0";
import { extraMap } from "./extra.js";
import GObject from "gi://GObject?version=2.0";

function getGtype<T extends GObject.Object>(obj: T): GObject.GType<T> {
  const klass = obj.constructor as typeof GObject.Object;
  return klass.$gtype as GObject.GType<T>;
}
