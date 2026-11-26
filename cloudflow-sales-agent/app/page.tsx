"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type View = "workspace" | "leads" | "insights" | "settings";
type VoiceLanguage = "en-IN" | "hi-IN";
type Stage = "New" | "Discovery" | "Qualified" | "Demo Requested" | "Nurture";

type Lead = {
  id: string;
  name: string;
  company: string;
  email: string;
  requirement: string;
  budget: string;
  timeline: string;
  score: number;
  stage: Stage;
  updatedAt: string;
};

type Message = {
  id: string;
  role: "assistant" | "user";
  content: string;
  time: string;
};

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEventLike = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type RecognitionErrorLike = { error: string };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: RecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

type AILead = Omit<Lead, "id" | "updatedAt">;

const WELCOME_MESSAGE: Message = {
  id: "welcome-message",
  role: "assistant",
  content: "Hey there. I’m your CloudFlow sales partner. Tell me a little about what your team is trying to improve, and I’ll help you explore whether CloudFlow CRM is a fit.",
  time: "Just now",
};

const PROMPTS = [
  "We need a better way to track incoming leads.",
  "Can you help us manage our sales pipeline?",
  "I want to understand whether this is right for my startup.",
];

const EMPTY_AI_LEAD: AILead = {
  name: "",
  company: "",
  email: "",
  requirement: "",
  budget: "",
  timeline: "",
  score: 0,
  stage: "New",
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: string; size?: number; strokeWidth?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    logo: <><path d="M19.5 7.5a8.5 8.5 0 1 0 .2 8.6"/><path d="M14 8h6v6"/><path d="M20 8l-7 7"/></>,
    workspace: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-4-.9L3 20l1.5-4A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z"/><path d="M8 11h8M8 14h5"/></>,
    leads: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    insights: <><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/><path d="M15 6h5v5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.2 1-1.4 2.4-1.5-.6a8 8 0 0 1-1.6.9l-.3 1.6h-2.8l-.3-1.6a8 8 0 0 1-1.6-.9l-1.5.6-1.4-2.4 1.2-1a7 7 0 0 1 0-1.9l-1.2-1 1.4-2.4 1.5.6a8 8 0 0 1 1.6-.9l.3-1.6h2.8l.3 1.6a8 8 0 0 1 1.6.9l1.5-.6 1.4 2.4-1.2 1a7 7 0 0 1 0 1.8Z"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    mic: <><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></>,
    send: <><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></>,
    volume: <><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></>,
    volumeOff: <><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m17 9 5 6m0-6-5 6"/></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v4h14v-4"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.5-3"/></>,
    external: <><path d="M14 3h7v7M10 14 21 3"/><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    stop: <rect x="6" y="6" width="12" height="12" rx="2"/>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>,
  };
  return <svg {...common}>{paths[name] || <circle cx="12" cy="12" r="8"/>}</svg>;
}

function formatTime(value: string) {
  if (value === "Just now") return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeLead(aiLead: AILead, previous?: Lead | null): Lead {
  return {
    id: previous?.id || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `lead-${Date.now()}`),
    name: aiLead.name || previous?.name || "",
    company: aiLead.company || previous?.company || "",
    email: aiLead.email || previous?.email || "",
    requirement: aiLead.requirement || previous?.requirement || "",
    budget: aiLead.budget || previous?.budget || "",
    timeline: aiLead.timeline || previous?.timeline || "",
    score: Math.max(previous?.score || 0, Number(aiLead.score) || 0),
    stage: aiLead.stage || previous?.stage || "New",
    updatedAt: new Date().toISOString(),
  };
}

export default function Home() {
  const [view, setView] = useState<View>("workspace");
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognitionSupported, setRecognitionSupported] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceLanguage, setVoiceLanguage] = useState<VoiceLanguage>("en-IN");
  const [connection, setConnection] = useState<"unknown" | "checking" | "online" | "offline">("unknown");
  const [connectionMessage, setConnectionMessage] = useState("Not checked yet");
  const [notice, setNotice] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showAllMessages, setShowAllMessages] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem("cloudflow.messages.v1");
      const savedLeads = localStorage.getItem("cloudflow.leads.v1");
      const savedAutoSpeak = localStorage.getItem("cloudflow.autoSpeak.v1");
      const savedLanguage = localStorage.getItem("cloudflow.voiceLanguage.v1");
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages) as Message[];
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      }
      if (savedLeads) {
        const parsed = JSON.parse(savedLeads) as Lead[];
        if (Array.isArray(parsed)) {
          setLeads(parsed);
          setActiveLead(parsed[0] || null);
        }
      }
      if (savedAutoSpeak !== null) setAutoSpeak(savedAutoSpeak === "true");
      if (savedLanguage === "hi-IN" || savedLanguage === "en-IN") setVoiceLanguage(savedLanguage);
    } catch {
      // Ignore damaged local browser storage and start with an empty workspace.
    }
    const speechWindow = window as SpeechWindow;
    setRecognitionSupported(Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("cloudflow.messages.v1", JSON.stringify(messages));
  }, [messages, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("cloudflow.leads.v1", JSON.stringify(leads));
  }, [leads, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("cloudflow.autoSpeak.v1", String(autoSpeak));
  }, [autoSpeak, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("cloudflow.voiceLanguage.v1", voiceLanguage);
  }, [voiceLanguage, hydrated]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const notify = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3600);
  }, []);

  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      notify("Text-to-speech is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLanguage;
    utterance.rate = 1;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((voice) => voice.lang.toLowerCase() === voiceLanguage.toLowerCase())
      || voices.find((voice) => voice.lang.toLowerCase().startsWith(voiceLanguage.slice(0, 2)));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  }, [notify, voiceLanguage]);

  const checkConnection = useCallback(async () => {
    setConnection("checking");
    setConnectionMessage("Checking Groq API…");
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setConnection("offline");
        setConnectionMessage(data.message || "Groq connection failed.");
        return false;
      }
      setConnection("online");
      setConnectionMessage(`${data.model} is responding.`);
      return true;
    } catch {
      setConnection("offline");
      setConnectionMessage("Could not reach the app server. Check your internet connection.");
      return false;
    }
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || isSending) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      time: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setDraft("");
    setIsSending(true);
    setConnection("checking");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.filter((message) => message.id !== "welcome-message").slice(-16).map((message) => ({ role: message.role, content: message.content })),
          language: voiceLanguage,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI service could not complete the request.");

      const reply = String(data.reply || "I’m sorry, I couldn’t prepare a reply. Please try again.");
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: reply,
        time: new Date().toISOString(),
      };
      setMessages((current) => [...current, assistantMessage]);
      setConnection("online");
      setConnectionMessage("Groq is responding.");

      if (data.lead && typeof data.lead === "object") {
        const updatedLead = makeLead({ ...EMPTY_AI_LEAD, ...data.lead }, activeLead);
        const hasLeadData = Boolean(updatedLead.name || updatedLead.company || updatedLead.email || updatedLead.requirement || updatedLead.budget || updatedLead.timeline);
        if (hasLeadData) {
          setActiveLead(updatedLead);
          setLeads((current) => {
            const exists = current.some((lead) => lead.id === updatedLead.id);
            return exists
              ? current.map((lead) => lead.id === updatedLead.id ? updatedLead : lead)
              : [updatedLead, ...current];
          });
        }
      }

      if (autoSpeak) speakText(reply);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The AI service could not be reached.";
      setConnection("offline");
      setConnectionMessage(message);
      notify(message);
    } finally {
      setIsSending(false);
      textareaRef.current?.focus();
    }
  }, [activeLead, autoSpeak, isSending, messages, notify, speakText, voiceLanguage]);

  const startListening = () => {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      notify("Voice input needs Chrome or Microsoft Edge. You can still type your message.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interimText += result[0].transcript;
      }
      if (finalText.trim()) setDraft((current) => `${current} ${finalText.trim()}`.trim());
      if (interimText.trim()) setNotice(`Listening: ${interimText.trim()}`);
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      setNotice("");
      const description = event.error === "not-allowed"
        ? "Microphone permission was blocked. Allow microphone access in your browser."
        : event.error === "no-speech"
          ? "No speech detected. Try speaking a little closer to your microphone."
          : "Voice input stopped. You can type your message instead.";
      notify(description);
    };
    recognition.onend = () => {
      setIsListening(false);
      setNotice((current) => current.startsWith("Listening:") ? "" : current);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      notify("Listening… speak naturally, then press send.");
    } catch {
      setIsListening(false);
      notify("The microphone could not start. Check browser permission and try again.");
    }
  };

  const clearConversation = () => {
    recognitionRef.current?.stop();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setMessages([WELCOME_MESSAGE]);
    setActiveLead(null);
    setShowAllMessages(false);
    notify("A fresh sales conversation is ready.");
  };

  const exportLeads = () => {
    if (!leads.length) {
      notify("There are no captured leads to export yet.");
      return;
    }
    const columns: (keyof Lead)[] = ["name", "company", "email", "requirement", "budget", "timeline", "score", "stage", "updatedAt"];
    const csv = [columns.join(","), ...leads.map((lead) => columns.map((column) => `"${String(lead[column] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `cloudflow-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const totalLeads = leads.length;
  const averageScore = totalLeads ? Math.round(leads.reduce((sum, lead) => sum + lead.score, 0) / totalLeads) : 0;
  const qualifiedLeads = leads.filter((lead) => lead.score >= 70 || lead.stage === "Qualified" || lead.stage === "Demo Requested").length;
  const demoLeads = leads.filter((lead) => lead.stage === "Demo Requested").length;
  const recentMessages = showAllMessages ? messages : messages.slice(-8);
  const requiredFields = [
    { label: "Contact name", value: activeLead?.name },
    { label: "Company", value: activeLead?.company },
    { label: "Business need", value: activeLead?.requirement },
    { label: "Budget", value: activeLead?.budget },
    { label: "Timeline", value: activeLead?.timeline },
  ];
  const completedFields = requiredFields.filter((field) => Boolean(field.value)).length;
  const nextStep = useMemo(() => {
    if (!activeLead) return "Start a conversation to capture your first prospect.";
    if (!activeLead.requirement) return "Clarify the business problem they want to solve.";
    if (!activeLead.timeline) return "Ask when they would like to make a decision.";
    if (!activeLead.budget) return "Explore their expected budget or investment range.";
    if (!activeLead.email) return "Offer to send a follow-up or demo details to their work email.";
    return "The lead profile is taking shape. Consider offering a product walkthrough.";
  }, [activeLead]);

  const navigation: { id: View; label: string; icon: string }[] = [
    { id: "workspace", label: "Workspace", icon: "workspace" },
    { id: "leads", label: "Lead pipeline", icon: "leads" },
    { id: "insights", label: "Insights", icon: "insights" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Icon name="logo" size={24} strokeWidth={2.2}/></div>
          <div><div className="brand-name">cloudflow<span>.</span></div><div className="brand-caption">AI SALES STUDIO</div></div>
          <button className="mobile-close icon-button" onClick={() => setMobileNavOpen(false)} aria-label="Close menu">×</button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">C</div>
          <div className="workspace-meta"><strong>CloudFlow CRM</strong><span>Sales workspace</span></div>
          <span className="switcher-dots">•••</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => { setView(item.id); setMobileNavOpen(false); }}>
              <Icon name={item.icon} size={18}/><span>{item.label}</span>
              {item.id === "leads" && totalLeads > 0 && <span className="nav-count">{totalLeads}</span>}
              {item.id === "workspace" && <span className="nav-live-dot"/>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Icon name="spark" size={17}/></div>
            <strong>Make every conversation count.</strong>
            <p>Your AI partner helps uncover buying intent and keep follow-ups focused.</p>
            <button onClick={() => setView("workspace")}>Open sales desk <Icon name="arrow" size={14}/></button>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">ND</div>
            <div className="profile-meta"><strong>Sales workspace</strong><span>Local demo account</span></div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Icon name="menu"/></button>
            <div className="breadcrumbs"><span>CloudFlow</span><Icon name="chevron" size={13}/><strong>{navigation.find((item) => item.id === view)?.label}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className={`connection-pill ${connection === "online" ? "online" : connection === "offline" ? "offline" : ""}`}>
              <span className="connection-dot"/>{connection === "online" ? "AI connected" : connection === "checking" ? "Connecting" : connection === "offline" ? "AI issue" : "AI not checked"}
            </div>
            <button className="icon-button top-icon" aria-label="Check AI connection" title="Check AI connection" onClick={checkConnection}><Icon name="refresh" size={17}/></button>
            <div className="top-avatar">ND</div>
          </div>
        </header>

        {view === "workspace" && (
          <div className="page-content workspace-page">
            <div className="page-heading workspace-heading">
              <div>
                <div className="eyebrow"><span className="eyebrow-line"/> YOUR SALES COMMAND CENTER</div>
                <h1>Turn conversations into <span>customers.</span></h1>
                <p>Meet your AI sales partner. Discover needs, qualify leads, and keep momentum moving.</p>
              </div>
              <div className="heading-actions">
                <button className="button button-quiet" onClick={clearConversation}><Icon name="plus" size={16}/> New conversation</button>
                <button className="button button-primary" onClick={() => setView("leads")}><Icon name="leads" size={16}/> View leads</button>
              </div>
            </div>

            <div className="workspace-grid">
              <section className="chat-card panel-card">
                <div className="chat-card-head">
                  <div className="agent-identity">
                    <div className="agent-orb"><Icon name="spark" size={19}/><span/></div>
                    <div><div className="agent-title">CloudFlow AI <span className="beta-tag">SALES AGENT</span></div><div className="agent-status"><span/> Ready to qualify your next opportunity</div></div>
                  </div>
                  <div className="chat-head-actions">
                    <button className={`mini-tool ${autoSpeak ? "mini-tool-active" : ""}`} onClick={() => setAutoSpeak((current) => !current)} title={autoSpeak ? "Turn off automatic voice replies" : "Turn on automatic voice replies"}>
                      <Icon name={autoSpeak ? "volume" : "volumeOff"} size={15}/><span>{autoSpeak ? "Voice on" : "Voice off"}</span>
                    </button>
                    <button className="icon-button subtle-icon" onClick={clearConversation} title="Start a new conversation" aria-label="Start a new conversation"><Icon name="refresh" size={16}/></button>
                  </div>
                </div>

                <div className="conversation-context"><span className="context-dot"/> PRIVATE SALES WORKSPACE <span className="context-divider"/> {messages.filter((message) => message.role === "user").length} CUSTOMER MESSAGES</div>

                <div className="message-stream" ref={scrollRef}>
                  {messages.length > 8 && !showAllMessages && <button className="load-older" onClick={() => setShowAllMessages(true)}>Show earlier messages</button>}
                  {recentMessages.map((message) => (
                    <div className={`message-row ${message.role === "user" ? "message-user" : "message-assistant"}`} key={message.id}>
                      {message.role === "assistant" && <div className="message-avatar"><Icon name="spark" size={16}/></div>}
                      <div className="message-body">
                        <div className="message-meta"><strong>{message.role === "assistant" ? "CloudFlow AI" : "You"}</strong><span>{formatTime(message.time)}</span></div>
                        <div className={`message-bubble ${message.role === "user" ? "user-bubble" : "assistant-bubble"}`}>{message.content}</div>
                        {message.role === "assistant" && <div className="message-tools">
                          <button onClick={() => speakText(message.content)} title="Read this reply aloud"><Icon name="volume" size={14}/> Listen</button>
                          <button onClick={() => { navigator.clipboard?.writeText(message.content); notify("Reply copied to clipboard."); }} title="Copy reply"><Icon name="copy" size={13}/> Copy</button>
                        </div>}
                      </div>
                    </div>
                  ))}
                  {isSending && <div className="message-row message-assistant"><div className="message-avatar"><Icon name="spark" size={16}/></div><div className="message-body"><div className="message-meta"><strong>CloudFlow AI</strong><span>Thinking</span></div><div className="typing-bubble"><i/><i/><i/><span>Finding the right next question</span></div></div></div>}
                  {messages.length === 1 && <div className="suggestion-area"><div className="suggestion-title">A few ways to get started</div><div className="suggestion-chips">{PROMPTS.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<Icon name="arrow" size={13}/></button>)}</div></div>}
                </div>

                <div className="composer-wrap">
                  <div className={`composer ${isListening ? "composer-listening" : ""}`}>
                    <textarea ref={textareaRef} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(draft); } }} placeholder="Write a message or use your voice…" rows={1} aria-label="Message to AI sales agent"/>
                    <div className="composer-controls">
                      <div className="composer-left-tools">
                        <button className={`mic-button ${isListening ? "mic-active" : ""}`} onClick={startListening} title={recognitionSupported ? "Dictate a message" : "Voice input works best in Chrome or Edge"} aria-label="Start voice input"><Icon name="mic" size={17}/></button>
                        <span className="composer-hint">{isListening ? "Listening · speak now" : "Enter to send · Shift + Enter for a new line"}</span>
                      </div>
                      <button className="send-button" onClick={() => sendMessage(draft)} disabled={!draft.trim() || isSending} aria-label="Send message"><span>{isSending ? "Sending" : "Send"}</span><Icon name="send" size={15}/></button>
                    </div>
                  </div>
                  <div className="composer-footnote"><span><Icon name="shield" size={12}/> Keep customer data appropriate for a demo environment.</span><span>{recognitionSupported ? "Voice input available" : "Voice input needs Chrome / Edge"}</span></div>
                </div>
              </section>

              <aside className="insight-column">
                <div className="lead-card panel-card">
                  <div className="panel-title-row"><div><div className="panel-kicker">LIVE QUALIFICATION</div><h3>Lead snapshot</h3></div><span className="live-tag"><i/> LIVE</span></div>
                  {activeLead ? <>
                    <div className="lead-profile">
                      <div className="lead-avatar">{(activeLead.name || activeLead.company || "?").slice(0, 1).toUpperCase()}</div>
                      <div className="lead-primary"><strong>{activeLead.name || "New prospect"}</strong><span>{activeLead.company || "Company not captured yet"}</span></div>
                      <span className={`stage-pill stage-${activeLead.stage.toLowerCase().replaceAll(" ", "-")}`}>{activeLead.stage}</span>
                    </div>
                    <div className="score-block"><div className="score-copy"><span>Lead qualification score</span><strong>{activeLead.score}<small>/100</small></strong></div><div className="score-track"><span style={{ width: `${activeLead.score}%` }}/></div><div className="score-foot"><span>Buying signal</span><strong>{activeLead.score >= 70 ? "Strong" : activeLead.score >= 40 ? "Developing" : "Early stage"}</strong></div></div>
                    <div className="capture-list">{requiredFields.map((field) => <div className="capture-row" key={field.label}><span className={`capture-check ${field.value ? "done" : ""}`}>{field.value ? <Icon name="check" size={11}/> : null}</span><span>{field.label}</span><strong>{field.value || "To discover"}</strong></div>)}</div>
                  </> : <div className="empty-lead"><div className="empty-lead-icon"><Icon name="target" size={22}/></div><strong>Your next lead starts here</strong><p>As the conversation unfolds, I’ll identify the prospect’s needs and build a qualification profile in real time.</p><div className="empty-progress"><span/></div><small>0 of 5 discovery details captured</small></div>}
                  <div className="next-action"><div className="next-action-icon"><Icon name="spark" size={15}/></div><div><span>AI NEXT BEST ACTION</span><p>{nextStep}</p></div></div>
                  <button className="text-link" onClick={() => setView("leads")}>Open lead pipeline <Icon name="arrow" size={14}/></button>
                </div>

                <div className="voice-card panel-card">
                  <div className="voice-card-top"><div className="voice-icon"><Icon name="volume" size={18}/></div><div><strong>Voice experience</strong><span>Talk naturally. Hear every reply.</span></div><span className="voice-wave"><i/><i/><i/><i/><i/></span></div>
                  <div className="voice-toggle-row"><span>Auto-read AI replies</span><button className={`toggle ${autoSpeak ? "toggle-on" : ""}`} onClick={() => setAutoSpeak((current) => !current)} aria-label="Toggle automatic voice replies"><i/></button></div>
                  <div className="voice-toggle-row"><span>Recognition language</span><select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value as VoiceLanguage)} aria-label="Voice language"><option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option></select></div>
                </div>

                <div className="privacy-note"><Icon name="shield" size={15}/><span>API key is protected on the server. Demo leads are saved in this browser only.</span></div>
              </aside>
            </div>
          </div>
        )}

        {view === "leads" && (
          <div className="page-content inner-page">
            <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> RELATIONSHIP PIPELINE</div><h1>Every lead, <span>in focus.</span></h1><p>Prospects captured from your AI sales conversations, in one place.</p></div><div className="heading-actions"><button className="button button-quiet" onClick={exportLeads}><Icon name="download" size={16}/> Export CSV</button><button className="button button-primary" onClick={() => setView("workspace")}><Icon name="plus" size={16}/> New conversation</button></div></div>
            <div className="metric-grid lead-metrics"><MetricCard label="Total prospects" value={totalLeads.toString()} note="Captured in this browser" icon="leads" tone="violet"/><MetricCard label="Qualified leads" value={qualifiedLeads.toString()} note="Score 70+ or qualified stage" icon="target" tone="green"/><MetricCard label="Average score" value={`${averageScore}%`} note="Across captured prospects" icon="insights" tone="blue"/><MetricCard label="Demo requested" value={demoLeads.toString()} note="Ready for a sales follow-up" icon="spark" tone="amber"/></div>
            <div className="table-card panel-card"><div className="table-header"><div><h3>Prospect directory</h3><p>Lead details are extracted from conversation context.</p></div><span className="table-count">{totalLeads} {totalLeads === 1 ? "lead" : "leads"}</span></div>
              {leads.length ? <div className="table-scroll"><table><thead><tr><th>PROSPECT</th><th>BUSINESS NEED</th><th>BUDGET</th><th>TIMELINE</th><th>SCORE</th><th>STAGE</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id} onClick={() => { setActiveLead(lead); setView("workspace"); }}><td><div className="table-person"><div className="table-avatar">{(lead.name || lead.company || "?").slice(0,1).toUpperCase()}</div><div><strong>{lead.name || "Unnamed prospect"}</strong><span>{lead.company || "Company not captured"}{lead.email ? ` · ${lead.email}` : ""}</span></div></div></td><td className="truncate-cell">{lead.requirement || "Not captured"}</td><td>{lead.budget || "—"}</td><td>{lead.timeline || "—"}</td><td><span className="table-score">{lead.score}</span></td><td><span className={`stage-pill stage-${lead.stage.toLowerCase().replaceAll(" ", "-")}`}>{lead.stage}</span></td></tr>)}</tbody></table></div> : <div className="empty-table"><div className="empty-lead-icon"><Icon name="leads" size={22}/></div><h3>No leads captured yet</h3><p>Start a sales conversation. The AI will collect prospect details and create lead records as the customer shares information.</p><button className="button button-primary" onClick={() => setView("workspace")}>Open AI sales desk <Icon name="arrow" size={15}/></button></div>}
            </div>
            <div className="storage-disclaimer"><Icon name="info" size={15}/> Lead records are stored in local browser storage for this demo. They do not sync across users or devices.</div>
          </div>
        )}

        {view === "insights" && (
          <div className="page-content inner-page">
            <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> PERFORMANCE OVERVIEW</div><h1>Signals that move <span>sales.</span></h1><p>A live snapshot of prospect activity captured in this workspace.</p></div><div className="heading-actions"><button className="button button-quiet" onClick={exportLeads}><Icon name="download" size={16}/> Export data</button></div></div>
            <div className="metric-grid"><MetricCard label="Prospects captured" value={totalLeads.toString()} note="All time in this browser" icon="leads" tone="violet"/><MetricCard label="Qualified pipeline" value={qualifiedLeads.toString()} note="Qualified or score 70+" icon="target" tone="green"/><MetricCard label="Average lead score" value={`${averageScore}%`} note="Qualification completeness" icon="insights" tone="blue"/><MetricCard label="Demo intent" value={demoLeads.toString()} note="Prospects requesting a demo" icon="spark" tone="amber"/></div>
            <div className="insights-grid"><div className="panel-card chart-card"><div className="table-header"><div><h3>Pipeline distribution</h3><p>Current lead stage breakdown.</p></div><span className="chart-period">CURRENT</span></div>{leads.length ? <div className="stage-bars">{(["New", "Discovery", "Qualified", "Demo Requested", "Nurture"] as Stage[]).map((stage) => { const count = leads.filter((lead) => lead.stage === stage).length; const pct = totalLeads ? Math.max(count / totalLeads * 100, count ? 4 : 0) : 0; return <div className="stage-bar-row" key={stage}><div><span>{stage}</span><strong>{count}</strong></div><div className="stage-bar-track"><i style={{ width: `${pct}%` }}/></div></div>; })}</div> : <div className="empty-chart"><Icon name="insights" size={30}/><strong>Your sales signals will appear here</strong><span>Capture your first lead to see pipeline distribution.</span></div>}</div>
              <div className="panel-card readiness-card"><div className="panel-kicker">WORKSPACE READINESS</div><h3>Build momentum, one detail at a time.</h3><p>Great sales conversations reveal context before asking for commitment. Use these discovery areas to guide the next question.</p><div className="readiness-item"><span>Understand the business need</span><strong>01</strong></div><div className="readiness-item"><span>Identify buying timeline</span><strong>02</strong></div><div className="readiness-item"><span>Explore investment range</span><strong>03</strong></div><div className="readiness-item"><span>Offer a relevant walkthrough</span><strong>04</strong></div><button className="text-link" onClick={() => setView("workspace")}>Go to sales workspace <Icon name="arrow" size={14}/></button></div></div>
            <div className="storage-disclaimer"><Icon name="info" size={15}/> Insights are calculated from the leads saved in this browser. They are not organization-wide analytics.</div>
          </div>
        )}

        {view === "settings" && (
          <div className="page-content inner-page settings-page">
            <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> WORKSPACE PREFERENCES</div><h1>Your workspace, <span>your rhythm.</span></h1><p>Configure the AI connection and voice experience.</p></div></div>
            <div className="settings-layout">
              <section className="panel-card settings-card"><div className="settings-section-heading"><div className="settings-icon purple"><Icon name="spark" size={18}/></div><div><h3>AI connection</h3><p>Secure server-side connection to GroqCloud.</p></div></div><div className={`connection-detail ${connection}`}><div className="connection-detail-dot"/><div><strong>{connection === "online" ? "Connected to Groq" : connection === "checking" ? "Checking connection" : connection === "offline" ? "Connection needs attention" : "Connection not tested"}</strong><span>{connectionMessage}</span></div></div><button className="button button-primary" onClick={checkConnection} disabled={connection === "checking"}><Icon name="refresh" size={15}/>{connection === "checking" ? "Testing connection…" : "Test Groq connection"}</button><div className="settings-callout"><Icon name="shield" size={16}/><span>Your Groq key is read only by the server route. It is never sent to the browser. Set it in <code>.env.local</code> locally and Vercel Environment Variables after deployment.</span></div></section>
              <section className="panel-card settings-card"><div className="settings-section-heading"><div className="settings-icon green"><Icon name="volume" size={18}/></div><div><h3>Voice experience</h3><p>Choose how the assistant listens and speaks.</p></div></div><div className="settings-control-row"><div><strong>Read AI replies aloud</strong><span>Automatically speak each new assistant response.</span></div><button className={`toggle ${autoSpeak ? "toggle-on" : ""}`} onClick={() => setAutoSpeak((current) => !current)} aria-label="Toggle voice replies"><i/></button></div><div className="settings-control-row"><div><strong>Voice input language</strong><span>Used by the browser microphone recognition.</span></div><select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value as VoiceLanguage)}><option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option></select></div><div className="voice-compatibility"><Icon name="info" size={15}/><span>Speech-to-text uses the browser Web Speech API and is best supported in Chrome and Edge. Text-to-speech uses the device’s available voices.</span></div><button className="button button-quiet" onClick={() => speakText("Hello! Your CloudFlow voice assistant is ready.")}><Icon name="volume" size={15}/> Test speaker</button></section>
              <section className="panel-card settings-card"><div className="settings-section-heading"><div className="settings-icon blue"><Icon name="building" size={18}/></div><div><h3>Sales profile</h3><p>Default context provided to your AI sales partner.</p></div></div><div className="profile-config"><span>COMPANY</span><strong>{"CloudFlow"}</strong></div><div className="profile-config"><span>PRODUCT</span><strong>CloudFlow CRM</strong></div><div className="profile-config"><span>MODEL</span><strong>GPT-OSS 120B · Free plan limits apply</strong></div><p className="settings-muted">Edit SALES_COMPANY_NAME, SALES_PRODUCT_NAME, and SALES_PRODUCT_DESCRIPTION in your root .env.local file to customize the sales agent.</p></section>
              <section className="panel-card settings-card"><div className="settings-section-heading"><div className="settings-icon amber"><Icon name="shield" size={18}/></div><div><h3>Data & privacy</h3><p>Understand where workspace information is stored.</p></div></div><div className="privacy-point"><Icon name="check" size={15}/><span>API key remains on the server and is not included in client-side code.</span></div><div className="privacy-point"><Icon name="check" size={15}/><span>Chat history and lead records are saved to this browser’s local storage.</span></div><div className="privacy-point"><Icon name="info" size={15}/><span>This demo has no login or shared database. Add authentication and a managed database before using real customer data.</span></div><button className="button button-danger-quiet" onClick={() => { localStorage.removeItem("cloudflow.messages.v1"); localStorage.removeItem("cloudflow.leads.v1"); setMessages([WELCOME_MESSAGE]); setLeads([]); setActiveLead(null); notify("Local demo data cleared from this browser."); }}>Clear local demo data</button></section>
            </div>
          </div>
        )}

        <footer className="footer-bar"><span>© 2026 CloudFlow Sales Studio</span><span><i/> Built for better sales conversations</span><a href="https://console.groq.com/docs/rate-limits" target="_blank" rel="noreferrer">Groq free-plan limits <Icon name="external" size={12}/></a></footer>
      </section>

      {notice && <div className="toast" role="status"><Icon name="info" size={16}/>{notice}</div>}
    </main>
  );
}

function MetricCard({ label, value, note, icon, tone }: { label: string; value: string; note: string; icon: string; tone: string }) {
  return <div className="metric-card panel-card"><div className={`metric-icon metric-${tone}`}><Icon name={icon} size={18}/></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></div>;
}
