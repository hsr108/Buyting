import useApi from './useApi';
import api from '../services/api';
import attempt from '../utils/attempt';
import showToast from '../utils/showToast';

export default function useAddressBook() {
  const { data, error, loading, reload } = useApi('/user/addresses');

  const change = async (request) => {
    const result = await attempt(request);
    if (result.success) {
      showToast(result.message);
      reload();
    }
    return result;
  };

  const save = ({ _id, ...address }) =>
    change(() => (_id ? api.put(`/user/addresses/${_id}`, address) : api.post('/user/addresses', address)));
  const remove = (id) => change(() => api.delete(`/user/addresses/${id}`));
  const makeDefault = (id) => change(() => api.patch(`/user/addresses/${id}/default`));

  return { addresses: data || [], error, loading, save, remove, makeDefault };
}
