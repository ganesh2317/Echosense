import { motion } from "framer-motion";
import { MessageSquare, Calendar, UserRound } from "lucide-react";
import GlassCard from "./GlassCard";
import { getAllPeople } from "@/lib/personStore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { format } from "date-fns";

const MemoryTimeline = () => {
  const people = getAllPeople();
  const peopleWithConvos = people.filter((p) => p.conversations && p.conversations.length > 0);

  if (peopleWithConvos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-primary-foreground/50">
        <MessageSquare className="mb-4 h-12 w-12 opacity-20" />
        <p className="text-body font-medium">No conversation memories yet</p>
        <p className="text-caption mt-1">Start a conversation from Camera Memory</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {peopleWithConvos.map((person, pi) => (
        <div key={person.id}>
          <motion.div
            className="mb-4 flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: pi * 0.1 }}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
              <UserRound className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-body font-semibold text-primary">{person.name}</h3>
              <p className="text-[11px] text-muted-foreground">{person.relationship}</p>
            </div>
          </motion.div>

          <div className="relative ml-4 space-y-4 border-l-2 border-border pl-6">
            <Accordion type="single" collapsible className="w-full">
              {person.conversations.map((convo, i) => (
                <motion.div
                  key={convo.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: pi * 0.1 + i * 0.08 }}
                  className="mb-4"
                >
                  <GlassCard className="relative p-0 hover:bg-foreground/40 transition-colors">
                    <div className="absolute -left-[33px] top-6 h-3 w-3 rounded-full border-2 border-background bg-accent" />
                    
                    <AccordionItem value={convo.id} className="border-none">
                      <AccordionTrigger className="px-4 py-4 hover:no-underline [&[data-state=open]>div>div>p]:text-primary">
                        <div className="flex flex-1 items-start gap-3 text-left">
                          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold leading-tight text-primary-foreground transition-colors group-hover:text-primary">
                              {convo.summary}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              <span>{format(new Date(convo.date), "MMM d, h:mm a")}</span>
                            </div>
                            {convo.keyTopics && convo.keyTopics.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {convo.keyTopics.map((topic, idx) => (
                                  <span key={idx} className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary">
                                    {topic}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <div className="mt-2 rounded-lg bg-background/50 p-3 pr-2 border border-border">
                          <p className="text-xs font-semibold text-muted-foreground mb-2">Transcript</p>
                          <div className="max-h-[200px] overflow-y-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-white/10">
                            {convo.messages ? (
                              convo.messages.map((msg, lidx) => {
                                const isMe = msg.speaker === "You";
                                return (
                                  <p key={lidx} className={`text-sm ${isMe ? "text-primary italic" : "text-primary-foreground/90"} leading-relaxed`}>
                                    <span className="font-semibold text-xs opacity-60 mr-1">{msg.speaker}:</span>
                                    {msg.text}
                                  </p>
                                );
                              })
                            ) : (
                              convo.transcript?.split("\n").map((line, lidx) => {
                                const isMe = line.startsWith("You:");
                                if (!line.trim()) return null;
                                return (
                                  <p key={lidx} className={`text-sm ${isMe ? "text-primary italic" : "text-primary-foreground/90"} leading-relaxed`}>
                                    {line}
                                  </p>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </GlassCard>
                </motion.div>
              ))}
            </Accordion>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MemoryTimeline;
