import "reflect-metadata";

import "./global.d.ts";

import GLib from "gi://GLib?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import type { HostConfig } from "react-reconciler";
import Reconciler from "react-reconciler";
import {
  DefaultEventPriority,
  NoEventPriority,
} from "react-reconciler/constants";
import { typeMap } from "./type-map.js";
import { Listener } from "./types.js";
import {
  appendChild,
  removeChild,
  insertBefore,
} from "./utilities/children.js";
import {
  getProperties,
  getEventListeners,
  getEventName,
  updateWidget,
} from "./utilities/diff.js";
import { setMetadataFromProps } from "./utilities/metadata.js";

const emptyObject = {};

let updatePriority: any = NoEventPriority;

const hostConfig: HostConfig<
  string,
  Record<string, unknown>,
  Gtk.Widget,
  Gtk.Widget,
  Gtk.Widget,
  Gtk.Label,
  null,
  any,
  any,
  any,
  any,
  any,
  any,
  any
> = {
  // appendChild for direct children
  appendInitialChild(parentInstance, child) {
    appendChild(parentInstance, child);
  },

  // Create the DOMElement, but attributes are set in `finalizeInitialChildren`
  createInstance(
    type,
    props,
    rootContainerInstance,
    hostContext,
    internalInstanceHandle,
  ) {
    const klass = typeMap.get(type) as unknown as typeof Gtk.Label;

    if (!klass) throw new Error(`Unknown type: ${type}`);

    const properties = getProperties(props);

    return new klass(properties as unknown as Gtk.Widget.ConstructorProps);
  },

  createTextInstance(text, rootContainerInstance, internalInstanceHandle) {
    // A TextNode instance is returned because literal strings cannot change their value later on update
    return Gtk.Label.new(text);
  },

  // Actually set the attributes and text content to the widget and check if
  finalizeInitialChildren(widget, type, props) {
    // Set the prop to the widget
    const events = getEventListeners(props);

    Object.keys(events).forEach((name) => {
      const eventType = getEventName(name);
      widget.connect(eventType, events[name] as Listener);
    });

    setMetadataFromProps(widget, props);

    return false;
  },

  // Useful only for testing
  getPublicInstance(inst) {
    return inst;
  },

  prepareForCommit() {
    // Here we might need to store the state of a Gtk.Label
    return null;
  },
  resetAfterCommit() {},

  // Calculate the updatePayload
  // prepareUpdate(wdiget, type, oldProps, newProps) {
  //   // Return a diff between the new and the old props
  //   return shallowDiff(oldProps, newProps);
  // },

  getRootHostContext(rootInstance) {
    return emptyObject;
  },
  getChildHostContext(parentHostContext, type) {
    return emptyObject;
  },

  shouldSetTextContent(type, props) {
    return false;
  },

  supportsMutation: true,

  supportsHydration: false,

  supportsPersistence: false,

  supportsMicrotasks: true,

  scheduleTimeout: (fn, delay) => {
    GLib.timeout_add(GLib.PRIORITY_DEFAULT, delay, () => {
      fn();
      return GLib.SOURCE_REMOVE;
    });
  },

  scheduleMicrotask: (fn) => {
    GLib.idle_add(GLib.PRIORITY_HIGH_IDLE, () => {
      fn();
      return GLib.SOURCE_REMOVE;
    });
  },

  removeChild(parentInstance, child) {
    removeChild(parentInstance, child);
  },

  removeChildFromContainer(parentInstance, child) {
    removeChild(parentInstance, child);
  },

  insertBefore(parentInstance, child, beforeChild) {
    insertBefore(parentInstance, child, beforeChild);
  },

  insertInContainerBefore(parentInstance, child, beforeChild) {
    insertBefore(parentInstance, child, beforeChild);
  },

  /** Mutate and remove all children from a container. */
  clearContainer(container) {
    // TODO: revisit this, maybe implement a way to fetch all the children of an item
    return;

    let child: Gtk.Widget;
    while ((child = container.get_first_child())) {
      child.unparent();
    }
  },

  appendChild(parentInstance, child) {
    appendChild(parentInstance, child);
  },

  appendChildToContainer(container, child) {
    appendChild(container, child);
  },

  detachDeletedInstance(node) {
    node.unparent();
  },

  commitUpdate(widget, type, oldProps, newProps, internalInstanceHandle) {
    updateWidget(widget, oldProps, newProps);
  },

  commitTextUpdate(textInstance, oldText, newText) {
    return;
  },

  // from https://github.com/samuelscheit/react-native-skia-list/blob/d8e38c02e44e84b5103d48958b15bbe88020e9a7/src/Util/HostConfig.ts#L212
  resolveUpdatePriority: function () {
    if (updatePriority !== NoEventPriority) {
      return updatePriority;
    }
    return DefaultEventPriority;
  },
  setCurrentUpdatePriority: function (newPriority: any) {
    updatePriority = newPriority;
  },
  getCurrentUpdatePriority: function () {
    return updatePriority;
  },

  // From https://github.com/VisualElectric/pixi-react/blob/413d1d90fc61c105d7b7e83534ad3608176bc690/src/helpers/resolveEventTimeStamp.ts
  resolveEventTimeStamp() {
    return -1.1;
  },
  resolveEventType() {
    return null;
  },
  trackSchedulerEvent() {},
};

export const render = (
  jsx: React.ReactNode,
  root: Gtk.Widget,
  callback?: () => void,
) => {
  const reconciler = Reconciler(hostConfig);
  const container = reconciler.createContainer(
    root,
    0,
    null,
    false,
    null,
    "reaction",
    console.error,
    console.error,
    console.error,
    () => {},
    null,
  );
  null;
  reconciler.updateContainer(jsx, container, null, callback);
};
