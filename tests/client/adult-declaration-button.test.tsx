// @vitest-environment jsdom
//
// The 18+ button on /account (spec 013): the text and label follow the saved state, the request
// method matches and carries nothing, a second tap while saving does nothing, and after ANY
// failure the error shows and the page is refreshed so the true state appears (a timed-out save
// may have landed).

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: navigation.refresh }) }));

import { AdultDeclarationButton } from "@/components/AdultDeclarationButton";

const URL_ = "/api/account/adult-declaration";
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  navigation.refresh.mockClear();
  fetchMock = vi.fn(async () => ({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const button = () => screen.getByRole("button");

describe("not declared", () => {
  it("shows the plain explanation and the confirm button", () => {
    render(<AdultDeclarationButton declaredOn={null} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain(
      "Some optional features are only for students who are 18 or over, such as chatting with Claude about your results. Quizzes, marking and your progress work the same either way.",
    );
    expect(status.textContent).toContain(
      "Only confirm this if you have already turned 18. We save the date you confirm, not your age or date of birth. You can remove it at any time.",
    );
    expect(button().textContent).toBe("I confirm I am 18 or over");
  });

  it("declares with a POST that carries nothing, then refreshes", async () => {
    render(<AdultDeclarationButton declaredOn={null} />);
    fireEvent.click(button());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(URL_, { method: "POST" }));
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(/did not save/)).toBeNull();
  });

  it("shows Saving… and ignores a second tap while the request runs", async () => {
    let finish!: (v: { ok: boolean }) => void;
    fetchMock.mockImplementation(() => new Promise((r) => (finish = r)));
    render(<AdultDeclarationButton declaredOn={null} />);

    fireEvent.click(button());
    await waitFor(() => expect(button().textContent).toBe("Saving…"));
    expect(button().getAttribute("aria-busy")).toBe("true");
    expect(button().getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(button());
    fireEvent.click(button());
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => finish({ ok: true }));
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalledTimes(1));
  });
});

describe("declared", () => {
  it("shows the date and the remove button, and removes with a DELETE with no extra step", async () => {
    render(<AdultDeclarationButton declaredOn="26 December 2026" />);
    expect(screen.getByRole("status").textContent).toBe(
      "You confirmed you are 18 or over on 26 December 2026.",
    );
    expect(button().textContent).toBe("Remove my confirmation");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(button());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(URL_, { method: "DELETE" }));
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalledTimes(1));
  });

  it("shows Removing… while the removal runs", async () => {
    let finish!: (v: { ok: boolean }) => void;
    fetchMock.mockImplementation(() => new Promise((r) => (finish = r)));
    render(<AdultDeclarationButton declaredOn="26 December 2026" />);
    fireEvent.click(button());
    await waitFor(() => expect(button().textContent).toBe("Removing…"));
    await act(async () => finish({ ok: true }));
  });
});

describe("a failed save", () => {
  it("shows the error and still refreshes so the true state shows (declare)", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    render(<AdultDeclarationButton declaredOn={null} />);
    fireEvent.click(button());

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not save"));
    expect(navigation.refresh).toHaveBeenCalledTimes(1);
  });

  it("treats a thrown fetch the same way", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    render(<AdultDeclarationButton declaredOn="26 December 2026" />);
    fireEvent.click(button());

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not save"));
    expect(navigation.refresh).toHaveBeenCalledTimes(1);
  });

  it("keeps the error when the write had landed and the refreshed page is now declared", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    const { rerender } = render(<AdultDeclarationButton declaredOn={null} />);
    fireEvent.click(button());
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not save"));

    // The server's re-read says the declaration did save: same component, new props.
    rerender(<AdultDeclarationButton declaredOn="26 December 2026" />);
    expect(screen.getByRole("status").textContent).toContain("You confirmed you are 18 or over on 26 December 2026.");
    expect(button().textContent).toBe("Remove my confirmation");
    expect(screen.getByRole("alert").textContent).toContain("did not save");
  });

  it("clears the error on the next tap", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 503 });
    render(<AdultDeclarationButton declaredOn={null} />);
    fireEvent.click(button());
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not save"));

    fireEvent.click(button());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe(""));
  });
});
