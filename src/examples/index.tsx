import Gio from "gi://Gio?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { render } from "../reaction/index.js";

const app = Gtk.Application.new(
  "com.hello.world",
  Gio.ApplicationFlags.DEFAULT_FLAGS,
);

app.connect("activate", () => {
  const app_window = Gtk.ApplicationWindow.new(app);

  render(<Gtk.Label label="Hello, World" />, app_window);

  app_window.present();
  console.log("done");
});

app.run([]);
