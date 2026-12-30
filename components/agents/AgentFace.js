import Image from "next/image";
import { agentImage, agentOf } from "@/lib/agents";

/** An agent's face on its own colour. Decorative: the name always sits beside it in text. */
export default function AgentFace({ agent, className = "size-9" }) {
  const { stage } = agentOf(agent);
  return (
    <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-full ${className}`} style={{ backgroundColor: stage }}>
      <Image src={agentImage(agent, "hello")} alt="" width={800} height={800} sizes="96px" className="absolute left-1/2 top-[6%] w-[118%] max-w-none -translate-x-1/2" />
    </span>
  );
}
