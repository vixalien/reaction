import * as __hmr__ from "./hmr-runtime.js";

if (import.meta) {
  import.meta.hot = __hmr__.createHotContext(
    // @ts-expect-error this is not typed
    $id$,
  );
}
