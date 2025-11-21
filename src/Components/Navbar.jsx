import React from 'react';

const Navbar = ({ currentPage, setCurrentPage }) => {
  return (
    <nav className="nav">
      <button 
        onClick={() => setCurrentPage('dashboard')}
        className={currentPage === 'dashboard' ? 'active' : ''}
      >
        Dashboard
      </button>
      <button 
        onClick={() => setCurrentPage('chat')}
        className={currentPage === 'chat' ? 'active' : ''}
      >
        AI Chat
      </button>
      <button 
        onClick={() => setCurrentPage('survey')}
        className={currentPage === 'survey' ? 'active' : ''}
      >
        Weekly Survey
      </button>
    </nav>
  );
};

export default Navbar;