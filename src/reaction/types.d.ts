import { Ref } from "react";

export type Props = Record<string, unknown>;
export type Listener = (...args: any[]) => any;

export interface ReactionMetadata {
  childType?: string;
}
