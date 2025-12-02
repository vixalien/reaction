import Gio from "gi://Gio?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
import { render } from "../reaction/index.js";
import Adw from "gi://Adw?version=1";

import { useCallback, useEffect, useRef } from "react";

function Editor() {
  const toastOverlayRef = useRef<Adw.ToastOverlay>(null);
  const textViewRef = useRef<Gtk.TextView>(null);

  // this runs after the initial render
  useEffect(() => {
    if (!textViewRef.current) return;

    textViewRef.current.buffer.text = new Array(20)
      .fill("Hello World\n")
      .join("");
  }, []);

  const showToast = useCallback((message: string) => {
    const toast = Adw.Toast.new(message);
    toastOverlayRef.current.add_toast(toast);
  }, []);

  // handle the copy button
  const handleCopy = useCallback(() => {
    const root = textViewRef.current.root;
    const display = root.get_display();
    const clipboard = display.get_clipboard();

    const text = textViewRef.current.buffer.text;

    clipboard.set(text);

    showToast("Copied to clipboard");
  }, []);

  const handleClear = useCallback(() => {
    textViewRef.current.buffer.text = "";

    showToast("Cleared");
  }, []);

  return (
    <Adw.ToastOverlay ref={toastOverlayRef}>
      <Adw.ToolbarView>
        <Adw.HeaderBar childType="top" />
        <Gtk.ScrolledWindow>
          <Gtk.TextView
            ref={textViewRef}
            cssClasses={["card"]}
            marginTop={6}
            marginBottom={6}
            marginStart={6}
            marginEnd={6}
            topMargin={6}
            bottomMargin={6}
            leftMargin={6}
            rightMargin={6}
            widthRequest={200}
            heightRequest={200}
          />
        </Gtk.ScrolledWindow>
        <Gtk.ActionBar childType="bottom">
          <Gtk.Button childType="start" label="Copy" onClicked={handleCopy} />
          <Gtk.Button childType="end" label="Clear" onClicked={handleClear} />
        </Gtk.ActionBar>
      </Adw.ToolbarView>
    </Adw.ToastOverlay>
  );
}

// boilerplate

const app = Gtk.Application.new(
  "com.reaction.adwaita",
  Gio.ApplicationFlags.DEFAULT_FLAGS,
);

app.connect("activate", () => {
  const app_window = new Adw.ApplicationWindow({
    application: app,
    title: "Editor",
    defaultHeight: 240,
    defaultWidth: 240,
  });

  render(<Editor />, app_window);

  app_window.present();
});

app.run([]);
