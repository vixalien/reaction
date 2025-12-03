# reaction

A reactive application framework built on top of React and GTK.

Example:

```tsx
import { render } from "@rxion/react";
import { useState } from "react";

import Gio from "gi://Gio?version=2.0";
import GLib from "gi://GLib?version=2.0";
import Gtk from "gi://Gtk?version=4.0";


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

Gtk.init();

const app_window = Gtk.ApplicationWindow.new(app);

render(<Counter />, app_window);

const loop = GLib.MainLoop.new(null, false);

app_window.connect("close-request", () => {
  loop.quit();
});

loop.run();
```

## References

- https://github.com/VisualElectric/pixi-react
- react-reconciler
- https://github.com/samuelscheit/react-native-skia-list
- https://github.com/jiayihu/react-tiny-dom
