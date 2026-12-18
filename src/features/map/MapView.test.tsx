import { render, screen, fireEvent } from "@testing-library/react";
import { type ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import L from "leaflet";
import MapView from "./MapView";
import { StoreProvider } from "../../shared/store/StoreContext";
import { I18nProvider } from "../../shared/i18n/I18nContext";
import type { RadarFrame } from "../../shared/types";

const SCRUBBER_LABEL = "Превърти радарните кадри";
const FRAME_STEP_SECONDS = 600;
const FIRST_FRAME_TIME = 1_700_000_000;

const buildFrames = (count: number): RadarFrame[] =>
  Array.from({ length: count }, (_, index) => ({
    time: FIRST_FRAME_TIME + index * FRAME_STEP_SECONDS,
    path: `/frame-${index}`,
  }));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <StoreProvider>{children}</StoreProvider>
    </I18nProvider>
  );
}

function renderMap(frames: RadarFrame[], baseTime: number) {
  const map = (framesProp: RadarFrame[], baseTimeProp: number) => (
    <Wrapper>
      <MapView
        active={null}
        radiusKm={10}
        radiusColor="#e53935"
        level="safe"
        cell={null}
        otherCells={[]}
        frames={framesProp}
        host="https://tiles.example"
        baseTime={baseTimeProp}
        fitToken={0}
      />
    </Wrapper>
  );
  const result = render(map(frames, baseTime));
  return {
    ...result,
    updateFrames: (nextFrames: RadarFrame[], nextBaseTime: number) =>
      result.rerender(map(nextFrames, nextBaseTime)),
  };
}

const scrubber = () => screen.getByLabelText(SCRUBBER_LABEL) as HTMLInputElement;

describe("MapView frame selection", () => {
  it("selects the latest observed frame when frames load", () => {
    const frames = buildFrames(5);
    renderMap(frames, frames[2].time);

    expect(scrubber().value).toBe("2");
  });

  it("jumps back to the latest observed frame when new frames arrive", () => {
    const firstFrames = buildFrames(5);
    const { updateFrames } = renderMap(firstFrames, firstFrames[2].time);
    fireEvent.change(scrubber(), { target: { value: "0" } });
    expect(scrubber().value).toBe("0");

    const nextFrames = buildFrames(6);
    updateFrames(nextFrames, nextFrames[3].time);

    expect(scrubber().value).toBe("3");
  });

  it("keeps the selected frame when a re-render passes the same frames", () => {
    const frames = buildFrames(5);
    const { updateFrames } = renderMap(frames, frames[2].time);
    fireEvent.change(scrubber(), { target: { value: "4" } });

    updateFrames(frames, frames[2].time);

    expect(scrubber().value).toBe("4");
  });
});

describe("MapView basemap", () => {
  it("loads Esri Light Gray base and reference tiles capped at their native zoom", () => {
    const tileLayerSpy = vi.spyOn(L, "tileLayer");
    renderMap(buildFrames(1), FIRST_FRAME_TIME);

    const esriCalls = tileLayerSpy.mock.calls.filter(([url]) => url.includes("server.arcgisonline.com"));
    tileLayerSpy.mockRestore();

    expect(esriCalls.map(([url]) => url)).toEqual([
      expect.stringContaining("World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"),
      expect.stringContaining("World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"),
    ]);
    esriCalls.forEach(([, options]) => expect(options?.maxNativeZoom).toBe(16));
  });
});
