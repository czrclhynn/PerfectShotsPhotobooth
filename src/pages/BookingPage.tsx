import { useState } from "react";
import PublicShell from "@/components/PublicShell";
import BookingForm from "@/components/BookingForm";
import { Badge, Button } from "@/components/UI";
import { money } from "@/lib/types";
export default function BookingPage() {
  const [receipt, setReceipt] = useState<{
      reference: string;
      status: string;
      totalAmount: number;
    } | null>(null),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState(false);
  return (
    <PublicShell
      eyebrow="Make it a Perfect Shots event"
      title={receipt ? "REQUEST RECEIVED." : "LET’S MAKE MEMORIES."}
      description={
        receipt
          ? "Your booking request has been saved. Our team will review availability and contact you."
          : "Choose your package, tell us about your event, and send your request. No account needed."
      }
    >
      {receipt ? (
        <div className="ps-receipt aw-card">
          <Badge status={receipt.status} />
          <h2>{receipt.reference}</h2>
          <p>Estimated total: {money(receipt.totalAmount)}</p>
          <p>
            Keep this reference number. Use it with your email or mobile number to check your
            booking. Your date is confirmed only after team review and the required deposit.
          </p>
          {copyError && (
            <p role="status">
              Copy is unavailable in this browser. Select and copy the reference number above.
            </p>
          )}
          <div className="ps-form-footer">
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(receipt.reference);
                  setCopied(true);
                  setCopyError(false);
                } catch {
                  setCopied(false);
                  setCopyError(true);
                }
              }}
            >
              {copied ? "Copied" : "Copy reference"}
            </Button>
            <a className="ps-book-link" href={"#/booking-status?reference=" + receipt.reference}>
              Check booking
            </a>
          </div>
        </div>
      ) : (
        <BookingForm
          onSaved={(value) => {
            setReceipt(value);
            window.scrollTo(0, 0);
          }}
        />
      )}
    </PublicShell>
  );
}
