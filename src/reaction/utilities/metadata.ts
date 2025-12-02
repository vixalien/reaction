import GObject from "gi://GObject?version=2.0";
import { Props, ReactionMetadata } from "../types.js";

const METADATA_KEY = "rx:metadata";

export function parseMetadataFromProps(props: Props): ReactionMetadata {
  return {
    childType: props.childType as string,
  };
}

export function getMetadata(object: GObject.Object): ReactionMetadata | null {
  return (
    (Reflect.getMetadata(METADATA_KEY, object) as ReactionMetadata) ?? null
  );
}

export function setMetadata(object: GObject.Object, value: ReactionMetadata) {
  Reflect.defineMetadata(METADATA_KEY, value, object);
}

export function setMetadataFromProps(object: GObject.Object, props: Props) {
  setMetadata(object, parseMetadataFromProps(props));
}
