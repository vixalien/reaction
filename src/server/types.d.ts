type ModuleNamespace = Record<string, any> & {
  [Symbol.toStringTag]: "Module";
};

interface ImportMetaHot {
  accept(cb: (mod: ModuleNamespace) => void): void;
  dispose(): void;
  emit(self: ModuleNamespace): boolean;
}

interface ImportMeta {
  hot: ImportMetaHot | undefined;
}
