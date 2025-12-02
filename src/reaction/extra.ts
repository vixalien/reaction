import GObject from "gi://GObject?version=2.0";
import Gtk from "gi://Gtk?version=4.0";

export interface ReactionExtraProps<T extends Gtk.Widget> {
  appendChild?(parentInstance: T, child: Gtk.Widget): void;
  insertBefore?(
    parentInstance: T,
    child: Gtk.Widget,
    before: Gtk.Widget | null,
  ): void;
  removeChild?(parentInstance: T, child: Gtk.Widget): void;
}

export const extraMap = new Map<GObject.GType, ReactionExtraProps<Gtk.Widget>>([
  [
    Gtk.Window.$gtype,
    {
      appendChild: (parentInstance: Gtk.Window, child: Gtk.Widget) => {
        console.log("appending child", parentInstance, child);
        parentInstance.set_child(child);
      },
      removeChild: (parentInstance: Gtk.Window) => {
        console.trace("removing child");
        parentInstance.set_child(null);
      },
    },
  ],
]);
