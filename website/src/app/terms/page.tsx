import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The simple rules for using Uptime and its labs.",
  alternates: { canonical: "/terms/" },
  openGraph: { title: "Uptime Terms of Use", url: "/terms/" },
};

export default function Terms() {
  return (
    <Legal title="Terms of Use" updated="28 November 2026">
      <p>By using Uptime you agree to these terms. They are short on purpose.</p>
      <h2>1. Use the labs to learn</h2>
      <p>The Linux lab, code runner, design lab and Web Lab are for learning. Do not use them to attack other systems, mine cryptocurrency, send spam or host anything illegal or harmful.</p>
      <h2>2. Fair limits</h2>
      <p>Lab sessions have time and concurrency limits so the service stays affordable for everyone. We may end a session that breaks these terms.</p>
      <h2>3. Your account</h2>
      <p>You can use Uptime without an account. If you sign in with Google, keep your account to yourself. You are responsible for what happens under it.</p>
      <h2>4. Published websites</h2>
      <p>Sites you publish from Web Lab are public. Only publish what you have the right to share. We may remove a site that breaks these terms.</p>
      <h2>5. Your content</h2>
      <p>What you create in Uptime, such as your avatar, code and websites, stays yours. You give us permission to store and show it only as needed to run the app for you.</p>
      <h2>6. Our content</h2>
      <p>The Uptime name, Byte, the lessons, artwork and app design belong to the Uptime team. Please do not copy or redistribute them without permission.</p>
      <h2>7. Availability</h2>
      <p>Uptime is provided as it is, without guarantees. Features may change, pause or stop, and to the extent the law allows we are not responsible for loss caused by using or being unable to use it.</p>
      <h2>8. Changes and contact</h2>
      <p>We may update these terms and will change the date above when we do. Questions? Use Help and support in the app. See also the <Link className="text-ink underline" href="/privacy/">Privacy Policy</Link>.</p>
    </Legal>
  );
}
