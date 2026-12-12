import LecturePage from '@/components/dashboard-v2/pages/LecturePage';

export default function Page({ params }: { params: { id: string; lectureId: string } }) {
  return <LecturePage key={params.lectureId} id={params.id} lectureId={params.lectureId} />;
}
