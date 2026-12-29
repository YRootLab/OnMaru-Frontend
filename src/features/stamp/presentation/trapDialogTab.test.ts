// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { originatedInsideOpenNativeDialog, trapDialogTab } from "./trapDialogTab";

afterEach(() => document.body.replaceChildren());

describe("trapDialogTab", () => {
  it("does not intercept key events from an open native dialog", () => {
    const nativeDialog = document.createElement("dialog");
    nativeDialog.setAttribute("open", "");
    const button = document.createElement("button");
    nativeDialog.append(button);
    document.body.append(nativeDialog);

    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    button.dispatchEvent(event);

    expect(originatedInsideOpenNativeDialog(event)).toBe(true);
  });

  it("does not classify events outside an open native dialog as dialog events", () => {
    const button = document.createElement("button");
    document.body.append(button);

    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    button.dispatchEvent(event);

    expect(originatedInsideOpenNativeDialog(event)).toBe(false);
  });

  it("wraps Shift+Tab from the first control to the last control", () => {
    const dialog = document.createElement("div");
    const first = document.createElement("button");
    const last = document.createElement("a");
    last.href = "#details";
    dialog.append(first, last);
    document.body.append(dialog);
    first.focus();

    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      shiftKey: true,
      cancelable: true,
    });
    expect(trapDialogTab(event, dialog)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);
  });

  it("wraps Tab from the last control to the first control", () => {
    const dialog = document.createElement("div");
    const first = document.createElement("button");
    const last = document.createElement("button");
    dialog.append(first, last);
    document.body.append(dialog);
    last.focus();

    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
    });
    expect(trapDialogTab(event, dialog)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);
  });

  it("returns focus to the dialog when it moved outside", () => {
    const dialog = document.createElement("div");
    const first = document.createElement("button");
    const last = document.createElement("button");
    const outside = document.createElement("button");
    dialog.append(first, last);
    document.body.append(dialog, outside);
    outside.focus();

    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
    });
    expect(trapDialogTab(event, dialog)).toBe(true);
    expect(document.activeElement).toBe(first);
  });
});
