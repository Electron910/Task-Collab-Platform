import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchActivities } from '../../store/slices/activitySlice';
import ActivityItem from './ActivityItem';
import Loading from '../common/Loading';
import Pagination from '../common/Pagination';
import '../../styles/common.css';

function ActivityFeed({ boardId }) {
  const dispatch = useDispatch();
  const { activities, pagination, loading } = useSelector(state => state.activities);

  useEffect(() => {
    if (boardId) {
      dispatch(fetchActivities({ boardId, params: { page: 1, limit: 20 } }));
    }
  }, [boardId, dispatch]);

  const handlePageChange = (page) => {
    dispatch(fetchActivities({ boardId, params: { page, limit: 20 } }));
  };

  if (loading) return <Loading />;

  if (!activities || activities.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-tertiary)' }}>
        No activity yet
      </div>
    );
  }

  return (
    <div>
      <div className="activity-feed">
        {activities.map(activity => (
          <ActivityItem key={activity.id} activity={activity} />
        ))}
      </div>
      <Pagination pagination={pagination} onPageChange={handlePageChange} />
    </div>
  );
}

export default ActivityFeed;