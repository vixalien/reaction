declare global {
  var $RefreshReg$: any;
  var $RefreshSig$: any;
  var $hmrId$: string;
  var $sourceCode$: string;
}

if (
  !globalThis.$RefreshReg$ ||
  !globalThis.$RefreshSig$ ||
  !globalThis.$RefreshRuntime$
) {
  console.warn(
    "[HMR]: React Refresh is not enabled. Please ensure that you have installed the necessary dependencies and enabled the plugin in your webpack configuration.",
  );
} else {
  var prevRefreshReg = globalThis.$RefreshReg$;
  var prevRefreshSig = globalThis.$RefreshSig$;
  globalThis.$RefreshReg$ = (type, id) => {
    globalThis.$RefreshRuntime$.register(type, $hmrId$ + id);
  };
  globalThis.$RefreshSig$ =
    globalThis.$RefreshRuntime$.createSignatureFunctionForTransform;
}

$sourceCode$;

globalThis.$RefreshReg$ = prevRefreshReg;
globalThis.$RefreshSig$ = prevRefreshSig;
import.meta.hot.accept(() => {
  globalThis.$RefreshRuntime$.performReactRefresh();
});
