import { useProfile } from "../../context/ProfileContext";
import ProfileView from "../../components/app/ProfileView";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";

export default function MyProfile() {
  const { profile, hasProfile, loading, error, reload } = useProfile();
  if (loading) return <Spinner full />;
  if (error) return <div className="page-narrow"><Alert>{error}</Alert><Button variant="secondary" size="sm" onClick={reload}>Try again</Button></div>;
  if (!hasProfile) {
    return (
      <div className="page-narrow center-col">
        <h1 className="page-title">You don't have a profile yet</h1>
        <p className="muted">Create one so people can find you and see your work.</p>
        <Button to="/app/profile/edit" size="sm">Create your profile</Button>
      </div>
    );
  }
  return <ProfileView profile={profile} isOwner />;
}
