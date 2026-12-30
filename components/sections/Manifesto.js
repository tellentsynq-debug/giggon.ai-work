import AgentFace from "@/components/agents/AgentFace";
import { ScrollText } from "@/components/motion/Motion";

const face = (agent) => <AgentFace key={agent} agent={agent} className="mx-[0.08em] inline-block size-[0.82em] translate-y-[0.1em]" />;
const say = (text) => text.split(" ");

/** What Giggy is, in one paragraph that inks itself in as it is read. */
export default function Manifesto() {
  return (
    <section aria-label="What Giggy is" className="shell py-24 lg:py-40">
      <p className="kicker pb-8 lg:pb-12">Real work, real places</p>
      <ScrollText
        className="max-w-[68rem] text-[clamp(1.75rem,1rem+3.1vw,4rem)] font-semibold leading-[1.1] tracking-[-0.04em]"
        parts={[
          ...say("Giggy finds real work at real places: warehouses, events, stores and sites near you. Two agents do the looking."),
          face("clokky"),
          ...say("Clokky finds the shifts you can show up for."),
          face("giggy"),
          ...say("Giggy finds the ones that pay what you need."),
        ]}
      />
    </section>
  );
}
