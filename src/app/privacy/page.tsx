import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-text-mist hover:text-gold transition-colors text-sm mb-8 min-h-[44px]">
        ← Back to Home
      </Link>
      <h1 className="font-display text-3xl font-bold mb-6">Privacy Policy</h1>
      <div className="prose prose-invert text-text-mist text-sm space-y-4">
        <p>Nebula Noir does not sell, share, or track your personal data for advertising purposes.</p>
        <p>We store only the minimum information needed to provide the service: your email address and game progress. All AI conversations are processed through DeepSeek API and are not stored on our servers.</p>
        <p>We use no third-party analytics, no tracking cookies, and no ad networks.</p>
        <p>For questions, contact us at privacy@nebulanoir.com.</p>
        <p className="text-text-dim text-xs mt-8">Last updated: May 2026</p>
      </div>
    </div>
  );
}
