import { AuthLayout } from "@/components/templates/AuthLayout";
import { AuthCard } from "@/components/organisms/AuthCard";
import { googleEnabled } from "@/lib/env";

export default function DaftarPage() {
  return (
    <AuthLayout>
      <AuthCard initialMode="register" googleEnabled={googleEnabled} />
    </AuthLayout>
  );
}
