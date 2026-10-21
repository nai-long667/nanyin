import { useState, useCallback } from 'react';

interface ErrorState {
  message: string;
  code?: string;
  details?: string;
}

/**
 * 错误处理 Hook
 * 用于统一管理异步操作的错误状态
 */
export function useErrorHandler() {
  const [error, setError] = useState<ErrorState | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleError = useCallback((err: unknown, defaultMessage = '操作失败') => {
    let errorMessage = defaultMessage;
    let errorCode: string | undefined;
    let errorDetails: string | undefined;

    if (err instanceof Error) {
      errorMessage = err.message;
      errorDetails = err.stack;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else if (err && typeof err === 'object') {
      const errorObj = err as Record<string, unknown>;
      errorMessage = String(errorObj.message || errorObj.error || defaultMessage);
      errorCode = String(errorObj.code || '');
    }

    setError({
      message: errorMessage,
      code: errorCode,
      details: errorDetails
    });

    // 控制台输出错误信息
    console.error('Error handled:', err);
  }, []);

  const withErrorHandling = useCallback(async <T,>(
    asyncFn: () => Promise<T>,
    options: {
      onSuccess?: (data: T) => void;
      onError?: (error: ErrorState) => void;
      successMessage?: string;
      errorMessage?: string;
    } = {}
  ): Promise<T | null> => {
    const { onSuccess, onError, successMessage, errorMessage } = options;
    
    setIsLoading(true);
    clearError();

    try {
      const result = await asyncFn();
      
      if (successMessage) {
        // 可以在这里添加 toast 提示
        console.log(successMessage);
      }
      
      onSuccess?.(result);
      return result;
    } catch (err) {
      handleError(err, errorMessage);
      onError?.(error || { message: errorMessage || '操作失败' });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearError, handleError, error]);

  return {
    error,
    isLoading,
    clearError,
    handleError,
    withErrorHandling,
    setError
  };
}

export default useErrorHandler;
