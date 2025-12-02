import Gtk from "gi://Gtk?version=4.0";
import { extraMap } from "./extra.js";
import GObject from "gi://GObject?version=2.0";

function getGtype<T extends GObject.Object>(obj: T): GObject.GType<T> {
  const klass = obj.constructor as typeof GObject.Object;
  return klass.$gtype as GObject.GType<T>;
}

export function appendChild(parentInstance: Gtk.Widget, child: Gtk.Widget) {
  const gtype = getGtype(parentInstance);
  for (const [type, props] of extraMap) {
    if (GObject.type_is_a(gtype, type)) {
      if (props.appendChild) {
        return props.appendChild(parentInstance, child);
      }
    }
  }

  child.set_parent(parentInstance);
}

export function insertBefore(
  parentInstance: Gtk.Widget,
  child: Gtk.Widget,
  sibling: Gtk.Widget | null,
) {
  const gtype = getGtype(parentInstance);

  // Try to use the proper insert before method
  for (const [type, props] of extraMap) {
    if (GObject.type_is_a(gtype, type)) {
      if (props.insertBefore) {
        return props.insertBefore(parentInstance, child, sibling);
      }
    }
  }

  // Otherwise, try to use the append child method
  for (const [type, props] of extraMap) {
    if (GObject.type_is_a(gtype, type)) {
      if (props.appendChild) {
        return props.appendChild(parentInstance, child);
      }
    }
  }

  console.log("reached here");

  // If all fails, insert the child before the sibling
  child.insert_before(parentInstance, sibling);
}

export function removeChild(parentInstance: Gtk.Widget, child: Gtk.Widget) {
  const gtype = getGtype(parentInstance);
  for (const [type, props] of extraMap) {
    if (GObject.type_is_a(gtype, type)) {
      if (props.removeChild) {
        return props.removeChild(parentInstance, child);
      }
    }
  }

  child.unparent();
}
