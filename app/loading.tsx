import { Loader } from '@/components/Loader';

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4">
      <Loader text="orang sabar di sayang tuhan…" />
    </div>
  );
}
