import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Uptime stores, where it lives and what we never do with it.",
  alternates: { canonical: "/privacy/" },
  openGraph: { title: "Uptime Privacy Policy", url: "/privacy/" },
};

export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="28 November 2026">
      <p>Uptime is a learning app built by Team Stack Wars. This page explains what the app stores and why, in plain words.</p>
      <h2>Without an account</h2>
      <p>You can use Uptime without signing in. Your progress, XP, streak, avatar and settings are saved only on your device.</p>
      <h2>With a Google account</h2>
      <p>If you sign in with Google, sign-in is handled by Amazon Cognito. We receive your name, email address and an account ID. We do not see or store your Google password.</p>
      <p>Your progress is then saved to Amazon DynamoDB in the AWS Mumbai region so you can continue on another phone. This includes XP, streak, learning history, quests and game results.</p>
      <h2>Labs and code</h2>
      <ul>
        <li>Each Linux lab is a private container that is deleted when the session ends, along with the files in it.</li>
        <li>Code you run is executed in an isolated environment with no internet access.</li>
        <li>Websites you publish from Web Lab are public at their link until you remove them.</li>
      </ul>
      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell or rent your information.</li>
        <li>We do not show advertising or use advertising trackers.</li>
        <li>We only use your photos or camera when you choose to add a picture to a website you build.</li>
      </ul>
      <h2>This website</h2>
      <p>This site uses no cookies and no analytics. Fonts are served from this site, not from a third party.</p>
      <h2>Children</h2>
      <p>Uptime is designed for students. If you are under 13, please use Uptime with a parent, guardian or teacher.</p>
      <h2>Changes and contact</h2>
      <p>If this changes, we will update this page and the date above first. Questions? Use Help and support in the app. See also the <Link className="text-ink underline" href="/terms/">Terms of Use</Link>.</p>
    </Legal>
  );
}
