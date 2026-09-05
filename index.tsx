import React, { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type Contact = { id: string; name: string; initials: string; code: string; online: boolean; tone: string };
type ChatMessage = { id: string; text: string; mine: boolean; readAt: number };

const contacts: Contact[] = [
  { id: "mila", name: "Мила Орлова", initials: "МО", code: "482913", online: true, tone: "violet" },
  { id: "ivan", name: "Иван Петров", initials: "ИП", code: "715204", online: false, tone: "blue" },
  { id: "sonya", name: "Соня Власова", initials: "СВ", code: "304816", online: true, tone: "peach" },
];

const Icon = ({ name, size = 20 }: { name: "lock" | "plus" | "search" | "phone" | "send" | "arrow" | "mic" | "micOff" | "hangup" | "close"; size?: number }) => {
  const paths: Record<string, React.ReactNode> = {
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>, plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>, phone: <path d="M6.5 3.5h2.7l1.4 4-1.8 1.5a14.8 14.8 0 0 0 6.2 6.2l1.5-1.8 4 1.4v2.7c0 1.1-.9 2-2 2C10.2 19.5 4.5 13.8 4.5 5.5c0-1.1.9-2 2-2Z"/>,
    send: <><path d="m21 3-8.6 18-2.7-7.7L2 10.6 21 3Z"/><path d="m9.7 13.3 4.1-4.1"/></>, arrow: <path d="m15 18-6-6 6-6"/>, mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></>,
    micOff: <><path d="m4 4 16 16"/><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 12 5M12 18v3M8 21h8"/></>, hangup: <path d="M5 15.5c4.3-3.6 9.7-3.6 14 0l-2.1 3.1-3-1.1v-2.2a6.8 6.8 0 0 0-3.8 0v2.2l-3 1.1L5 15.5Z"/>, close: <path d="m6 6 12 12M18 6 6 18"/>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [isRegister, setIsRegister] = useState(false);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({
    mila: [{ id: "hello", text: "Привет! Всё в порядке?", mine: false, readAt: Date.now() }]
  });
  const [draft, setDraft] = useState("");
  const [finder, setFinder] = useState(false);
  const [code, setCode] = useState("");
  const [calling, setCalling] = useState(false);
  const [muted, setMuted] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const currentMessages = selected ? messages[selected.id] || [] : [];
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [selected, messages]);
  useEffect(() => {
    const clear = window.setInterval(() => setMessages(prev => {
      const now = Date.now(); const next: Record<string, ChatMessage[]> = {};
      Object.entries(prev).forEach(([id, list]) => next[id] = list.filter(message => now - message.readAt < 60_000));
      return next;
    }), 1000);
    return () => clearInterval(clear);
  }, []);

  const searchResult = useMemo(() => contacts.find(contact => contact.code === code), [code]);
  const submitAuth = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); setAccount(String(data.get("login") || "Вы")); };
  const send = (event: FormEvent) => {
    event.preventDefault(); if (!selected || !draft.trim()) return;
    const message = { id: crypto.randomUUID(), text: draft.trim(), mine: true, readAt: Date.now() };
    setMessages(previous => ({ ...previous, [selected.id]: [...(previous[selected.id] || []), message] })); setDraft("");
  };

  if (!account) return <main className="auth-shell"><div className="auth-glow"/><section className="auth-card">
    <div className="brand-mark"><Icon name="lock" size={23}/></div><p className="eyebrow">PRIVATE CONNECTION</p>
    <h1>{isRegister ? "Создать аккаунт" : "Добро пожаловать"}</h1><p className="auth-copy">{isRegister ? "Ваши ключи будут созданы только на этом устройстве." : "Войдите, чтобы продолжить общение."}</p>
    <form onSubmit={submitAuth}><label>Логин<input required name="login" placeholder="Введите логин" autoComplete="username"/></label><label>Пароль<input required name="password" type="password" placeholder="Введите пароль" autoComplete={isRegister ? "new-password" : "current-password"}/></label><button className="primary" type="submit">{isRegister ? "Создать аккаунт" : "Войти"}</button></form>
    <button className="text-button" onClick={() => setIsRegister(!isRegister)}>{isRegister ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Создать"}</button><div className="secure-note"><Icon name="lock" size={14}/> Сквозное шифрование</div>
  </section></main>;

  return <main className="app-shell">
    <aside className={`sidebar ${selected ? "mobile-hidden" : ""}`}><header className="side-header"><div><div className="brand"><span className="tiny-mark"><Icon name="lock" size={14}/></span> hush</div><p>Ваш код <strong>189 462</strong></p></div><button className="icon-button" aria-label="Найти контакт" onClick={() => setFinder(true)}><Icon name="plus"/></button></header>
      <div className="contacts-label">КОНТАКТЫ <span>{contacts.length}</span></div><div className="contact-list">{contacts.map(contact => <button className={`contact ${selected?.id === contact.id ? "active" : ""}`} key={contact.id} onClick={() => setSelected(contact)}><span className={`avatar ${contact.tone}`}>{contact.initials}</span><span className="contact-name">{contact.name}<small>{contact.online ? "в сети" : "не в сети"}</small></span>{contact.online && <i className="online-dot"/>}</button>)}</div><footer><span className="me-avatar">{account.slice(0, 1).toUpperCase()}</span><span>{account}</span><Icon name="lock" size={14}/></footer></aside>
    <section className={`conversation ${!selected ? "empty" : ""}`}>{selected ? <>
      <header className="chat-header"><button className="back-button" onClick={() => setSelected(null)}><Icon name="arrow"/></button><span className={`avatar small ${selected.tone}`}>{selected.initials}</span><div><b>{selected.name}</b><small>{selected.online ? "в сети" : "не в сети"}</small></div><button className="call-button" onClick={() => setCalling(true)} aria-label="Позвонить"><Icon name="phone" size={19}/></button></header>
      <div className="encryption-banner"><Icon name="lock" size={14}/> Сообщения защищены сквозным шифрованием</div><div className="messages">{currentMessages.map(message => <div className={`bubble ${message.mine ? "mine" : ""}`} key={message.id}>{message.text}<time>{message.mine ? "прочитано · " : ""}сейчас</time></div>)}<div ref={endRef}/></div>
      <form className="composer" onSubmit={send}><input value={draft} onChange={e => setDraft(e.target.value)} maxLength={500} placeholder="Сообщение" aria-label="Сообщение"/><button disabled={!draft.trim()} aria-label="Отправить"><Icon name="send" size={19}/></button></form><p className="expiry">Сообщения исчезают через минуту после прочтения</p>
    </> : <div className="empty-content"><span className="empty-lock"><Icon name="lock" size={30}/></span><h2>Ваши разговоры — только ваши</h2><p>Выберите контакт, чтобы начать защищённое общение.</p></div>}</section>
    {finder && <div className="modal-backdrop"><section className="modal"><button className="modal-close" onClick={() => { setFinder(false); setCode(""); }}><Icon name="close"/></button><span className="modal-icon"><Icon name="search"/></span><h2>Найти контакт</h2><p>Введите его шестизначный код.</p><input className="code-input" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoFocus placeholder="000000"/>{searchResult && <button className="found-contact" onClick={() => { setSelected(searchResult); setFinder(false); setCode(""); }}><span className={`avatar small ${searchResult.tone}`}>{searchResult.initials}</span><span>{searchResult.name}<small>Добавить в контакты</small></span><Icon name="plus" size={18}/></button>}</section></div>}
    {calling && selected && <div className="call-screen"><div className="call-top"><span className="tiny-mark"><Icon name="lock" size={14}/></span> защищённый звонок</div><div className={`call-avatar ${selected.tone}`}>{selected.initials}<i/></div><h2>{selected.name}</h2><p>Соединение…</p><div className="sound-wave"><span/><span/><span/><span/><span/><span/><span/></div><div className="call-actions"><button className={`round-action ${muted ? "muted" : ""}`} onClick={() => setMuted(!muted)}><Icon name={muted ? "micOff" : "mic"}/><small>{muted ? "Включить" : "Микрофон"}</small></button><button className="round-action end" onClick={() => setCalling(false)}><Icon name="hangup"/><small>Завершить</small></button></div></div>}
  </main>;
}

createRoot(document.getElementById("root")!).render(<App />);
