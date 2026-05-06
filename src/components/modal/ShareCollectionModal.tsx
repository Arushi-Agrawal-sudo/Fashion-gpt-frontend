
import { useState, useEffect, type FC } from 'react';
import { IoMdClose } from 'react-icons/io';
import { IoShareSocialOutline } from 'react-icons/io5';
import { MdPersonAdd, MdPersonRemove } from 'react-icons/md';

import { useAuth } from '@context/AuthContext';
import { apiListUsers, apiShareCollection } from '@network/apiCalls';
import type { ShareCollectionModalProps } from '@ts/modal';
import type { UserInfo } from '@ts/api';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@constants/query';

import Modal from '.';

const ShareCollectionModal: FC<ShareCollectionModalProps> = ({ collection }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [pendingUser, setPendingUser] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [pendingPerm, setPendingPerm] = useState<Record<string, 'view' | 'edit'>>({});

  // sharedWith might be undefined in old data
  const sharedWith: string[] = collection.sharedWith ?? [];
  const sharedPermissions: Record<string, 'view' | 'edit'> = collection.sharedPermissions ?? {};

  useEffect(() => {
    apiListUsers()
      .then(setUsers)
      .catch(() => setError('Could not load users.'))
      .finally(() => setLoadingUsers(false));
  }, []);

  const handleToggle = async (targetUser: UserInfo) => {
    const isAlreadyShared = sharedWith.includes(targetUser.userId);
    const action = isAlreadyShared ? 'remove' : 'add';
    setPendingUser(targetUser.userId);
    setError('');
    try {
      await apiShareCollection(collection.collectionId, {
        target_username: targetUser.username,
        action,
        permission: !isAlreadyShared
          ? (pendingPerm[targetUser.userId] ?? 'view')
          : undefined,
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });
      Modal.close();
    } catch (e: any) {
      setError(e?.response?.data?.error?.message ?? 'Something went wrong.');
    } finally {
      setPendingUser(null);
    }
  };

  const handleChangePermission = async (targetUser: UserInfo, nextPerm: 'view' | 'edit') => {
    // Promote/demote by calling action='add' with the new permission
    setPendingUser(targetUser.userId);
    setError('');
    try {
      await apiShareCollection(collection.collectionId, {
        target_username: targetUser.username,
        action: 'add',
        permission: nextPerm,
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });
      Modal.close();
    } catch (e: any) {
      setError(e?.response?.data?.error?.message ?? 'Something went wrong.');
    } finally {
      setPendingUser(null);
    }
  };

  return (
    <div className='w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl'>
      {/* Header */}
      <div className='mb-5 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <IoShareSocialOutline className='text-xl text-purple-500' />
          <h2 className='text-lg font-semibold text-gray-900'>
            Share "{collection.name}"
          </h2>
        </div>
        <button
          onClick={() => Modal.close()}
          className='rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600'
        >
          <IoMdClose className='text-xl' />
        </button>
      </div>

      <p className='mb-2 text-sm text-gray-500'>Choose who can access this collection:</p>
      <div className='mb-4'>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search users by username'
          className='w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100'
        />
      </div>

      {error && (
        <p className='mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-500'>
          {error}
        </p>
      )}

      {/* Manual user id/username share */}
      <div className='mb-3 flex items-center gap-2'>
        <input
          placeholder='Type username (e.g., admin02)'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className='flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100'
        />
        <button
          onClick={async () => {
            if (!query.trim()) return;
            setPendingUser(query);
            setError('');
            try {
              await apiShareCollection(collection.collectionId, {
                target_username: query.trim(),
                action: 'add',
                permission: pendingPerm[query] ?? 'view',
              });
              queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });
              Modal.close();
            } catch (e: any) {
              setError(e?.response?.data?.error?.message ?? 'Something went wrong.');
            } finally {
              setPendingUser(null);
            }
          }}
          className='rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-700'
        >
          Share
        </button>
      </div>

      {loadingUsers ? (
        <p className='py-6 text-center text-sm text-gray-400'>Loading users…</p>
      ) : users.length === 0 ? (
        <p className='py-6 text-center text-sm text-gray-400'>No other users found.</p>
      ) : (
        <ul className='divide-y divide-gray-100'>
          {users
            .filter((u) => u.username.toLowerCase().includes(query.toLowerCase()))
            .map((u) => {
              const isShared = sharedWith.includes(u.userId);
              const isPending = pendingUser === u.userId;
              const currentPerm = sharedPermissions[u.userId] ?? 'view';
              return (
                <li key={u.userId} className='flex items-center justify-between py-3'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-semibold text-purple-600'>
                      {u.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className='text-sm font-medium text-gray-800'>{u.username}</p>
                      {isShared && (
                        <p className='text-xs text-purple-500'>
                          Has access · {currentPerm === 'edit' ? 'Editor' : 'Viewer'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    {!isShared ? (
                      <select
                        className='rounded-md border border-gray-200 px-2 py-1 text-xs'
                        value={pendingPerm[u.userId] ?? 'view'}
                        onChange={(e) =>
                          setPendingPerm((prev) => ({ ...prev, [u.userId]: e.target.value as 'view' | 'edit' }))
                        }
                      >
                        <option value='view'>Viewer</option>
                        <option value='edit'>Editor</option>
                      </select>
                    ) : (
                      <select
                        className='rounded-md border border-gray-200 px-2 py-1 text-xs'
                        value={currentPerm}
                        onChange={(e) => handleChangePermission(u, e.target.value as 'view' | 'edit')}
                        disabled={isPending}
                      >
                        <option value='view'>Viewer</option>
                        <option value='edit'>Editor</option>
                      </select>
                    )}
                    <button
                      onClick={() => handleToggle(u)}
                      disabled={isPending}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 ${
                        isShared
                          ? 'bg-red-50 text-red-500 hover:bg-red-100'
                          : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
                      }`}
                    >
                      {isShared ? (
                        <>
                          <MdPersonRemove className='text-sm' />
                          {isPending ? 'Removing…' : 'Remove'}
                        </>
                      ) : (
                        <>
                          <MdPersonAdd className='text-sm' />
                          {isPending ? 'Sharing…' : 'Share'}
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
        </ul>
      )}

      <div className='mt-5 flex justify-end'>
        <button
          onClick={() => Modal.close()}
          className='rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200'
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default ShareCollectionModal;