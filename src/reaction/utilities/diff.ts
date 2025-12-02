import GObject from "gi://GObject?version=2.0";
import { Props, Listener } from "../types.js";
import { setMetadataFromProps } from "./metadata.js";

const INTERNAL_PROP_NAMES = ["childType", "ref", "key"];

// turn into kebab-case
export const getEventName = (event: string) =>
  event
    .substring(2)
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase()
    .replace(/^-/, "")
    .replace(/:-/, "::");
const isEvent = (key: string) => key.startsWith("on");
const isProperty = (key: string) =>
  key !== "children" && !isEvent(key) && !INTERNAL_PROP_NAMES.includes(key);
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
      widget[name] = undefined;
    });

  // Set new or changed properties
  Object.keys(next)
    .filter(isProperty)
    .filter(isNew(prev, next))
    .forEach((name) => {
      widget[name] = next[name];
    });

  // Add event listeners
  Object.keys(next)
    .filter(isEvent)
    .filter(isNew(prev, next))
    .forEach((name) => {
      const eventType = getEventName(name);
      widget.connect(eventType, next[name] as Listener);
    });

  // TODO: this unconditionally happens on each rerender, maybe we can optimise it
  setMetadataFromProps(widget, next);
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
