import GObject from "gi://GObject?version=2.0";
import { RefObject, useEffect, useState } from "react";

type NonFunctionKeys<T> = {
  [K in keyof T]: T[K] extends Function
    ? never
    : K extends Symbol
      ? never
      : K extends number
        ? never
        : K;
}[keyof T];

export function useBinding<
  T extends GObject.Object,
  Prop extends NonFunctionKeys<T>,
>(
  object: T | RefObject<T>,
  property: Prop,
  defaultValue?: T[Prop],
  converter?: undefined,
): T[Prop];
export function useBinding<
  T extends GObject.Object,
  Prop extends NonFunctionKeys<T>,
  Converter extends (value: T[Prop]) => any,
>(
  object: T | RefObject<T>,
  property: Prop,
  defaultValue: T[Prop] | undefined,
  converter: Converter,
): ReturnType<Converter>;
export function useBinding<
  T extends GObject.Object,
  Prop extends NonFunctionKeys<T>,
  Converter extends (value: T[Prop]) => any,
>(
  object: T | RefObject<T>,
  _property: Prop,
  defaultValue?: any,
  converter?: Converter,
): any {
  const property = toKebabCase(_property);

  const [result, setResult] = useState(() => {
    const value = getValue(object);
    if (!value) return defaultValue;
    const initialResult = value[property];
    return converter ? converter(initialResult) : initialResult;
  });

  // run this on initial render
  useEffect(() => {
    const value = getValue(object);

    if (!value) {
      console.error(`Object is null or undefined`);
      return;
    }

    const id = value.connect(`notify::${property}`, () => {
      setResult(value[property]);
    });

    return () => {
      value.disconnect(id);
    };
  }, []);

  return result;
}

function getValue<T extends GObject.Object>(object: T | RefObject<T>) {
  return isRef(object) ? object.current : object;
}

function isRef<T>(object: unknown): object is RefObject<T> {
  return typeof object === "object" && object !== null && "current" in object;
}

function toKebabCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "-$1")
    .replace(/_/g, "-")
    .toLowerCase();
}
