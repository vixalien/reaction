import Gtk from "gi://Gtk?version=4.0";
import { render } from "../reaction/index.js";
import Adw from "gi://Adw?version=1";

import { useCallback, useRef } from "react";
import GLib from "gi://GLib?version=2.0";
import WebKit from "gi://WebKit?version=6.0";
import { useBinding } from "../reaction/hooks/use-binding.js";

function Browser() {
  const webviewRef = useRef<WebKit.WebView>(null);
  const entryRef = useRef<Gtk.Entry>(null);

  const progress = useBinding(webviewRef, "estimated_load_progress", 0);
  const isLoading = useBinding(webviewRef, "is_loading", false);

  const handleEntryActivate = useCallback((entry: Gtk.Entry) => {
    if (!webviewRef.current) return;

    let uri = entry.text ?? "";
    if (
      uri &&
      !(
        uri.startsWith("http://") ||
        uri.startsWith("https://") ||
        uri.startsWith("ftp://")
      )
    )
      uri = `http://${uri}`;

    webviewRef.current.load_uri(uri);
  }, []);

  return (
    <Adw.ToolbarView>
      <Gtk.Box orientation={Gtk.Orientation.VERTICAL} childType="top">
        <Adw.HeaderBar>
          <Gtk.Box childType="start" spacing={8}>
            <Gtk.Button
              iconName="go-previous-symbolic"
              onClicked={() => webviewRef.current.go_back()}
            />
            <Gtk.Button
              iconName="go-next-symbolic"
              onClicked={() => webviewRef.current.go_forward()}
            />
            <Gtk.Button
              iconName={
                isLoading ? "window-close-symbolic" : "view-refresh-symbolic"
              }
              onClicked={() =>
                isLoading
                  ? webviewRef.current.stop_loading()
                  : webviewRef.current.reload()
              }
            />
          </Gtk.Box>
          <Gtk.Entry
            childType="title"
            ref={entryRef}
            text="about:none"
            valign={Gtk.Align.CENTER}
            widthRequest={300}
            hexpand
            onActivate={handleEntryActivate}
          />
        </Adw.HeaderBar>
        <Gtk.ProgressBar
          cssClasses={["horizontal", "osd"]}
          fraction={progress === 1 ? 0 : progress}
        />
      </Gtk.Box>
      <Gtk.ScrolledWindow>
        <WebKit.WebView
          vexpand
          ref={webviewRef}
          onLoadChanged={(
            webkit: WebKit.WebView,
            load_event: WebKit.LoadEvent,
          ) => {
            if (load_event === WebKit.LoadEvent.FINISHED) {
              entryRef.current.text = webkit.get_uri();
            }
          }}
        />
      </Gtk.ScrolledWindow>
    </Adw.ToolbarView>
  );
}

// boilerplate

Adw.init();

const window = new Adw.Window({
  defaultWidth: 800,
  defaultHeight: 600,
});

window.connect("close-request", () => {
  loop.quit();
});

render(<Browser />, window);

window.show();

const loop = GLib.MainLoop.new(null, false);
loop.run();
