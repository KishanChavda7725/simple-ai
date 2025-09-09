import { useEffect,useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchChats } from '../app/slices/chatSlice';
import { clearCurrentChatId, fetchSearchByChatId, setCurrentChatId, fetchSearchResult } from '../app/slices/searchSlice';
import { Edit } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Home = () => {
  const dispatch = useAppDispatch();
  const { chatList, loading, error } = useAppSelector((state) => state.chat);
  const [query, setQuery] = useState('');
  const { results, searchLoading, searchErrorerror, currentChatId } = useAppSelector((state) => state.search);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      return;
    }
    try {
      // Pass chatId if exists, else only prompt
      const payload = currentChatId ? { chatId: currentChatId, prompt: query } : { prompt: query };
      await dispatch(fetchSearchResult(payload));
      setQuery('');
      dispatch(fetchChats());
    } catch {
      // Error is handled in Redux state
    }
  };
  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);
  const handleNewChat = () => {
    console.log('New chat');
    dispatch(clearCurrentChatId());
  };
  const handleChat = (chatId) => {
    dispatch(fetchSearchByChatId(chatId));
    dispatch(setCurrentChatId(chatId));
  };
    return (
      <div className="min-h-full m-2 p-4 grid grid-cols-1 lg:grid-cols-[260px_1fr]">
        <div className="grid gap-6">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <span>Loading chats...</span>
            </div>
          ) : error ? (
            <div className="text-red-500 text-center py-4">{error}</div>
          ) : chatList && chatList.length ? (
            <div className="text-xs uppercase text-zinc-500 mb-2 px-3">
              <div
                className="px-4 py-3 flex items-center gap-2 text-zinc-700 font-medium cursor-pointer hover:bg-gray-50 rounded-lg"
                onClick={handleNewChat}
                onTouchEnd={handleNewChat}
              >
                <Edit className="w-4 h-4" />
                <span>New Chat</span>
              </div>
              <div className="px-4 mt-3 text-sm text-gray-500 font-medium">Chats</div>
              <div className="mt-1 flex-1 h-[350px] overflow-y-auto">
                {chatList.map((chat, idx) => (
                  <button
                    type="button"
                    key={chat._id || idx}
                    className={`w-full text-left px-3 py-2 text-sm truncate rounded
                      ${
                        currentChatId === chat._id
                          ? 'bg-zinc-100 text-zinc-900'
                          : 'text-zinc-700 hover:bg-zinc-50'
                      }`}
                    onClick={() => handleChat(chat._id)}
                    onTouchEnd={() => handleChat(chat._id)}
                  >
                    {chat.name || 'Untitled Chat'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No chat yet.</p>
          )}
        </div>
        <div className="grid gap-6">
        {searchLoading ? (
          <span>Loading results...</span>
            ) : results && results.length > 0 ? (
            results.map((result, idx) => (
              <div key={result._id || idx} className="flex flex-col gap-4 h-full justify-center">
                <div className="flex w-full">
                  <div className="bg-[#f4f4f4] rounded-lg px-3 py-1 text-[16px] text-gray-700 max-w-[60%] ml-auto">
                    {result.prompt}
                  </div>
                </div>
                <div className="flex w-full">
                  <div className="px-4 py-2 text-sm mr-auto"></div>
                  {/* <div> {result.result}</div> */}
                  <div className="prose max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.result}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No results yet.</p>
          )}

          <div className="flex items-center gap-2">
            <input className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/70 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <button className="btn btn-primary" type="button" onClick={handleSubmit} disabled={loading}>
              {searchLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {searchErrorerror && <div className="text-red-500 text-sm mt-2">{searchErrorerror}</div>}
        </div>
      </div>
    );
};

export default Home;