import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { type ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import LocationsSheet from "./LocationsSheet";
import { StoreProvider } from "../../shared/store/StoreContext";
import { I18nProvider } from "../../shared/i18n/I18nContext";

const PERMISSION_DENIED = 1;
const DENIED_MESSAGE = /Достъпът до местоположението е отказан/;

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <StoreProvider>{children}</StoreProvider>
    </I18nProvider>
  );
}

function renderSheet(open: boolean) {
  const sheet = (isOpen: boolean) => (
    <Wrapper>
      <LocationsSheet open={isOpen} onClose={vi.fn()} refresh={vi.fn()} toast={vi.fn()} />
    </Wrapper>
  );
  const result = render(sheet(open));
  return { ...result, setOpen: (isOpen: boolean) => result.rerender(sheet(isOpen)) };
}

describe("LocationsSheet location-denied message", () => {
  it("clears the denied message when the sheet is reopened", async () => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: (_onSuccess: unknown, onError: (error: { code: number }) => void) =>
          onError({ code: PERMISSION_DENIED }),
      },
    });
    const { setOpen } = renderSheet(true);

    fireEvent.click(screen.getByText("Използвай текущото местоположение"));
    await waitFor(() => expect(screen.getByText(DENIED_MESSAGE)).toBeInTheDocument());

    setOpen(false);
    expect(screen.getByText(DENIED_MESSAGE)).toBeInTheDocument();

    setOpen(true);
    expect(screen.queryByText(DENIED_MESSAGE)).not.toBeInTheDocument();
  });
});
