import { FormEvent, useRef, useState } from "react";
import { ArrowUpRight, Mic, MicOff, PhoneOff, Send } from "lucide-react";
import { CONTENT, LUNA_CONTACT, type Language } from "./data/lunaProfile";
import { useWonnyLive } from "./hooks/useWonnyLive";
import { VoiceVisualizer } from "./components/VoiceVisualizer";

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
];

export default function App() {
  const [language, setLanguage] = useState<Language>("fr");
  const [textInput, setTextInput] = useState("");
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const copy = CONTENT[language];
  const {
    status,
    isMuted,
    errorMessage,
    transcript,
    audioLevel,
    connect,
    disconnect,
    toggleMute,
    sendText,
  } = useWonnyLive(language);

  const isConnected = status === "listening" || status === "speaking";
  const isConnecting = status === "connecting";

  const statusLabel = (() => {
    if (status === "connecting") return copy.voice.statusConnecting;
    if (status === "speaking") return copy.voice.statusSpeaking;
    if (status === "listening") return isMuted ? copy.voice.statusMuted : copy.voice.statusListening;
    if (status === "error") return errorMessage ?? copy.voice.statusError;
    return copy.voice.statusIdle;
  })();

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    document.documentElement.lang = nextLang;
  };

  const handleSubmitText = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed) return;
    setTextInput("");
    await sendText(trimmed);
    window.setTimeout(() => {
      transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  const handlePromptClick = async (prompt: string) => {
    await sendText(prompt);
    window.setTimeout(() => {
      transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1917] font-sans">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#F7F4EE]/92 backdrop-blur-sm border-b border-[#1C1917]/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#wonny"
            className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Luna Jamet
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm text-[#6B655E]"
          >
            <a
              href="#wonny"
              className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {copy.nav.wonny}
            </a>
            <a
              href="#experience"
              className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {copy.nav.experience}
            </a>
            <a
              href="#education"
              className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {copy.nav.education}
            </a>
            <a
              href="#contact"
              className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {copy.nav.contact}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <a
              href={LUNA_CONTACT.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1C1917] border border-[#1C1917]/25 hover:border-[#1C1917] hover:bg-[#EFEAE0] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42]"
            >
              <span>{copy.nav.cvAction}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero & Wonny Voice Studio */}
        <section id="wonny" className="max-w-6xl mx-auto px-6 sm:px-10 pt-14 sm:pt-20 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-12 lg:gap-16">
            {/* Left Editorial Intro */}
            <div className="lg:w-7/12 space-y-6">
              <div className="text-xs tracking-wide text-[#6B655E]">
                {copy.hero.eyebrow}
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#1C1917] leading-[1.08] [text-wrap:balance]">
                {copy.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-[#6B655E] leading-relaxed max-w-xl">
                {copy.hero.subtitle}
              </p>

              {/* Language selector placed in hero toolbar (not top bar) */}
              <div className="pt-2 flex flex-wrap items-center gap-6">
                <div
                  role="group"
                  aria-label="Language selection"
                  className="inline-flex items-center border border-[#1C1917]/15 bg-[#EFEAE0]/60 p-1"
                >
                  {LANGUAGES.map((item) => {
                    const active = language === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleLanguageChange(item.code)}
                        className={`px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8A6B42] ${
                          active
                            ? "bg-[#1C1917] text-[#F7F4EE]"
                            : "text-[#6B655E] hover:text-[#1C1917]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <span className="text-xs text-[#6B655E]">
                  {copy.hero.voiceMeta}
                </span>
              </div>

              {/* Suggested Questions */}
              <div className="pt-6 border-t border-[#8A6B42]/30">
                <p className="text-xs font-medium text-[#6B655E] mb-3">
                  {copy.voice.promptsTitle}
                </p>
                <div className="flex flex-col items-start gap-2.5">
                  {copy.voice.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handlePromptClick(prompt)}
                      className="text-left text-sm text-[#1C1917] hover:text-[#8A6B42] transition-colors duration-150 underline decoration-[#1C1917]/20 underline-offset-4 hover:decoration-[#8A6B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Dominant Focal Anchor: Wonny Live Voice Panel */}
            <div className="lg:w-5/12">
              <div className="bg-[#EFEAE0]/70 border border-[#1C1917]/12 p-6 sm:p-8 flex flex-col items-center">
                <VoiceVisualizer
                  status={status}
                  audioLevel={audioLevel}
                  isMuted={isMuted}
                />

                {/* Explicit status text label (never color-only) */}
                <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[#1C1917] min-h-[1.25rem] text-center">
                  {isConnected && (
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        status === "speaking" ? "bg-[#8A6B42]" : "bg-[#1C1917]"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className={status === "error" ? "text-[#991B1B]" : "text-[#1C1917]"}>
                    {statusLabel}
                  </span>
                </div>

                {/* Primary Voice Action Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full">
                  {!isConnected ? (
                    <button
                      type="button"
                      onClick={connect}
                      disabled={isConnecting}
                      className="inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] text-sm font-medium bg-[#1C1917] text-[#F7F4EE] hover:bg-[#332E2A] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42]"
                    >
                      <Mic className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isConnecting ? copy.voice.connecting : copy.voice.startCall}
                      </span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={toggleMute}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42] ${
                          isMuted
                            ? "bg-[#1C1917] text-[#F7F4EE] border-[#1C1917]"
                            : "bg-[#F7F4EE] text-[#1C1917] border-[#1C1917]/25 hover:border-[#1C1917]"
                        }`}
                      >
                        {isMuted ? (
                          <MicOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Mic className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{isMuted ? copy.voice.unmute : copy.voice.mute}</span>
                      </button>

                      <button
                        type="button"
                        onClick={disconnect}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#1C1917] text-[#F7F4EE] hover:bg-[#332E2A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42]"
                      >
                        <PhoneOff className="w-4 h-4" aria-hidden="true" />
                        <span>{copy.voice.endCall}</span>
                      </button>
                    </>
                  )}
                </div>

                {!isConnected && (
                  <p className="mt-3 text-xs text-[#6B655E] text-center">
                    {copy.voice.micHint}
                  </p>
                )}

                {/* Text fallback / live message input */}
                <form
                  onSubmit={handleSubmitText}
                  className="mt-6 w-full flex items-center border-t border-[#1C1917]/10 pt-4 gap-2"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={copy.voice.placeholderInput}
                    aria-label={copy.voice.placeholderInput}
                    className="flex-1 min-w-0 bg-[#F7F4EE] border border-[#1C1917]/15 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#6B655E]/70 focus:outline-none focus:border-[#8A6B42]"
                  />
                  <button
                    type="submit"
                    aria-label={copy.voice.sendText}
                    className="inline-flex items-center justify-center px-3.5 py-2.5 min-h-[42px] bg-[#1C1917] text-[#F7F4EE] hover:bg-[#332E2A] transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6B42]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>

                {/* Live Transcript */}
                <div className="mt-5 w-full border-t border-[#1C1917]/10 pt-4">
                  <div className="text-xs font-medium text-[#6B655E] mb-2.5">
                    {copy.voice.transcriptTitle}
                  </div>
                  <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1 text-sm">
                    {transcript.length === 0 ? (
                      <p className="text-xs text-[#6B655E] leading-relaxed">
                        {copy.voice.transcriptEmpty}
                      </p>
                    ) : (
                      transcript.map((entry) => (
                        <div key={entry.id} className="leading-relaxed">
                          <span className="text-xs font-medium text-[#8A6B42] mr-2">
                            {entry.speaker === "user"
                              ? copy.voice.youLabel
                              : copy.voice.wonnyLabel}
                            :
                          </span>
                          <span className="text-[#1C1917]">{entry.text}</span>
                        </div>
                      ))
                    )}
                    <div ref={transcriptEndRef} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Key Facts Strip below the Hero split */}
          <div className="mt-14 pt-8 border-t border-[#8A6B42]/45 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {copy.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <div className="text-xs text-[#6B655E]">{metric.label}</div>
                <div className="font-serif text-2xl sm:text-3xl text-[#1C1917] tabular-nums">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Profile Section */}
        <section className="max-w-6xl mx-auto px-6 sm:px-10 py-14 border-t border-[#1C1917]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl text-[#1C1917]">
                {copy.profileSection.title}
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <p className="text-base sm:text-lg text-[#1C1917] leading-relaxed max-w-2xl">
                {copy.profileSection.lead}
              </p>
              <div className="pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-baseline gap-3 text-sm">
                <span className="text-[#6B655E]">{copy.profileSection.projectLabel}</span>
                <span aria-hidden="true" className="text-[#8A6B42]">·</span>
                <span className="font-medium text-[#1C1917]">
                  {copy.profileSection.projectTitle}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section
          id="experience"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 border-t border-[#1C1917]/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl text-[#1C1917]">
                {copy.experienceSection.title}
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#1C1917]/10">
              {copy.experienceSection.items.map((item, idx) => (
                <article
                  key={`${item.company}-${item.period}`}
                  className={idx === 0 ? "pb-8" : "py-8"}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                    <h3 className="font-serif text-2xl text-[#1C1917]">
                      {item.role}
                    </h3>
                    <span className="text-xs text-[#6B655E] tabular-nums whitespace-nowrap">
                      {item.period}
                    </span>
                  </div>

                  <div className="mt-1 text-sm text-[#8A6B42]">
                    {item.company} · {item.location}
                  </div>

                  <ul className="mt-4 space-y-2 text-sm text-[#6B655E] leading-relaxed">
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="text-[#8A6B42] mt-0.5" aria-hidden="true">
                          —
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Skills Section */}
        <section
          id="education"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 border-t border-[#1C1917]/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl text-[#1C1917]">
                {copy.educationSection.title}
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-12">
              {copy.educationSection.items.map((edu) => (
                <article key={edu.school}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                    <h3 className="font-serif text-2xl text-[#1C1917]">
                      {edu.degree}
                    </h3>
                    <span className="text-xs text-[#6B655E] tabular-nums whitespace-nowrap">
                      {edu.period}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-[#8A6B42]">{edu.school}</div>
                  <ul className="mt-4 space-y-2 text-sm text-[#6B655E] leading-relaxed">
                    {edu.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="text-[#8A6B42] mt-0.5" aria-hidden="true">
                          —
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}

              {/* Skills & Languages Grid */}
              <div className="pt-10 border-t border-[#1C1917]/10 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <h3 className="font-serif text-2xl text-[#1C1917]">
                    {copy.skillsSection.title}
                  </h3>
                  <dl className="space-y-3 text-sm">
                    {copy.skillsSection.groups.map((group) => (
                      <div key={group.label}>
                        <dt className="font-medium text-[#1C1917]">{group.label}</dt>
                        <dd className="text-[#6B655E] mt-0.5 leading-relaxed">
                          {group.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl text-[#1C1917]">
                      {copy.skillsSection.languagesTitle}
                    </h3>
                    <dl className="space-y-2 text-sm">
                      {copy.skillsSection.languages.map((langItem) => (
                        <div
                          key={langItem.name}
                          className="flex flex-wrap items-baseline gap-2"
                        >
                          <dt className="font-medium text-[#1C1917]">
                            {langItem.name}
                          </dt>
                          <span aria-hidden="true" className="text-[#8A6B42]">·</span>
                          <dd className="text-[#6B655E]">{langItem.level}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl text-[#1C1917]">
                      {copy.skillsSection.interestsTitle}
                    </h3>
                    <dl className="space-y-2.5 text-sm">
                      {copy.skillsSection.interests.map((interest) => (
                        <div key={interest.label}>
                          <dt className="font-medium text-[#1C1917]">
                            {interest.label}
                          </dt>
                          <dd className="text-[#6B655E] mt-0.5 leading-relaxed">
                            {interest.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-16 border-t border-[#8A6B42]/45"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1917]">
                {copy.contactSection.title}
              </h2>
              <p className="text-sm text-[#6B655E] leading-relaxed">
                {copy.contactSection.subtitle}
              </p>
              <div className="pt-3">
                <a
                  href={LUNA_CONTACT.cvUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#1C1917] text-[#F7F4EE] hover:bg-[#332E2A] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>{copy.contactSection.downloadCv}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <div className="text-xs text-[#6B655E]">
                  {copy.contactSection.emailLabel}
                </div>
                <a
                  href={LUNA_CONTACT.emailHref}
                  className="text-[#1C1917] hover:text-[#8A6B42] transition-colors underline decoration-[#1C1917]/20 underline-offset-4"
                >
                  {LUNA_CONTACT.email}
                </a>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-[#6B655E]">
                  {copy.contactSection.phoneLabel}
                </div>
                <a
                  href={LUNA_CONTACT.phoneHref}
                  className="text-[#1C1917] hover:text-[#8A6B42] transition-colors tabular-nums"
                >
                  {LUNA_CONTACT.phone}
                </a>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-[#6B655E]">
                  {copy.contactSection.linkedinLabel}
                </div>
                <a
                  href={LUNA_CONTACT.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1C1917] hover:text-[#8A6B42] transition-colors underline decoration-[#1C1917]/20 underline-offset-4"
                >
                  <span>{LUNA_CONTACT.linkedin}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-[#6B655E]">
                  {copy.contactSection.locationLabel}
                </div>
                <div className="text-[#1C1917]">{LUNA_CONTACT.location}</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1C1917]/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B655E]">
          <span>{copy.footer.copyright}</span>
          <a
            href={LUNA_CONTACT.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1C1917] transition-colors"
          >
            CV_DV_2026.pdf
          </a>
        </div>
      </footer>
    </div>
  );
}
