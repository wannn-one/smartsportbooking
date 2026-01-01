import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CommunityComment } from '../types';

interface CommentSectionProps {
    postId: string;
    onCommentAdded: () => void; 
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId, onCommentAdded }) => {
    const { user } = useAuth();
    const [comments, setComments] = useState<CommunityComment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = async () => {
        setLoading(true);
        // Fetch comments from post_comments table
        const { data, error } = await supabase
            .from('post_comments')
            .select(`
                id, content, created_at, user_id,
                profiles (full_name, avatar_url)
            `)
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (!error && data) {
            // Mapping hasil query ke tipe CommunityComment
            const formattedComments: CommunityComment[] = data.map((item: any) => ({
                comment_id: item.id,
                post_id: postId,
                user_id: item.user_id,
                content: item.content,
                created_at: item.created_at,
                full_name: item.profiles?.full_name || 'Unknown User',
                avatar_url: item.profiles?.avatar_url || null
            }));
            setComments(formattedComments);
        }
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !user) return;

        setSubmitting(true);
        const { error } = await supabase
            .from('post_comments')
            .insert({
                user_id: user.id,
                content: newComment,
                post_id: postId 
            });

        if (!error) {
            setNewComment('');
            fetchComments(); 
            onCommentAdded();
        }
        setSubmitting(false);
    };

    return (
        <div className="mt-4 bg-(--surface-alt)/30 p-4 rounded-lg border-t border-(--border)">
            {/* List Komentar */}
            <div className="space-y-4 mb-4 max-h-60 overflow-y-auto">
                {loading ? (
                    <p className="text-xs text-center text-(--text-secondary)">Loading comments...</p>
                ) : comments.length === 0 ? (
                    <p className="text-xs text-center text-(--text-secondary)">No comments yet. Be the first!</p>
                ) : (
                    comments.map(comment => (
                        <div key={comment.comment_id} className="flex space-x-3">
                            <img 
                                src={comment.avatar_url || "https://via.placeholder.com/100"} 
                                alt="Avatar" 
                                className="w-8 h-8 rounded-full object-cover" 
                            />
                            <div className="flex-1 bg-(--surface) p-2 rounded-lg border border-(--border)">
                                <div className="flex justify-between items-baseline mb-1">
                                    <span className="text-sm font-bold text-(--text-primary)">{comment.full_name}</span>
                                    <span className="text-[10px] text-(--text-secondary)">
                                        {new Date(comment.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-sm text-(--text-secondary)">{comment.content}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Input Komentar */}
            <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 bg-(--surface) border border-(--border) rounded-full py-2 px-4 text-sm text-(--text-primary) focus:outline-none focus:border-(--primary)"
                />
                <button 
                    type="submit" 
                    disabled={submitting || !newComment.trim()}
                    className="text-(--primary) font-semibold text-sm disabled:opacity-50"
                >
                    Post
                </button>
            </form>
        </div>
    );
};