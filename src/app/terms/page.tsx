import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-text-mist hover:text-gold transition-colors text-sm mb-8 min-h-[44px]">
        ← Back to Home
      </Link>
      <h1 className="font-display text-3xl font-bold mb-6">Terms of Service</h1>
      <div className="prose prose-invert text-text-mist text-sm space-y-4">
        <p>By using Nebula Noir, you agree to these terms.</p>
        <p>The AI-generated content in our games is for entertainment purposes only. We do not guarantee the accuracy of AI responses.</p>
        <p>Paid subscriptions are billed monthly and can be cancelled at any time. No refunds for partial months.</p>
        <p>Do not use the service for anything illegal. We reserve the right to suspend accounts that violate these terms.</p>
        <p className="text-text-dim text-xs mt-8">Last updated: May 2026</p>
      </div>
    </div>
  );
}
