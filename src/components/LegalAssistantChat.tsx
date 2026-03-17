import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendChatMessage } from "@/lib/services/aiChat";
import LegalTermHighlighter from "@/components/LegalTermHighlighter";

interface Message {
  id: string;
  role: "ai" | "user";
  content: string;
}

interface LegalAssistantChatProps {
  onClaimReady: (data: { nominee: boolean; heirs: number; deathCertificate: boolean; claimantRelation: string }) => void;
}

const QUESTIONS = [
  { key: "nominee", text: "Was there a registered nominee for these assets?", type: "yesno" as const },
  { key: "heirs", text: "How many legal heirs (children/spouse) are currently living?", type: "number" as const },
  { key: "deathCertificate", text: "Do you have the death certificate of the deceased?", type: "yesno" as const },
  { key: "claimantRelation", text: "What is your relationship to the deceased? (e.g., Son, Daughter, Spouse)", type: "text" as const },
];

const LegalAssistantChat = ({ onClaimReady }: LegalAssistantChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [freeChat, setFreeChat] = useState(false);
  const answers = useRef<Record<string, string>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const addAi = (content: string) => {
    setMessages((p) => [...p, { id: Date.now().toString(), role: "ai", content }]);
  };
  const addUser = (content: string) => {
    setMessages((p) => [...p, { id: Date.now().toString(), role: "user", content }]);
  };

  useEffect(() => {
    addAi("Welcome! I'm your AI Legal Assistant. I'll help you gather the information needed to file your claim. Let me ask you a few questions.\n\n" + QUESTIONS[0].text);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const processAnswer = (answer: string) => {
    const q = QUESTIONS[qIndex];
    answers.current[q.key] = answer;
    addUser(answer);

    const nextIdx = qIndex + 1;
    if (nextIdx < QUESTIONS.length) {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        addAi(QUESTIONS[nextIdx].text);
        setQIndex(nextIdx);
      }, 800);
    } else {
      setTyping(true);
      const hasNominee = answers.current.nominee?.toLowerCase().includes("yes");
      const summaryMsg = hasNominee
        ? "Thank you! Since a nominee exists, your docket will be a **Direct Nominee Claim Form** — fewer documents required. You can now generate your claim documents, or ask me any legal questions."
        : "Thank you! Since there is no nominee, the Legal Docket will require a **Legal Heir Affidavit & Indemnity Bond**.\n\n⚠️ Requires signatures from all surviving legal heirs.\n\nYou can now generate your claim documents, or ask me any legal questions.";
      setTimeout(() => {
        setTyping(false);
        addAi(summaryMsg);
        setFreeChat(true);
      }, 800);
    }
  };

  const handleFreeChat = async () => {
    if (!userInput.trim()) return;
    const msg = userInput.trim();
    setUserInput("");
    addUser(msg);
    setTyping(true);
    const response = await sendChatMessage(msg);
    setTyping(false);
    addAi(response);
  };

  const handleGenerate = () => {
    const a = answers.current;
    onClaimReady({
      nominee: a.nominee?.toLowerCase().includes("yes") ?? false,
      heirs: parseInt(a.heirs) || 1,
      deathCertificate: a.deathCertificate?.toLowerCase().includes("yes") ?? false,
      claimantRelation: a.claimantRelation || "Legal Heir",
    });
  };

  const currentQ = QUESTIONS[qIndex];
  const showQControls = !freeChat && qIndex < QUESTIONS.length;

  return (
    <div className="flex flex-col h-full bg-background rounded-xl border border-border shadow-lg overflow-hidden min-h-[500px]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border bg-surface">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <span className="text-sm font-bold text-foreground">HaqSe AI Legal Assistant</span>
          <span className="ml-auto h-2 w-2 rounded-full bg-primary" />
          <span className="text-xs text-muted-foreground">RAG-Powered</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={msg.role === "user" ? "flex justify-end" : "flex items-start gap-3 max-w-[85%]"}
            >
              {msg.role === "ai" && (
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              <div className={msg.role === "ai"
                ? "bg-surface rounded-2xl rounded-tl-sm px-4 py-3"
                : "bg-accent rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%]"
              }>
                <p className={`text-sm leading-relaxed ${msg.role === "ai" ? "text-foreground" : "text-accent-foreground"}`}>
                  <LegalTermHighlighter text={msg.content} />
                </p>
              </div>
              {msg.role === "user" && (
                <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center shrink-0 ml-3">
                  <User className="h-4 w-4 text-accent-foreground" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-surface rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
            </div>
          </motion.div>
        )}

        {/* Structured Q controls */}
        {showQControls && !typing && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="pl-11 flex flex-wrap gap-3 items-center">
            {currentQ.type === "yesno" && (
              <>
                <Button variant="outline" size="sm" onClick={() => processAnswer("Yes")} className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold">Yes</Button>
                <Button variant="outline" size="sm" onClick={() => processAnswer("No")} className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold">No</Button>
              </>
            )}
            {currentQ.type === "number" && (
              <>
                <Input
                  type="number" min={1} max={20} placeholder="Number"
                  value={userInput} onChange={(e) => setUserInput(e.target.value)}
                  className="w-28 h-10 bg-surface border-input"
                />
                <Button size="sm" onClick={() => { processAnswer(userInput); setUserInput(""); }} className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-1.5">
                  <Send className="h-4 w-4" /> Submit
                </Button>
              </>
            )}
            {currentQ.type === "text" && (
              <>
                <Input
                  placeholder="Your answer..."
                  value={userInput} onChange={(e) => setUserInput(e.target.value)}
                  className="w-48 h-10 bg-surface border-input"
                  onKeyDown={(e) => { if (e.key === "Enter" && userInput) { processAnswer(userInput); setUserInput(""); } }}
                />
                <Button size="sm" onClick={() => { processAnswer(userInput); setUserInput(""); }} className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-1.5">
                  <Send className="h-4 w-4" /> Submit
                </Button>
              </>
            )}
          </motion.div>
        )}
      </div>

      {/* Footer for free chat + generate */}
      {freeChat && (
        <div className="border-t border-border p-4 space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Ask any legal question..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleFreeChat(); }}
              className="flex-1 h-10 bg-surface border-input"
            />
            <Button size="sm" onClick={handleFreeChat} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <Button
            onClick={handleGenerate}
            className="w-full h-12 font-bold bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Sparkles className="h-5 w-5" />
            Generate Claim Documents
          </Button>
        </div>
      )}
    </div>
  );
};

export default LegalAssistantChat;
