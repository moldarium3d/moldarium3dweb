import { lazy, Suspense } from 'react';
import { Spin } from 'antd';

export const UserAccountPage = lazy(() => import('./User'));

export default function UserRoute() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          style={{
            display: 'flex',
            minHeight: '60vh',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <Spin />
          Carregando sua conta...
        </div>
      }
    >
      <UserAccountPage />
    </Suspense>
  );
}
