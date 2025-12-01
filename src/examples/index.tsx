import Gio from "gi://Gio?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { render } from "../reaction/index.js";

Gtk.init();

const app = Gtk.Application.new(
  "com.hello.world",
  Gio.ApplicationFlags.DEFAULT_FLAGS,
);

app.connect("activate", () => {
  const app_window = Gtk.ApplicationWindow.new(app);

  render(app_window, <Gtk.Label>Hello, World!</Gtk.Label>);

  app_window.present();
});

app.run([]);
