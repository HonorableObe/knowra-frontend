import { useParams } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import Button from "../components/ui/Button";

// Placeholder for footer pages (About, Terms, Privacy…) until real content exists
export default function StaticPage() {
  const { slug } = useParams();
  const title = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return (
    <AuthLayout title={title} subtitle="This page is coming soon.">
      <Button to="/" variant="secondary" block>Back to home</Button>
    </AuthLayout>
  );
}
