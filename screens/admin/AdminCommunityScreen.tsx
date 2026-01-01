import React, { useState, useEffect } from 'react';
import { Page, CommunityPost, CommunityComment } from '../../types';
import { ArrowLeft, Trash2, MessageSquare, AlertTriangle, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminCommunityScreenProps {
  onBack: () => void;
}

export const AdminCommunityScreen: React.FC<AdminCommunityScreenProps> = ({ onBack }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'confirm';
    title: string;
    message: string;
    onConfirm?: () => void;
    onCancel?: () => void;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<{ [key: string]: CommunityComment[] }>({});
  const [loadingComments, setLoadingComments] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchPosts();
  }, []);

  const toggleComments = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
    } else {
      setExpandedPostId(postId);
      if (!comments[postId]) {
        await fetchComments(postId);
      }
    }
  };

  const fetchComments = async (postId: string) => {
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    try {
      const { data, error } = await supabase
        .from('post_comments')
        .select(`
            id,
            content,
            created_at,
            user_id,
            profiles (full_name, avatar_url)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedComments: CommunityComment[] = data.map((item: any) => ({
        comment_id: item.id,
        post_id: postId,
        user_id: item.user_id,
        content: item.content,
        created_at: item.created_at,
        full_name: item.profiles?.full_name || 'Unknown User',
        avatar_url: item.profiles?.avatar_url || null
      }));

      setComments(prev => ({ ...prev, [postId]: formattedComments }));
    } catch (error: any) {
      console.error('Error fetching comments:', error);
      showError('Error', 'Failed to fetch comments');
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleDeleteComment = async (commentId: string, postId: string) => {
      showConfirm('Delete Comment?', 'Are you sure you want to delete this comment?', async () => {
          try {
              const { error } = await supabase.from('post_comments').delete().eq('id', commentId);
              if (error) throw error;
              
              setComments(prev => ({
                  ...prev,
                  [postId]: prev[postId].filter(c => c.comment_id !== commentId)
              }));
              
              // Update reply count in posts state
              setPosts(prev => prev.map(p => 
                  p.post_id === postId 
                  ? { ...p, reply_count: Math.max(0, p.reply_count - 1) }
                  : p
              ));
              
              showSuccess('Deleted', 'Comment deleted successfully');
          } catch (err: any) {
              console.error('Error deleting comment:', err);
              showError('Error', 'Failed to delete comment: ' + err.message);
          }
      });
  };

  const showSuccess = (title: string, message: string) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title,
      message,
      onConfirm: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const showError = (title: string, message: string) => {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title,
      message,
      onConfirm: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      },
      onCancel: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const fetchPosts = async () => {
    try {
      // Fetch posts from the 'posts' table, joined with 'profiles'
      const { data, error } = await supabase
        .from('posts')
        .select(`
          id,
          user_id,
          content,
          image_url,
          created_at,
          profiles (
            full_name,
            avatar_url
          ),
          post_comments(count),
          post_likes(count)
        `)
        .is('parent_post_id', null) // Only fetch top-level posts
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Map the data to match CommunityPost interface
      const mappedPosts: CommunityPost[] = (data || []).map((post: any) => ({
        post_id: post.id,
        user_id: post.user_id,
        username: post.profiles?.full_name || 'User',
        full_name: post.profiles?.full_name,
        avatar_url: post.profiles?.avatar_url,
        content: post.content,
        image_url: post.image_url,
        created_at: post.created_at,
        likes_count: post.post_likes?.[0]?.count || 0,
        reply_count: post.post_comments?.[0]?.count || 0,
        is_liked_by_user: false
      }));

      setPosts(mappedPosts);
    } catch (error: any) {
      console.error('Error fetching posts:', error);
      showError('Error', 'Failed to fetch posts: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    showConfirm('Delete Post?', 'Are you sure you want to delete this post? This cannot be undone.', async () => {
      try {
        const { error } = await supabase
          .from('posts')
          .delete()
          .eq('id', postId);

        if (error) throw error;
        
        setPosts(posts.filter(p => p.post_id !== postId));
        showSuccess('Deleted', 'Post deleted successfully');
      } catch (error: any) {
        console.error('Error deleting post:', error);
        showError('Error', 'Failed to delete post: ' + error.message);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-800" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Community Moderation</h1>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No posts found.</div>
        ) : (
          posts.map((post) => (
            <div key={post.post_id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <img 
                    src={post.avatar_url || 'https://picsum.photos/200'} 
                    alt={post.username} 
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{post.full_name || post.username}</h4>
                    <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeletePost(post.post_id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete Post"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <p className="text-gray-800 mb-3">{post.content}</p>
              
              {post.image_url && (
                <img 
                  src={post.image_url} 
                  alt="Post content" 
                  className="w-full h-48 object-cover rounded-xl mb-3"
                />
              )}

              <div className="flex items-center gap-4 text-sm text-gray-500 pt-3 border-t border-gray-50">
                <button 
                    onClick={() => toggleComments(post.post_id)}
                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                >
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.reply_count} Comments</span>
                    {expandedPostId === post.post_id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {/* Placeholder for reports if implemented */}
                {/* <div className="flex items-center gap-1 text-yellow-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span>0 Reports</span>
                </div> */}
              </div>

              {expandedPostId === post.post_id && (
                <div className="mt-4 bg-gray-50 rounded-xl p-4 space-y-4">
                    {loadingComments[post.post_id] ? (
                        <div className="text-center text-sm text-gray-500">Loading comments...</div>
                    ) : comments[post.post_id]?.length === 0 ? (
                        <div className="text-center text-sm text-gray-500">No comments yet.</div>
                    ) : (
                        comments[post.post_id]?.map(comment => (
                            <div key={comment.comment_id} className="flex gap-3 group">
                                <img 
                                    src={comment.avatar_url || 'https://via.placeholder.com/40'} 
                                    alt={comment.full_name || 'User'} 
                                    className="w-8 h-8 rounded-full object-cover"
                                />
                                <div className="flex-1">
                                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm relative">
                                        <div className="flex justify-between items-start">
                                            <span className="font-semibold text-sm text-gray-900">{comment.full_name}</span>
                                            <span className="text-xs text-gray-400">{new Date(comment.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                                        
                                        <button
                                            onClick={() => handleDeleteComment(comment.comment_id, post.post_id)}
                                            className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                                            title="Delete Comment"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 scale-100 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                modalConfig.type === 'success' ? 'bg-green-100 text-green-600' :
                modalConfig.type === 'error' ? 'bg-red-100 text-red-600' :
                'bg-blue-100 text-blue-600'
              }`}>
                {modalConfig.type === 'success' && <CheckCircle className="w-6 h-6" />}
                {modalConfig.type === 'error' && <AlertCircle className="w-6 h-6" />}
                {modalConfig.type === 'confirm' && <AlertTriangle className="w-6 h-6" />}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-gray-900">{modalConfig.title}</h3>
                <p className="text-sm text-gray-500">{modalConfig.message}</p>
              </div>

              <div className="flex gap-3 w-full mt-2">
                {modalConfig.type === 'confirm' && (
                  <button
                    onClick={modalConfig.onCancel}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={modalConfig.onConfirm}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-white transition-colors ${
                    modalConfig.type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                    modalConfig.type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {modalConfig.type === 'confirm' ? 'Confirm' : 'Okay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
