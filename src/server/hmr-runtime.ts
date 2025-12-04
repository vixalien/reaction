import GLib from "gi://GLib?version=2.0";
import Soup from "gi://Soup?version=3.0";

declare global {
  var __hmr__: {
    contexts: Record<string, ImportMetaHot>;
  };
}

if (!globalThis.__hmr__) {
  globalThis.__hmr__ = {
    contexts: {},
  };

  // const socketURL = "ws://localhost:8000/__hmr__";
  // const socketSession = new Soup.Session();
  // socketSession
  //   .websocket_connect_async(
  //     Soup.Message.new("HEAD", socketURL.toString()),
  //     null,
  //     null,
  //     GLib.PRIORITY_DEFAULT,
  //   )
  //   .then((socket) => {
  //     socket.connect("message", async (_, _type, event) => {
  //       const payload = JSON.parse(event.toArray().toString());

  //       switch (payload?.type) {
  //         case "reload":
  //           console.info("[HMR] Reloading...");
  //           // TODO: handle this
  //           break;
  //         case "hmr":
  //           {
  //             if (!payload.updates?.length) return;

  //             let anyAccepted = false;
  //             for (const update of payload.updates) {
  //               if (globalThis.__hmr__.contexts[update.id]) {
  //                 const accepted = globalThis.__hmr__.contexts[update.id].emit(
  //                   await import(update.url + "?=" + Date.now()),
  //                 );
  //                 if (accepted) {
  //                   console.info("[HMR] Update accepted by", update.id);
  //                 }
  //               }
  //             }

  //             if (!anyAccepted) {
  //               console.info("[HMR] Update rejected, reloading...");
  //               // TODO: handle this
  //               // maybe send an event telling to reload
  //             }
  //           }
  //           break;
  //       }
  //     });
  //   });
}

export function createHotContext(id: string): ImportMetaHot {
  let callback: undefined | ((mod: ModuleNamespace) => void);
  let disposed = false;

  const hot = {
    accept: (cb) => {
      if (disposed) {
        throw new Error("import.meta.hot.accept() called after dispose()");
      }
      if (callback) {
        throw new Error("import.meta.hot.accept() called multiple times");
      }
      callback = cb;
    },
    dispose: () => {
      disposed = true;
      callback = undefined;
    },
    emit(self: ModuleNamespace) {
      if (disposed) {
        throw new Error("import.meta.hot.emit() called after dispose()");
      }

      if (callback) {
        callback(self);
        return true;
      }

      return false;
    },
  };

  if (globalThis.__hmr__.contexts[id]) {
    globalThis.__hmr__.contexts[id].dispose();
    globalThis.__hmr__.contexts[id] = undefined;
  }
  globalThis.__hmr__.contexts[id] = hot;

  return hot;
}
