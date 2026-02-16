const { Activity, User } = require('../models');
const { getPaginationParams, buildPaginationResponse } = require('../utils/helpers');

class ActivityService {
  static async log({ board_id, user_id, action, entity_type, entity_id, metadata }) {
    return Activity.create({
      board_id,
      user_id,
      action,
      entity_type,
      entity_id,
      metadata
    });
  }

  static async getActivities(boardId, query) {
    const { page, limit, offset } = getPaginationParams(query);

    const { count, rows } = await Activity.findAndCountAll({
      where: { board_id: boardId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'avatar_color']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return {
      activities: rows,
      pagination: buildPaginationResponse(count, page, limit)
    };
  }
}

module.exports = ActivityService;