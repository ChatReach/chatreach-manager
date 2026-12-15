import GoogleCallback from '@/components/auth/GoogleCallback';

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const toSingleValue = (value: string | string[] | undefined) => (typeof value === 'string' ? value : '');

export default async function GoogleCallbackPage({ searchParams }: Props) {
  const { state, code } = await searchParams;

  return <GoogleCallback state={toSingleValue(state)} code={toSingleValue(code)} />;
}
