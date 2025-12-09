import { useState, useEffect, useCallback } from 'react';

const useApi = (apiFunction, options = {}) => {
  const {
    manual = false,
    initialData = null,
    onSuccess,
    onError,
    immediate = true,
    params = {},
  } = options;

  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(!manual && immediate);
  const [status, setStatus] = useState('idle');

  const execute = useCallback(async (callParams = {}) => {
    if (!apiFunction) return;

    setLoading(true);
    setStatus('loading');
    setError(null);

    try {
      const response = await apiFunction({ ...params, ...callParams });
      
      setData(response);
      setStatus('success');
      
      if (onSuccess) {
        onSuccess(response);
      }

      return response;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'خطای ناشناخته';
      setError(errorMessage);
      setStatus('error');
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, params, onSuccess, onError]);

  // برای درخواست‌های خودکار
  useEffect(() => {
    if (!manual && immediate) {
      execute();
    }
  }, [manual, immediate, execute]);

  // refetch تابع
  const refetch = useCallback(() => {
    return execute();
  }, [execute]);

  // mutate تابع برای به‌روزرسانی دستی دیتا
  const mutate = useCallback((newData, options = {}) => {
    const { optimistic = false, revalidate = true } = options;

    if (optimistic) {
      const previousData = data;
      setData(newData);
      
      if (revalidate) {
        execute().catch(() => {
          // اگر درخواست fail شد، دیتای قبلی رو برگردون
          setData(previousData);
        });
      }
    } else {
      setData(newData);
    }
  }, [data, execute]);

  return {
    data,
    error,
    loading,
    status,
    execute,
    refetch,
    mutate,
    isIdle: status === 'idle',
    isPending: status === 'loading',
    isSuccess: status === 'success',
    isError: status === 'error',
  };
};

// هوک برای GET درخواست‌ها
export const useGet = (url, options = {}) => {
  const getApi = useCallback(async ({ params = {} } = {}) => {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...params,
    });

    if (!response.ok) {
      throw new Error(`خطا در دریافت داده: ${response.status}`);
    }

    return response.json();
  }, [url, options.headers]);

  return useApi(getApi, options);
};

// هوک برای POST درخواست‌ها
export const usePost = (url, options = {}) => {
  const postApi = useCallback(async ({ data = {}, params = {} } = {}) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...params,
    });

    if (!response.ok) {
      throw new Error(`خطا در ارسال داده: ${response.status}`);
    }

    return response.json();
  }, [url, options.headers]);

  return useApi(postApi, { manual: true, ...options });
};

// هوک برای PUT درخواست‌ها
export const usePut = (url, options = {}) => {
  const putApi = useCallback(async ({ data = {}, params = {} } = {}) => {
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...params,
    });

    if (!response.ok) {
      throw new Error(`خطا در به‌روزرسانی داده: ${response.status}`);
    }

    return response.json();
  }, [url, options.headers]);

  return useApi(putApi, { manual: true, ...options });
};

// هوک برای DELETE درخواست‌ها
export const useDelete = (url, options = {}) => {
  const deleteApi = useCallback(async ({ params = {} } = {}) => {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...params,
    });

    if (!response.ok) {
      throw new Error(`خطا در حذف داده: ${response.status}`);
    }

    return response.json();
  }, [url, options.headers]);

  return useApi(deleteApi, { manual: true, ...options });
};

export default useApi;