import type { AxiosRequestConfig } from 'axios';

import instance from './instance';

interface ApiCallConfig<Params = object> extends AxiosRequestConfig {
  params?: Params;
}

async function _get<T, Params = object>(
  url: string,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  const response = await instance.get(url, config);

  return response.data;
}

async function _post<T, Body = object, Params = object>(
  url: string,
  data: Body,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  const response = await instance.post(url, data, config);

  return response.data;
}

async function _postForm<T, Body extends FormData, Params = object>(
  url: string,
  data: Body,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  return await instance.postForm(url, data, config);
}

async function _put<T, Body = object, Params = object>(
  url: string,
  data: Body,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  const response = await instance.put(url, data, config);

  return response.data;
}

async function _patch<T, Body = object, Params = object>(
  url: string,
  data: Body,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  const response = await instance.patch(url, data, config);

  return response.data;
}

async function _delete<T, Body = object, Params = object>(
  url: string,
  data: Body,
  config?: ApiCallConfig<Params>,
): Promise<T> {
  const response = await instance.delete(url, { ...config, data });

  return response.data;
}

export { _get, _delete, _put, _post, _postForm, _patch };