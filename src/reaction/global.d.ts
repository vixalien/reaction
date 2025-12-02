import { Key, Ref } from "react";

declare global {
  namespace JSX {
    interface IntrinsicAttributes {
      childType?: string;
      ref?: Ref<any>;
      key?: Key | null | undefined;
    }
  }
}
