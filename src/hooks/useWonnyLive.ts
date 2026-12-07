import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "../data/lunaProfile";

export type VoiceConnectionState =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "wonny";
  text: string;
}

function downsampleTo16k(input: Float32Array, sourceRate: number): Float32Array {
  if (sourceRate === 16000) return input;
  const ratio = sourceRate / 16000;
  const newLength = Math.floor(input.length / ratio);
  const output = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const srcIdx = i * ratio;
    const low = Math.floor(srcIdx);
    const high = Math.min(low + 1, input.length - 1);
    const frac = srcIdx - low;
    output[i] = input[low] * (1 - frac) + input[high] * frac;
  }
  return output;
}

function float32ToPcm16Base64(samples: Float32Array): string {
  const buffer = new ArrayBuffer(samples.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(len / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    const int16 = view.getInt16(i * 2, true);
    float32[i] = int16 / 32768;
  }
  return float32;
}

function computeRms(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sum / Math.max(1, samples.length)) * 4.5);
}

export function useWonnyLive(language: Language) {
  const [status, setStatus] = useState<VoiceConnectionState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(false);
  const statusRef = useRef<VoiceConnectionState>("idle");
  const speakingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  // Notify live session if UI language switches mid-call
  useEffect(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "language", lang: language }));
    }
  }, [language]);

  const stopScheduledPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const cleanupResources = useCallback(() => {
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    stopScheduledPlayback();

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    }
    setAudioLevel(0);
  }, [stopScheduledPlayback]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const appendTranscript = useCallback((speaker: "user" | "wonny", chunk: string) => {
    const clean = chunk;
    if (!clean) return;
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: last.text + clean,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          speaker,
          text: clean,
        },
      ];
    });
  }, []);

  const playPcmChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const samples = base64Pcm16ToFloat32(base64Audio);
    if (samples.length === 0) return;

    const rms = computeRms(samples);
    setAudioLevel((prev) => Math.max(prev * 0.4, rms));

    const audioBuffer = ctx.createBuffer(1, samples.length, 24000);
    audioBuffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    setStatus("speaking");

    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
    }

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        speakingTimerRef.current = window.setTimeout(() => {
          if (activeSourcesRef.current.size === 0 && statusRef.current === "speaking") {
            setStatus("listening");
            setAudioLevel(0);
          }
        }, 160);
      }
    };
  }, []);

  const connect = useCallback(async () => {
    if (statusRef.current === "connecting" || statusRef.current === "listening" || statusRef.current === "speaking") {
      return;
    }

    setErrorMessage(null);
    setIsMuted(false);
    isMutedRef.current = false;
    setStatus("connecting");

    try {
      // Output context: strictly 24kHz for Gemini Live output playback
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      outputCtxRef.current = outputCtx;
      if (outputCtx.state === "suspended") {
        await outputCtx.resume();
      }

      // Attempt microphone capture (gracefully continue in text+audio mode if mic denied/unavailable)
      let mediaStream: MediaStream | null = null;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        setIsMuted(true);
        isMutedRef.current = true;
      }

      if (mediaStream) {
        streamRef.current = mediaStream;
        const inputCtx = new AudioContext({ sampleRate: 16000 });
        inputCtxRef.current = inputCtx;
        if (inputCtx.state === "suspended") {
          await inputCtx.resume();
        }
        const source = inputCtx.createMediaStreamSource(mediaStream);
        sourceNodeRef.current = source;

        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (isMutedRef.current) return;
          const ws = wsRef.current;
          if (!ws || ws.readyState !== WebSocket.OPEN) return;

          const rawChannel = event.inputBuffer.getChannelData(0);
          const downsampled = downsampleTo16k(rawChannel, inputCtx.sampleRate);

          if (statusRef.current === "listening") {
            const rms = computeRms(downsampled);
            setAudioLevel(rms);
          }

          const base64 = float32ToPcm16Base64(downsampled);
          ws.send(JSON.stringify({ type: "audio", data: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      }

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/live?lang=${language}`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          switch (msg.type) {
            case "ready":
              setStatus("listening");
              break;
            case "audio":
              if (msg.data) playPcmChunk(msg.data);
              break;
            case "inputTranscript":
              if (msg.text) appendTranscript("user", msg.text);
              break;
            case "outputTranscript":
              if (msg.text) appendTranscript("wonny", msg.text);
              break;
            case "interrupted":
              stopScheduledPlayback();
              setStatus("listening");
              setAudioLevel(0);
              break;
            case "error":
              setErrorMessage(msg.message ?? "Live connection error.");
              setStatus("error");
              cleanupResources();
              break;
            case "closed":
              if (statusRef.current !== "error") {
                setStatus("idle");
              }
              cleanupResources();
              break;
            default:
              break;
          }
        } catch {
          // Ignore invalid JSON frames
        }
      };

      ws.onerror = () => {
        setErrorMessage("WebSocket connection failed.");
        setStatus("error");
        cleanupResources();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          if (statusRef.current !== "error") {
            setStatus("idle");
          }
          cleanupResources();
        }
      };
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not start voice session.");
      setStatus("error");
      cleanupResources();
    }
  }, [appendTranscript, cleanupResources, language, playPcmChunk, stopScheduledPlayback]);

  const disconnect = useCallback(() => {
    cleanupResources();
    setStatus("idle");
    setErrorMessage(null);
  }, [cleanupResources]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) setAudioLevel(0);
      return next;
    });
  }, []);

  const sendText = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        await connect();
        // Wait briefly for WebSocket open + ready
        await new Promise<void>((resolve) => {
          const check = () => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
              resolve();
            } else if (statusRef.current === "error" || statusRef.current === "idle") {
              resolve();
            } else {
              window.setTimeout(check, 80);
            }
          };
          check();
        });
      }

      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        appendTranscript("user", trimmed);
        ws.send(JSON.stringify({ type: "text", text: trimmed }));
      }
    },
    [appendTranscript, connect]
  );

  return {
    status,
    isMuted,
    errorMessage,
    transcript,
    audioLevel,
    connect,
    disconnect,
    toggleMute,
    sendText,
  };
}
