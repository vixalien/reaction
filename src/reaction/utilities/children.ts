import GObject from "gi://GObject?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { extraMap } from "../extra.js";
import { getGtype } from "./type.js";

function _appendChildIfPossible(
  parentInstance: Gtk.Widget,
  child: Gtk.Widget,
): boolean {
  const gtype = getGtype(parentInstance);
  for (const [type, props] of extraMap) {
    if (GObject.type_is_a(gtype, type)) {
      if (props.appendChild) {
        props.appendChild(parentInstance, child);
        return true;
      }
    }
  }

  // Heuristics

  // try to set the "child" property
  if ("child" in parentInstance) {
    parentInstance.child = child;
    return true;
  }

  // try to set the "content" property
  if ("content" in parentInstance) {
    parentInstance.content = child;
    return true;
  }

  return false;
}

export function appendChild(parentInstance: Gtk.Widget, child: Gtk.Widget) {
  if (_appendChildIfPossible(parentInstance, child)) return;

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
  if (_appendChildIfPossible(parentInstance, child)) return;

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

  // Heuristics

  // try to unset the "child" property
  if ("child" in parentInstance) {
    parentInstance.child = undefined;
    return;
  }

  // try to unset the "content" property
  if ("content" in parentInstance) {
    parentInstance.content = undefined;
    return;
  }

  child.unparent();
}
