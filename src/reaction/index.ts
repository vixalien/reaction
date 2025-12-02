import GLib from "gi://GLib?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import Reconciler, { HostConfig } from "react-reconciler";
import {
  DefaultEventPriority,
  NoEventPriority,
} from "react-reconciler/constants";
import { typeMap } from "./type-map.js";
import { extraMap } from "./extra.js";
import GObject from "gi://GObject?version=2.0";
import { appendChild, insertBefore, removeChild } from "./util.js";

type Listener = (...args: any[]) => any;

function shallowDiff<T>(oldObj: T, newObj: T): string[] {
  // Return a diff between the new and the old object
  const uniqueProps = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
  const changedProps = Array.from(uniqueProps).filter(
    (propName) => oldObj[propName] !== newObj[propName],
  );

  return changedProps;
}

function isEventName(propName: string) {
  return propName.startsWith("on");
}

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
    const klass = typeMap.get(type);

    if (!klass) throw new Error(`Unknown type: ${type}`);

    return new klass();
  },

  createTextInstance(text, rootContainerInstance, internalInstanceHandle) {
    // A TextNode instance is returned because literal strings cannot change their value later on update
    return Gtk.Label.new(text);
  },

  // Actually set the attributes and text content to the domElement and check if
  // it needs focus, which will be eventually set in `commitMount`
  finalizeInitialChildren(widget, type, props) {
    // Set the prop to the widget
    Object.keys(props).forEach((propName) => {
      const propValue = props[propName];

      if (propName === "children") {
        // Do nothing for now
      } else if (isEventName(propName)) {
        const eventName = propName.slice(2).toLowerCase();
        widget.connect(eventName, propValue as Listener);
      } else {
        widget.set_property(propName, propValue);
      }
    });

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
    const updatePayload = shallowDiff(oldProps, newProps);

    updatePayload.forEach((propName) => {
      // children changes is done by the other methods like `commitTextUpdate`
      if (propName === "children") {
        return;
      }

      if (![null, undefined].includes(newProps[propName])) {
        if (isEventName(propName)) {
          const eventName = propName.slice(2).toLowerCase();
          // TODO: handle this
          // widget.disconnect()
          widget.connect(propName, newProps[propName] as Listener);
        } else {
          widget.set_property(propName, newProps[propName]);
        }
      } else {
        if (isEventName(propName)) {
          const eventName = propName.slice(2).toLowerCase();
          // TODO: handle this
          // widget.disconnect(eventName);
        } else {
          widget.set_property(propName, newProps[propName]);
        }
      }
    });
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
