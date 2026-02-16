import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards, createBoard } from '../store/slices/boardSlice';
import Layout from '../components/layout/Layout';
import BoardList from '../components/board/BoardList';
import CreateBoardModal from '../components/board/CreateBoardModal';
import Pagination from '../components/common/Pagination';
import { useToast } from '../context/ToastContext';
import { FiPlus } from 'react-icons/fi';
import '../styles/board.css';

function DashboardPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { boards, pagination, loading } = useSelector(state => state.boards);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchBoards({ page, limit: 12 }));
  }, [dispatch, page]);

  const handleCreateBoard = async (data) => {
    try {
      await dispatch(createBoard(data)).unwrap();
      toast.success('Board created successfully');
      dispatch(fetchBoards({ page: 1, limit: 12 }));
    } catch (err) {
      toast.error(err || 'Failed to create board');
      throw err;
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    <Layout>
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h1 className="dashboard-title">My Boards</h1>
          <button
            className="create-board-btn"
            onClick={() => setShowCreateModal(true)}
          >
            <FiPlus size={18} />
            Create Board
          </button>
        </div>

        <BoardList boards={boards} loading={loading} />

        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
        />

        <CreateBoardModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateBoard}
        />
      </div>
    </Layout>
  );
}

export default DashboardPage;