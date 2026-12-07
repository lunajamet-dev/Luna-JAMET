import type { VoiceConnectionState } from "../hooks/useWonnyLive";

interface VoiceVisualizerProps {
  status: VoiceConnectionState;
  audioLevel: number;
  isMuted: boolean;
}

export function VoiceVisualizer({ status, audioLevel, isMuted }: VoiceVisualizerProps) {
  const isActive = status === "listening" || status === "speaking";
  const effectiveLevel = isMuted && status === "listening" ? 0 : audioLevel;
  const outerScale = isActive ? 1 + effectiveLevel * 0.24 : 1;
  const middleScale = isActive ? 1 + effectiveLevel * 0.14 : 1;
  const innerScale = status === "speaking" ? 1 + effectiveLevel * 0.08 : 1;

  return (
    <div
      className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 select-none"
      aria-hidden="true"
    >
      {/* Outer hairline resonance ring */}
      <div
        className="absolute inset-0 rounded-full border border-[#8A6B42]/25 transition-transform duration-150 ease-out will-change-transform"
        style={{
          transform: `scale(${outerScale})`,
          opacity: isActive ? 0.45 + effectiveLevel * 0.5 : 0.35,
        }}
      />

      {/* Middle resonance ring */}
      <div
        className="absolute inset-4 rounded-full border border-[#8A6B42]/45 transition-transform duration-150 ease-out will-change-transform"
        style={{
          transform: `scale(${middleScale})`,
          opacity: isActive ? 0.65 + effectiveLevel * 0.35 : 0.45,
        }}
      />

      {/* Inner core emblem */}
      <div
        className={`relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full border transition-transform duration-150 ease-out will-change-transform ${
          status === "speaking"
            ? "bg-[#1C1917] border-[#1C1917] text-[#F7F4EE]"
            : status === "listening"
              ? "bg-[#EFEAE0] border-[#8A6B42] text-[#1C1917]"
              : "bg-[#F7F4EE] border-[#1C1917]/20 text-[#1C1917]"
        }`}
        style={{
          transform: `scale(${innerScale})`,
        }}
      >
        <span className="font-serif text-3xl sm:text-4xl italic tracking-tight">
          W
        </span>
      </div>
    </div>
  );
}
