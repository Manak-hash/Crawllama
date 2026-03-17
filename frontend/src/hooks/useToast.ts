import { success, error, warning, info, toast } from '@/lib/toast';

export function useToast() {
  return {
    success,
    error,
    warning,
    info,
    toast,
  };
}
