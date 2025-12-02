import Gio from "gi://Gio?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { render } from "../reaction/index.js";
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <Gtk.Box>
      <Gtk.Button onClicked={() => setCount(count + 1)}>+</Gtk.Button>
      <Gtk.Label label={count.toString()} />
      <Gtk.Button onClicked={() => setCount(count - 1)}>-</Gtk.Button>
    </Gtk.Box>
  );
}

// boilerplate

const app = Gtk.Application.new(
  "com.reaction",
  Gio.ApplicationFlags.DEFAULT_FLAGS,
);

app.connect("activate", () => {
  const app_window = Gtk.ApplicationWindow.new(app);

  render(<Counter />, app_window);

  app_window.present();
  console.log("done");
});

app.run([]);
