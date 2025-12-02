import Gtk from "gi://Gtk?version=4.0";
import { extraMap } from "./extra.js";
import GObject from "gi://GObject?version=2.0";
import { Listener } from "./index.js";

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

function isEventName(propName: string) {
  return propName.startsWith("on");
}

type Props = Record<string, unknown>;

export const getEventName = (event: string) => event.substring(2).toLowerCase();
const isEvent = (key: string) => key.startsWith("on");
const isProperty = (key: string) => key !== "children" && !isEvent(key);
const isNew = (prev: Props, next: Props) => (key: string) =>
  prev[key] !== next[key];
const isGone = (prev: Props, next: Props) => (key: string) => !(key in next);

// Ref: https://pomb.us/build-your-own-react/
export function updateWidget(widget: GObject.Object, prev: Props, next: Props) {
  //Remove old or changed event listeners
  Object.keys(prev)
    .filter(isEvent)
    .filter((key) => !(key in next) || isNew(prev, next)(key))
    .forEach((name) => {
      const removed = GObject.signal_handlers_disconnect_by_func(
        widget,
        prev[name] as Listener,
      );

      if (removed === 0) {
        console.warn(`No signal handler found for ${name}`);
      }
    });

  // Remove old properties
  Object.keys(prev)
    .filter(isProperty)
    .filter(isGone(prev, next))
    .forEach((name) => {
      widget.set_property(name, undefined);
    });

  // Set new or changed properties
  Object.keys(next)
    .filter(isProperty)
    .filter(isNew(prev, next))
    .forEach((name) => {
      widget.set_property(name, next[name]);
    });

  // Add event listeners
  Object.keys(next)
    .filter(isEvent)
    .filter(isNew(prev, next))
    .forEach((name) => {
      const eventType = getEventName(name);
      widget.connect(eventType, next[name] as Listener);
    });
}

export function getProperties(props: Props) {
  return Object.keys(props)
    .filter(isProperty)
    .reduce((acc, key) => {
      acc[key] = props[key];
      return acc;
    }, {} as Props);
}

export function getEventListeners(props: Props) {
  return Object.keys(props)
    .filter(isEvent)
    .reduce((acc, key) => {
      acc[key] = props[key];
      return acc;
    }, {} as Props);
}
