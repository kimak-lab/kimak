import { Slider } from "@kimak/ui-react";

export default function SliderVertical() {
  return (
    <div className="flex h-48 gap-8">
      <Slider orientation="vertical" aria-label="Bass" defaultValue={[70]} />
      <Slider orientation="vertical" aria-label="Mid" defaultValue={[50]} />
      <Slider orientation="vertical" aria-label="Treble" defaultValue={[30]} />
    </div>
  );
}
