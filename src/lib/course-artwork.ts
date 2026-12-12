type CourseArtwork = {
  name: string;
  subject?: string | null;
  academicTerm?: string | null;
  bannerUrl?: string | null;
};

export function courseArtwork(course: CourseArtwork, general = false): string {
  if (course.bannerUrl) return course.bannerUrl;
  const label = [course.academicTerm, course.subject, course.name].filter(Boolean).join(' ').toLowerCase();
  if (label.includes('crash')) return '/store-art/store-course.webp';
  if (/re-?attempt/.test(label)) return '/store-art/term-reattempt.webp';
  if (label.includes('qualifier')) return '/store-art/term-qualifier.webp';
  if (label.includes('diploma')) return '/store-art/term-diploma.webp';
  if (label.includes('degree')) return '/store-art/term-degree.webp';
  if (label.includes('foundation')) return '/store-art/term-foundation.webp';
  return general ? '/store-art/term-general.webp' : '/store-art/store-course.webp';
}
