import Image from "next/image";
import Page from "@/components/motion/Page";
import { Reveal, Words } from "@/components/motion/Motion";

export default function AuthPage({ title, text, agent = "giggy", buddy, stage, children }) {
  return (
    <Page className="grid lg:min-h-[calc(100dvh-72px)] lg:grid-cols-2">
      <div className="relative flex flex-col justify-between overflow-hidden px-5 pt-10 lg:px-14 lg:pt-16" style={{ backgroundColor: stage }}>
        <div className="relative z-10 flex flex-col gap-4">
          <Words as="h1" now text={title} className="text-display font-bold" />
          <p className="max-w-[28rem] text-lead">{text}</p>
        </div>
        <Image
          src={`/agents/${agent}/${buddy}.webp`}
          alt=""
          width={800}
          height={800}
          priority
          sizes="(width >= 64rem) 36rem, 14rem"
          className="mx-auto -mb-2 w-52 select-none lg:-mb-4 lg:w-[min(34rem,58dvh)]"
        />
      </div>
      <div className="flex items-center justify-center px-5 py-12 lg:px-14">
        <Reveal className="w-full max-w-[29rem]">{children}</Reveal>
      </div>
    </Page>
  );
}
