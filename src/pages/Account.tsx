import { User, Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Account() {
  const { user } = useAuth();

  return (
    <div className="container mx-auto max-w-3xl pt-24 px-4 text-foreground">
      <h1 className="text-3xl font-bold mb-6">My Account</h1>

      <div className="glass rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-primary" />
          <span className="font-medium">
            {user?.user_metadata?.full_name || "Authenticated User"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-primary" />
          <span>{user?.email}</span>
        </div>

        <p className="text-sm text-muted-foreground pt-4">
          You are successfully logged in to VocalBridge.
        </p>
      </div>
    </div>
  );
}
