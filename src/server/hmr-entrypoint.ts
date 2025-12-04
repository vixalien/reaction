import * as RefreshRuntime from "react-refresh";

declare global {
  var $RefreshReg$: any;
  var $RefreshSig$: any;
}

const prevRefreshReg = globalThis.$RefreshReg$;
const prevRefreshSig = globalThis.$RefreshSig$;

globalThis.$RefreshReg$ = (type, id) => {
  const fullId = id;
  RefreshRuntime.register(type, fullId);
};

globalThis.$RefreshReg$ = prevRefreshReg;
globalThis.$RefreshSig$ = prevRefreshSig;
globalThis.$RefreshSig$ = RefreshRuntime.createSignatureFunctionForTransform;
globalThis.$RefreshRuntime$ = RefreshRuntime;

globalThis.$RefreshRuntime$.injectIntoGlobalHook(globalThis);
globalThis.$RefreshReg$ = () => {};
globalThis.$RefreshSig$ = () => (type) => type;
