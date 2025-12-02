import GObject from "gi://GObject?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { getMetadata } from "./utilities/metadata.js";

export interface ReactionExtraProps<T extends Gtk.Widget> {
  appendChild?(parentInstance: T, child: Gtk.Widget): void;
  insertBefore?(
    parentInstance: T,
    child: Gtk.Widget,
    before: Gtk.Widget | null,
  ): void;
  removeChild?(parentInstance: T, child: Gtk.Widget): void;
}

let builder: Gtk.Builder;

export const extraMap = new Map<GObject.GType, ReactionExtraProps<Gtk.Widget>>([
  [
    Gtk.Buildable.$gtype,
    {
      appendChild: (parentInstance: Gtk.Buildable, child: Gtk.Widget) => {
        builder ??= Gtk.Builder.new();
        const metadata = getMetadata(child);
        parentInstance.vfunc_add_child(
          builder,
          child,
          metadata.childType ?? null,
        );
      },
    },
  ],
  [
    Gtk.Window.$gtype,
    {
      appendChild: (parentInstance: Gtk.Window, child: Gtk.Widget) => {
        parentInstance.set_child(child);
      },
      removeChild: (parentInstance: Gtk.Window) => {
        parentInstance.set_child(null);
      },
    },
  ],
]);
