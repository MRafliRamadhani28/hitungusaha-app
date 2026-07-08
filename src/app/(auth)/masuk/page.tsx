import { AuthLayout } from "@/components/templates/AuthLayout";
import { AuthCard } from "@/components/organisms/AuthCard";
import { googleEnabled } from "@/lib/env";

export default function MasukPage() {
  return (
    <AuthLayout>
      <AuthCard initialMode="login" googleEnabled={googleEnabled} />
    </AuthLayout>
  );
}
