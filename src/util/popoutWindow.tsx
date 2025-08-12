import type { RefObject } from "react";
import { create } from "zustand";

declare global {
  interface Window {
    readonly documentPictureInPicture?: {
      requestWindow: () => Promise<Window>;
    };
  }
}

type PopoutWindowState = {
  parentElementRef: RefObject<HTMLElement | null> | null;
  popoutElementRef: RefObject<HTMLElement | null> | null;
};

export const usePopoutWindowState = create<PopoutWindowState>(() => ({
  parentElementRef: null,
  popoutElementRef: null,
}));

export const isPopoutWindowOpen = (state: PopoutWindowState) => {
  return state.popoutElementRef !== null;
};

export const isElementOpenInPopoutWindow =
  (elementRef: RefObject<HTMLElement | null>) => (state: PopoutWindowState) => {
    return state.popoutElementRef?.current === elementRef.current;
  };

let popoutWindow: Window | null = null;

// Utility functions for managing popout windows

export enum PopoutWindowMethod {
  DocumentPictureInPicture,
  WindowOpen,
}

export async function openElementInPopoutWindow({
  parentElementRef,
  popoutElementRef,
  preferredMethod = PopoutWindowMethod.DocumentPictureInPicture,
}: {
  parentElementRef?: RefObject<HTMLElement | null>;
  popoutElementRef: RefObject<HTMLElement | null>;
  preferredMethod?: PopoutWindowMethod;
}) {
  if (popoutElementRef.current === null) {
    console.warn("Element ref is not set");
    return;
  }

  try {
    // Ensure proper teardown of the previous popout window
    if (isPopoutWindowOpen(usePopoutWindowState.getState())) {
      closePopoutWindow();
    }

    if (
      preferredMethod === PopoutWindowMethod.DocumentPictureInPicture &&
      isDocumentPictureInPictureEnabled()
    ) {
      popoutWindow =
        (await window.documentPictureInPicture?.requestWindow()) ?? null;
    } else {
      popoutWindow = window.open("", "", "width=600,height=400");
    }

    if (!popoutWindow) {
      throw new Error("Failed to open popout window");
    }

    popoutWindow.document.title = window.document.title;

    popoutWindow.document.body.style.backgroundColor = "hsl(0, 0%, 92%)";

    Array.from(document.styleSheets).forEach((styleSheet) => {
      try {
        const rules = styleSheet.cssRules;
        if (rules) {
          Array.from(rules).forEach((rule) => {
            const style = document.createElement("style");
            style.textContent = rule.cssText;
            popoutWindow?.document.head.appendChild(style);
          });
        }
      } catch {
        // Fallback if we can't access styleSheet.cssRules due to CORS
        try {
          if (styleSheet.href) {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = styleSheet.href;
            popoutWindow?.document.head.appendChild(link);
          }
        } catch (error) {
          console.warn("Could not copy stylesheet");
        }
      }
    });

    popoutWindow.document.body.appendChild(popoutElementRef.current);

    popoutWindow.addEventListener("pagehide", closePopoutWindow);
    window.addEventListener("pagehide", closePopoutWindow);

    usePopoutWindowState.setState({
      parentElementRef: parentElementRef ?? null,
      popoutElementRef,
    });
  } catch (error) {
    console.error(error);
  }
}

export function closePopoutWindow() {
  const { parentElementRef, popoutElementRef } =
    usePopoutWindowState.getState();

  try {
    if (!popoutWindow || !isPopoutWindowOpen(usePopoutWindowState.getState())) {
      console.warn("Popout window is not open");
      return;
    } else if (!popoutElementRef?.current) {
      console.warn("Popout element ref is not set");
      return;
    }

    parentElementRef?.current?.appendChild(popoutElementRef.current);

    popoutWindow.removeEventListener("pagehide", closePopoutWindow);
    window.removeEventListener("pagehide", closePopoutWindow);

    popoutWindow.close();
    popoutWindow = null;

    usePopoutWindowState.setState({
      popoutElementRef: null,
      parentElementRef: null,
    });
  } catch (error) {
    console.error(error);
  }
}

/**
 * Normally, we use Picture-in-Picture API when supported, such as in Chrome
 * or Safari. When Picture-in-Picture is not supported, such as in Firefox,
 * we fall back to using a popout window created with window.open instead.
 *
 * For the sake of this sample app, I am forcing everything to use
 * window.open for consistency, so I've commented out the PiP check below and
 * hard-coded the return value to false.
 */
function isDocumentPictureInPictureEnabled() {
  return false;

  // return (
  //   document.pictureInPictureEnabled && "documentPictureInPicture" in window
  // );
}
