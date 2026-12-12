import CourseDetailPage from '@/components/dashboard-v2/pages/CourseDetailPage';

export default function Page({ params, searchParams }: { params: { id: string }; searchParams: { week?: string } }) {
  const week = Number(searchParams.week) || undefined;
  return <CourseDetailPage key={`${params.id}-${week ?? ''}`} id={params.id} week={week} />;
}
