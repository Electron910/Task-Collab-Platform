require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User, Board, BoardMember, List, Task, Activity } = require('../src/models');

async function seed() {
  try {
    console.log('🌱 Seeding database...');
    await sequelize.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);


    await sequelize.sync({ force: true });

    // Create users
    const user1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });

    const user2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123'
    });

    const user3 = await User.create({
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password: 'password123'
    });

    console.log('✅ Users created');

    // Create boards
    const board1 = await Board.create({
      title: 'Project Alpha',
      description: 'Main project board for Alpha initiative',
      background_color: '#6366f1',
      owner_id: user1.id
    });

    const board2 = await Board.create({
      title: 'Marketing Campaign',
      description: 'Q4 Marketing campaign planning',
      background_color: '#ec4899',
      owner_id: user1.id
    });

    const board3 = await Board.create({
      title: 'Bug Tracker',
      description: 'Track and resolve bugs',
      background_color: '#ef4444',
      owner_id: user2.id
    });

    console.log('✅ Boards created');

    // Add members
    await BoardMember.bulkCreate([
      { board_id: board1.id, user_id: user1.id, role: 'owner' },
      { board_id: board1.id, user_id: user2.id, role: 'admin' },
      { board_id: board1.id, user_id: user3.id, role: 'member' },
      { board_id: board2.id, user_id: user1.id, role: 'owner' },
      { board_id: board2.id, user_id: user2.id, role: 'member' },
      { board_id: board3.id, user_id: user2.id, role: 'owner' },
      { board_id: board3.id, user_id: user1.id, role: 'member' },
      { board_id: board3.id, user_id: user3.id, role: 'member' }
    ]);

    console.log('✅ Board members added');

    // Create lists for board 1
    const list1 = await List.create({
      title: 'To Do',
      board_id: board1.id,
      position: 65536
    });

    const list2 = await List.create({
      title: 'In Progress',
      board_id: board1.id,
      position: 131072
    });

    const list3 = await List.create({
      title: 'Review',
      board_id: board1.id,
      position: 196608
    });

    const list4 = await List.create({
      title: 'Done',
      board_id: board1.id,
      position: 262144
    });

    // Create lists for board 2
    const list5 = await List.create({
      title: 'Ideas',
      board_id: board2.id,
      position: 65536
    });

    const list6 = await List.create({
      title: 'Planning',
      board_id: board2.id,
      position: 131072
    });

    const list7 = await List.create({
      title: 'Executing',
      board_id: board2.id,
      position: 196608
    });

    // Create lists for board 3
    const list8 = await List.create({
      title: 'Reported',
      board_id: board3.id,
      position: 65536
    });

    const list9 = await List.create({
      title: 'Investigating',
      board_id: board3.id,
      position: 131072
    });

    const list10 = await List.create({
      title: 'Fixed',
      board_id: board3.id,
      position: 196608
    });

    console.log('✅ Lists created');

    // Create tasks for board 1
    const tasks = await Task.bulkCreate([
      {
        title: 'Set up project repository',
        description: 'Initialize the git repo and set up CI/CD pipeline',
        list_id: list4.id,
        board_id: board1.id,
        position: 65536,
        priority: 'high',
        creator_id: user1.id,
        assignee_id: user1.id,
        is_completed: true
      },
      {
        title: 'Design database schema',
        description: 'Create ER diagrams and define all table relationships',
        list_id: list3.id,
        board_id: board1.id,
        position: 65536,
        priority: 'high',
        creator_id: user1.id,
        assignee_id: user2.id,
        due_date: '2024-12-30'
      },
      {
        title: 'Implement user authentication',
        description: 'JWT-based auth with signup, login, and password reset',
        list_id: list2.id,
        board_id: board1.id,
        position: 65536,
        priority: 'urgent',
        creator_id: user1.id,
        assignee_id: user1.id,
        due_date: '2024-12-25'
      },
      {
        title: 'Build REST API endpoints',
        description: 'Create all CRUD endpoints for boards, lists, and tasks',
        list_id: list2.id,
        board_id: board1.id,
        position: 131072,
        priority: 'high',
        creator_id: user1.id,
        assignee_id: user3.id
      },
      {
        title: 'Add WebSocket support',
        description: 'Implement real-time updates using Socket.IO',
        list_id: list1.id,
        board_id: board1.id,
        position: 65536,
        priority: 'medium',
        creator_id: user2.id,
        assignee_id: user1.id,
        labels: ['backend', 'realtime']
      },
      {
        title: 'Create drag and drop UI',
        description: 'Implement drag and drop for tasks across lists',
        list_id: list1.id,
        board_id: board1.id,
        position: 131072,
        priority: 'medium',
        creator_id: user1.id,
        labels: ['frontend', 'ui']
      },
      {
        title: 'Write unit tests',
        description: 'Achieve at least 70% test coverage',
        list_id: list1.id,
        board_id: board1.id,
        position: 196608,
        priority: 'low',
        creator_id: user2.id,
        assignee_id: user3.id
      },
      {
        title: 'Deploy to production',
        description: 'Set up Docker containers and deploy',
        list_id: list1.id,
        board_id: board1.id,
        position: 262144,
        priority: 'low',
        creator_id: user1.id
      },
      // Board 2 tasks
      {
        title: 'Social media campaign design',
        description: 'Design visuals for social media ads',
        list_id: list5.id,
        board_id: board2.id,
        position: 65536,
        priority: 'medium',
        creator_id: user1.id,
        assignee_id: user2.id
      },
      {
        title: 'Email newsletter template',
        description: 'Create responsive email template',
        list_id: list6.id,
        board_id: board2.id,
        position: 65536,
        priority: 'high',
        creator_id: user1.id,
        assignee_id: user1.id
      },
      // Board 3 tasks
      {
        title: 'Fix login page crash on Safari',
        description: 'Users report crash when accessing login on Safari 16',
        list_id: list8.id,
        board_id: board3.id,
        position: 65536,
        priority: 'urgent',
        creator_id: user2.id,
        assignee_id: user1.id
      },
      {
        title: 'Memory leak in dashboard',
        description: 'Dashboard component not cleaning up intervals',
        list_id: list9.id,
        board_id: board3.id,
        position: 65536,
        priority: 'high',
        creator_id: user3.id,
        assignee_id: user3.id
      }
    ]);

    console.log('✅ Tasks created');

    // Create activities
    await Activity.bulkCreate([
      {
        board_id: board1.id,
        user_id: user1.id,
        action: 'board_created',
        entity_type: 'board',
        entity_id: board1.id,
        metadata: { title: 'Project Alpha' }
      },
      {
        board_id: board1.id,
        user_id: user1.id,
        action: 'list_created',
        entity_type: 'list',
        entity_id: list1.id,
        metadata: { title: 'To Do' }
      },
      {
        board_id: board1.id,
        user_id: user1.id,
        action: 'task_created',
        entity_type: 'task',
        entity_id: tasks[0].id,
        metadata: { title: 'Set up project repository' }
      },
      {
        board_id: board1.id,
        user_id: user2.id,
        action: 'member_added',
        entity_type: 'member',
        entity_id: user2.id,
        metadata: { memberName: 'Jane Smith' }
      }
    ]);

    console.log('✅ Activities created');
    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📧 Demo Credentials:');
    console.log('   Email: john@example.com | Password: password123');
    console.log('   Email: jane@example.com | Password: password123');
    console.log('   Email: bob@example.com  | Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();