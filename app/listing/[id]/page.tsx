import { redirect } from 'next/navigation';

export default function LegacyListingRedirect({
  params
}: {
  params: { id: string };
}) {
  redirect(`/classifieds/${encodeURIComponent(params.id)}`);
}
