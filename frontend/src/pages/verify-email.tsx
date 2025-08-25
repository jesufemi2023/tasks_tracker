import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { verifyEmail } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token"); // token from backend link

  const handleVerify = async () => {
    if (!token) {
      setStatus("Invalid or missing token.");
      return;
    }

    setLoading(true);
    try {
      await verifyEmail(token);
      setStatus("✅ Email verified successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setStatus("❌ Verification failed. Token may be invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-[400px] shadow-lg">
        <CardContent className="p-6 text-center">
          <h2 className="text-xl font-bold mb-4">Verify Your Email</h2>
          {status ? (
            <p className="mb-4">{status}</p>
          ) : (
            <p className="mb-4">Click below to verify your email.</p>
          )}

          <div className="flex flex-col gap-3">
            <Button onClick={handleVerify} disabled={loading}>
              {loading ? "Verifying..." : "Verify Email"}
            </Button>

            {/* Resend Verification Email button */}
            <Button
              variant="outline"
              onClick={() => navigate("/resend-verification")}
            >
              Resend Verification Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
