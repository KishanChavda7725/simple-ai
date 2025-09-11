import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchChats, deleteChats } from '../app/slices/chatSlice';
import {
  clearCurrentChatId,
  fetchSearchByChatId,
  setCurrentChatId,
  fetchSearchResult,
} from '../app/slices/searchSlice';
import { Edit } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Home = () => {

  const [open, setOpen] = useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const menuRef = useRef(null);
  
  
  useEffect(() => {
    const handleClickOutside = (e) => {
        const clickedInsideAnyMenu = Object.values(menuRef.current).some(
          (ref) => ref && typeof ref.contains === 'function' && ref.contains(e.target)
        );
      if (!clickedInsideAnyMenu) {
        setActionOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleSidebar = () => {
    setOpen((prev) => !prev);
  };
  const handleClose = () =>{
    setOpen(false)
  }

 const openActionMenu = (id) => {
  setActionOpen((prev) => (prev === id ? null : id));
};

  const dispatch = useAppDispatch();
  const { chatList, loading, error } = useAppSelector((state) => state.chat);
  const [query, setQuery] = useState('');
  const {
    results,
    searchLoading,
    searchErrorerror,
    currentChatId,
  } = useAppSelector((state) => state.search);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      return;
    }
    try {
      const payload = currentChatId
        ? { chatId: currentChatId, prompt: query }
        : { prompt: query };
      await dispatch(fetchSearchResult(payload));
      setQuery('');
      dispatch(fetchChats());
    } catch {
      // handled in redux
    }
  };

  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);

  const handleNewChat = () => {
    dispatch(clearCurrentChatId());
  };

  const handleChat = (chatId) => {
    dispatch(fetchSearchByChatId(chatId));
    dispatch(setCurrentChatId(chatId));
  };

  const handelChatDelete = async (chatId) => {
    try {
      await dispatch(deleteChats(chatId));
      dispatch(fetchChats());
    } catch {
      // handled in redux
    }
  }

  return (
    <div className='cust_flex'>
      <div>
        
        <div className={`history_section ${open ? "show" : ""}`}>
          {loading ? (
            <div>
              <span>Loading chats...</span>
            </div>
          ) : error ? (
            <div>{error}</div>
          ) : chatList && chatList.length ? (
            <div>
              <div className='new_chat_main_div'>
                <div className='new_chat_div' onClick={handleNewChat} onTouchEnd={handleNewChat}>
                  <Edit />
                  <span>New Chat</span>
                </div>
                <img src='src/assets/close.png' className='close_button' onClick={handleClose}/>
              </div>
              {/* <div>Chats</div> */}
              <div className='chat_list_history'>
                {chatList.map((chat, idx) => (
                  <div key={chat._id || idx} className='flex justify-between items-center w-100 chat_item'>
                  <button
                    type="button"
                    key={chat._id || idx}
                    onClick={() => handleChat(chat._id)}
                    onTouchEnd={() => handleChat(chat._id)}
                  >
                    {chat.name || 'Untitled Chat'}
                  </button>
                   <div className='action_div' onClick={(e) => e.stopPropagation()} ref={(el) => (menuRef.current = { ...menuRef.current, [chat._id]: el }) }>
                    <img src='src/assets/more.png' className='more_icons'  onClick={() => openActionMenu(chat._id)}/>
                    {actionOpen  === chat._id && (
                      <div className="inner_action">
                        <button type='button' onClick={() => handelChatDelete(chat._id)}>
                          <img src="src/assets/delete.png" className="delete" alt="delete" />
                           <span className='label_name'>Delete</span>
                        </button>
                      </div>
                    )}
                   </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p>No chat yet.</p>
          )}
        </div>
      </div>

      <div className='chat_main_inner_setion'>    
        <div className='header_section'>
            <div className='flex items-center'>
              <img src='src/assets/toggle.png' onClick={toggleSidebar} className='toggle_button'/>
              <p className='text-white'>Logo</p>
            </div>
        </div>    
        <div className='chat_section'>
        <div className="inner_div">
          <div className="result">
            {searchLoading ? (
              <span className='text-center block text-base'>Loading results...</span>
            ) : results && results.length > 0 ? (
              results.map((result, idx) => (
                <div key={result._id || idx}>
                  <div>
                    <div>{result.prompt}</div>
                  </div>
                  <div>
                    <div>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {result.result}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className='simple_text'>What are you working on?</p>
            )}
          </div>
          <form onSubmit={handleSubmit} className='chat_boat_section'>
            <input
              placeholder="Ask anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className='chat_input'
            />
            <button type="submit" disabled={loading}>
              {/* {searchLoading ? 'Searching...' : 'Search'} */}
              <img src='/src/assets/arrow_up.svg' className='search_button'/>
            </button>
          </form>
        </div>
        {searchErrorerror && <div>{searchErrorerror}</div>}
          </div>
      </div>
    </div>
  );
};

export default Home;
