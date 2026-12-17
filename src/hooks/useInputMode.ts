import { useEffect, useState } from "react";

type InputMode = "keyboard" | "mouse" | "touch";

export const useInputMode = (): InputMode => {
  const [input, setInput] = useState<InputMode>("keyboard");

  useEffect(() => {
    const keyboard = (event: KeyboardEvent): void => {
      if (
        event.key === "Tab" ||
        event.key.startsWith("Arrow") ||
        ["Home", "End", "Enter", " ", "Escape"].includes(event.key)
      ) {
        setInput("keyboard");
      }
    };
    const pointer = (event: PointerEvent): void => {
      setInput(event.pointerType === "touch" ? "touch" : "mouse");
    };

    window.addEventListener("keydown", keyboard, true);
    window.addEventListener("pointermove", pointer, true);
    window.addEventListener("pointerdown", pointer, true);

    return (): void => {
      window.removeEventListener("keydown", keyboard, true);
      window.removeEventListener("pointermove", pointer, true);
      window.removeEventListener("pointerdown", pointer, true);
    };
  }, []);

  return input;
};
