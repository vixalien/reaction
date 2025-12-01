import GLib from "gi://GLib?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import Reconciler, { HostConfig } from "react-reconciler";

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

const hostConfig: HostConfig<
  typeof Gtk.Widget,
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
    child.set_parent(parentInstance);
  },

  // Create the DOMElement, but attributes are set in `finalizeInitialChildren`
  createInstance(
    type,
    props,
    rootContainerInstance,
    hostContext,
    internalInstanceHandle,
  ) {
    return new type(props);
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
    child.unparent();
  },

  removeChildFromContainer(parentInstance, child) {
    child.unparent();
  },

  insertBefore(parentInstance, child, beforeChild) {
    child.insert_before(parentInstance, beforeChild);
  },

  insertInContainerBefore(parentInstance, child, beforeChild) {
    child.insert_before(parentInstance, beforeChild);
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
