import { useCallback } from 'react';
import { PROFILE } from '../data/profile';

export function useResumeDownload(onNotify) {
  return useCallback(async () => {
    try {
      const response = await fetch(PROFILE.resumePath, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';

      if (response.ok && contentType.includes('application/pdf')) {
        const link = document.createElement('a');
        link.href = PROFILE.resumePath;
        link.download = PROFILE.resumeFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        onNotify?.({
          type: 'success',
          title: 'Resume Download Started',
          message: `${PROFILE.resumeFilename} is downloading.`,
        });
        return;
      }
    } catch {
      // Handled gracefully below
    }

    onNotify?.({
      type: 'info',
      title: 'Resume File Not Added Yet',
      message: `Place your PDF at public${PROFILE.resumePath} to enable instant downloads.`,
    });
  }, [onNotify]);
}
