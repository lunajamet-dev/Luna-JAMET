import "dotenv/config";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

// Dedicated module-scope Live API client configured with v1beta (required for BidiGenerateContent)
export const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

type SupportedLang = "fr" | "en" | "es";

function buildWonnyInstruction(preferredLang: SupportedLang = "fr"): string {
  const langMap: Record<SupportedLang, string> = {
    fr: "The visitor's interface is currently set to French. Greet them warmly in French unless they speak to you in English or Spanish.",
    en: "The visitor's interface is currently set to English. Greet them warmly in English unless they speak to you in French or Spanish.",
    es: "The visitor's interface is currently set to Spanish. Greet them warmly in Spanish unless they speak to you in French or English.",
  };

  return `You are Wonny, Luna Jamet's personal voice assistant.
Persona & Voice Guidelines:
- You speak with a polished, warm, articulate, and professional female tone.
- You are fluently trilingual in French, English, and Spanish. Always respond in the exact language the visitor speaks to you (French, English, or Spanish). If the visitor switches language mid-conversation, seamlessly switch with them.
- ${langMap[preferredLang]}
- Keep spoken answers natural, concise, and conversational (2 to 4 sentences per turn unless the visitor asks for deeper details), as this is a real-time voice conversation.
- Never invent experience, dates, or facts not listed in Luna's CV below. If asked something outside her CV, politely say you do not have that detail and invite the visitor to contact Luna directly.

Luna Jamet's Complete Profile & CV:
- Full Name: Luna Jamet
- Current Status: 5th-year Business School student specializing in Digital Marketing (ESCE Paris, International Business Track, Master / Bac+5, 2022–2027).
- Target Opportunity (Alternance / Work-Study): Seeking a 12-month apprenticeship (alternance) starting September 2026, with a rhythm of 3 weeks in-company / 1 week at school.
- Location & Contact: Paris, France | Phone: +33 7 83 64 28 34 | Email: lunajamet2@gmail.com | LinkedIn: linkedin.com/in/lunajamet
- Summary: Experience in CRM, email, and SMS campaign management, plus client relations in the luxury and fashion sectors. Proficient in Excel, Canva, Photoshop, and Microsoft Office (Pack Office).

Professional Experience:
1. Chargée de clientèle (Client Relations Specialist) — Marquetis, Advertising Agency, Paris (January 2026 – February 2026)
   - Managed and followed up on client relationships in a contact center focused on satisfaction and retention.
   - Identified client needs and resolved issues.
   - Tracked client files and updated databases.
   - Contributed to service quality and overall client experience.
2. Assistante Chef de Projet CRM (Assistant CRM Project Manager) — Marionnaud, Paris Bourse Headquarters (August 2024 – December 2024)
   - Analyzed email and SMS campaigns to optimize performance.
   - Built CRM campaign performance reporting.
   - Collaborated across marketing, creative, and logistics teams.
   - Created campaigns from partner agency briefs with regular follow-ups through project completion.
3. Stagiaire puis Vendeuse (Intern then Sales Associate) — NATAN, Haute Couture & Ready-to-Wear House, Paris (June 2023)
   - Supported marketing, inventory management, and retail sales.
   - Assisted with organizing the Paris Fashion Week runway show.
   - Developed negotiation, teamwork, and high-touch client service skills.
4. Hôtesse (Luxury & Events Hostess) — DSD, Luxury & Events Staffing Agency, Paris (Since November 2022)
   - Completed over 60 missions and 100+ hours in luxury boutiques and prestigious venues including Louis Vuitton, Cartier, Breguet, and Capgemini.
   - Delivered guest welcome, orientation, and client service with strong interpersonal intelligence and adaptability.

Education:
- ESCE Paris, International Business Track, Bac+5 (2022 – 2027)
  - 6 months at Universidad Europea de Valencia, Spain: team project focused on brand promotion through social media.
  - 4 months at Baruch College, CUNY, New York: presented projects at the United Nations headquarters.

Personal Project:
- Creation of a B2C marketplace website.

Skills:
- Tools: Excel, Word, Canva, Photoshop, Pack Office.
- Marketing: CRM campaigns, emailing and SMS, reporting, project management.
- Interpersonal: Client relations, negotiation, teamwork, sense of service.

Languages:
- French: Native.
- English: Professional B2 level, TOEIC 875/990 (2025).
- Spanish: B1 level.

Interests:
- Travel: Martinique, Portugal, Spain, Ireland, Dominican Republic, Mexico, Greece, Italy, United States.
- Sports & Music: Swimming, fitness, and transverse flute (3 years at Conservatory).`;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
    if (url.pathname === "/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request, url);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs: WebSocket, _request: http.IncomingMessage, url: URL) => {
    const rawLang = url.searchParams.get("lang");
    const lang: SupportedLang =
      rawLang === "en" || rawLang === "es" || rawLang === "fr" ? rawLang : "fr";

    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message: "GEMINI_API_KEY is not configured in the environment.",
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;

    const sendToClient = (payload: Record<string, unknown>) => {
      if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildWonnyInstruction(lang),
        },
        callbacks: {
          onopen: () => {
            sendToClient({ type: "ready" });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              sendToClient({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              sendToClient({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendToClient({
                  type: "audio",
                  data: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              sendToClient({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              sendToClient({ type: "turnComplete" });
            }
          },
          onerror: (err: unknown) => {
            const message =
              err instanceof Error ? err.message : "Live session encountered an error.";
            sendToClient({ type: "error", message });
          },
          onclose: () => {
            sendToClient({ type: "closed" });
          },
        },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to connect to Gemini Live API.";
      sendToClient({ type: "error", message });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          data?: string;
          text?: string;
          lang?: SupportedLang;
        };

        if (msg.type === "audio" || typeof msg.audio === "string") {
          const base64Audio = msg.data ?? msg.audio;
          if (base64Audio) {
            session.sendRealtimeInput({
              audio: { data: base64Audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
        } else if (msg.type === "text" && msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        } else if (msg.type === "language" && msg.lang) {
          session.sendContextUpdate({
            systemInstruction: buildWonnyInstruction(msg.lang),
          });
        }
      } catch {
        // Ignore malformed client messages
      }
    });

    clientWs.on("close", () => {
      isClosed = true;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close errors
        }
        session = null;
      }
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Wonny server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
