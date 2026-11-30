import { Hero } from "@/components/home/Hero";
import { CommandMarquee } from "@/components/home/Marquee";
import { Statement } from "@/components/home/Statement";
import { Tour } from "@/components/home/Tour";
import { Path } from "@/components/home/Path";
import { Arena } from "@/components/home/Arena";
import { Cloud } from "@/components/home/Cloud";
import { Habit } from "@/components/home/Habit";
import { Voices } from "@/components/home/Voices";
import { GetIt } from "@/components/home/GetIt";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";

export default function Home() {
  return (
    <>
      <Hero />
      <CommandMarquee />
      <Statement />
      <Tour />
      <Path />
      <Arena />
      <Cloud />
      <Habit />
      <Voices />
      <GetIt />
      <Faq />
      <FinalCta />
    </>
  );
}
