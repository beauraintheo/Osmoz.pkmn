import { fireEvent, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";

import { useInputMode } from "./useInputMode";

it("distingue le tactile, la souris et les touches de navigation", () => {
  const { result } = renderHook(useInputMode);

  expect(result.current).toBe("keyboard");

  fireEvent.pointerDown(window, { pointerType: "touch" });

  expect(result.current).toBe("touch");

  fireEvent.pointerMove(window, { pointerType: "mouse" });

  expect(result.current).toBe("mouse");

  fireEvent.keyDown(window, { key: "Shift" });

  expect(result.current).toBe("mouse");

  fireEvent.keyDown(window, { key: "Tab" });

  expect(result.current).toBe("keyboard");
});
