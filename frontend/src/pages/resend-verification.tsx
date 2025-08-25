import { useState } from "react";
import { resendVerification } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    setLoading(true);
    try {
      await resendVerification(email);
      setStatus("✅ Verification email sent successfully.");
    } catch (error) {
      setStatus("❌ Failed to resend verification email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-[400px] shadow-lg">
        <CardContent className="p-6 text-center">
          <h2 className="text-xl font-bold mb-4">Resend Verification Email</h2>
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4"
          />
          {status && <p className="mb-4">{status}</p>}
          <Button onClick={handleResend} disabled={loading}>
            {loading ? "Sending..." : "Resend Email"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
