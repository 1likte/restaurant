'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const SECRET_CODE = 'bxq912qizky';

export default function SecretAdminTrigger() {
  const router = useRouter();
  const bufferRef = useRef('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1) return;

      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(
        -SECRET_CODE.length
      );
      if (bufferRef.current === SECRET_CODE) {
        bufferRef.current = '';
        router.push('/admin/login');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  return null;
}
