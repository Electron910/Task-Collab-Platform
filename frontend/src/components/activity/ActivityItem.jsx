import React from 'react';
import Avatar from '../common/Avatar';
import { ACTIVITY_MESSAGES } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/helpers';

function ActivityItem({ activity }) {
  const user = activity.user;
  const getMessage = () => {
    const msgFn = ACTIVITY_MESSAGES[activity.action];
    if (msgFn) {
      return msgFn(activity.metadata || {});
    }
    return activity.action.replace(/_/g, ' ');
  };

  return (
    <div className="activity-item">
      <Avatar
        name={user?.name || 'Unknown'}
        color={user?.avatar_color}
        size="sm"
      />
      <div className="activity-content">
        <div className="activity-text">
          <strong>{user?.name || 'Unknown'}</strong>{' '}
          {getMessage()}
        </div>
        <div className="activity-time">
          {formatRelativeTime(activity.created_at)}
        </div>
      </div>
    </div>
  );
}

export default ActivityItem;