import { useContext, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';

const useApi = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useApi must be used within AuthProvider');
  const { token } = context;

  const get = useCallback((url: string) => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    return axios.get(`/api${url}`, config);
  }, [token]);

  const post = useCallback((url: string, data: any) => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    return axios.post(`/api${url}`, data, config);
  }, [token]);

  const put = useCallback((url: string, data: any) => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    return axios.put(`/api${url}`, data, config);
  }, [token]);

  const del = useCallback((url: string) => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    return axios.delete(`/api${url}`, config);
  }, [token]);

  return { get, post, put, del };
};


export default useApi;

