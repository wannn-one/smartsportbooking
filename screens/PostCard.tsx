import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { CommunityPost } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { CommentSection } from './CommentSection';
import { Check, Copy, Link as LinkIcon, X } from 'lucide-react';

// --- Icons ---
const ThumbsUpIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a2 2 0 0 1 3 1.88Z" /></svg>);
const MessageCircleIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>);
const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" x2="12" y1="2" y2="15" /></svg>);

interface PostCardProps {
    post: CommunityPost;
    onViewUserProfile: (userId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onViewUserProfile }) => {
    const { user } = useAuth();
    const avatarSrc = post.avatar_url || "https://via.placeholder.com/150?text=User";
    
    // State Lokal untuk interaksi instan
    const [isLiked, setIsLiked] = useState(post.is_liked_by_user);
    const [likesCount, setLikesCount] = useState(post.likes_count);
    const [replyCount, setReplyCount] = useState(post.reply_count);
    const [showComments, setShowComments] = useState(false);
    const [isLikeLoading, setIsLikeLoading] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [hasCopied, setHasCopied] = useState(false);

    // --- Handle Like ---
    const handleToggleLike = async () => {
        if (!user || isLikeLoading) return;

        // 1. Optimistic Update (Update UI duluan biar cepet)
        const previousLiked = isLiked;
        const previousCount = likesCount;

        setIsLiked(!isLiked);
        setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
        setIsLikeLoading(true);

        try {
            if (previousLiked) {
                // Unlike: Hapus dari tabel post_likes
                const { error } = await supabase
                    .from('post_likes')
                    .delete()
                    .match({ user_id: user.id, post_id: post.post_id });
                if (error) throw error;
            } else {
                // Like: Tambah ke tabel post_likes
                const { error } = await supabase
                    .from('post_likes')
                    .insert({ user_id: user.id, post_id: post.post_id });
                if (error) throw error;
            }
        } catch (error) {
            // Revert kalo gagal
            console.error("Like failed:", error);
            setIsLiked(previousLiked);
            setLikesCount(previousCount);
        } finally {
            setIsLikeLoading(false);
        }
    };

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/post/${post.post_id}`;
        try {
            await navigator.clipboard.writeText(shareUrl);
            setHasCopied(true);
            setShowShareModal(true);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    };

    return (
        <>
            <div className="bg-(--surface) rounded-xl p-4 border border-(--border)">
                {/* Header Post */}
                <button onClick={() => onViewUserProfile(post.user_id)} className="flex items-center space-x-3 mb-3 text-left w-full">
                    <img src={avatarSrc} alt={post.username} className="w-11 h-11 rounded-full object-cover" />
                    <div>
                        <p className="font-bold text-(--text-primary) hover:underline">{post.full_name || post.username}</p>
                        <p className="text-xs text-(--text-secondary)">{new Date(post.created_at).toLocaleString()}</p>
                    </div>
                </button>
                
                {/* Content */}
                <p className="text-(--text-secondary) mb-3 whitespace-pre-wrap text-sm font-light">{post.content}</p>
                {post.image_url && (
                    <div className="mb-3 rounded-lg overflow-hidden border border-(--border)">
                        <img src={post.image_url} alt="Post content" className="w-full h-auto object-cover max-h-96" />
                    </div>
                )}

                {/* Action Buttons */}
                <div className="border-t border-(--border) pt-2 flex justify-around">
                    <button 
                        onClick={handleToggleLike}
                        className={`flex items-center space-x-2 transition-colors py-1.5 px-3 rounded-lg ${
                            isLiked ? 'text-(--primary)' : 'text-(--text-secondary) hover:text-(--primary)'
                        }`}
                    >
                        <ThumbsUpIcon className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                        <span className="text-sm font-semibold">{likesCount}</span>
                    </button>

                    <button 
                        onClick={() => setShowComments(!showComments)}
                        className={`flex items-center space-x-2 transition-colors py-1.5 px-3 rounded-lg ${
                            showComments ? 'text-(--primary)' : 'text-(--text-secondary) hover:text-(--primary)'
                        }`}
                    >
                        <MessageCircleIcon className="w-5 h-5" />
                        <span className="text-sm font-semibold">{replyCount}</span>
                    </button>

                    <button 
                        onClick={handleShare}
                        className="flex items-center space-x-2 text-(--text-secondary) hover:text-(--primary) transition-colors py-1.5 px-3 rounded-lg"
                    >
                        <ShareIcon className="w-5 h-5" />
                        <span className="text-sm font-semibold">Share</span>
                    </button>
                </div>

                {/* Section Comments (Conditional Rendering) */}
                {showComments && (
                    <CommentSection 
                        postId={post.post_id} 
                        onCommentAdded={() => setReplyCount(prev => prev + 1)} 
                    />
                )}
            </div>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-(--surface) rounded-2xl shadow-xl w-full max-w-md transform transition-all scale-100 animate-in zoom-in-95 duration-200 border border-(--border)">
                        <div className="flex items-center justify-between p-4 border-b border-(--border)">
                            <h3 className="text-lg font-semibold text-(--text-primary)">Share Post</h3>
                            <button
                                onClick={() => setShowShareModal(false)}
                                className="p-1 text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--surface-alt) rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-4">
                            <div className="flex flex-col items-center justify-center py-4 text-center space-y-3">
                                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                    <Check className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-medium text-(--text-primary)">Link Copied!</h4>
                                    <p className="text-sm text-(--text-secondary)">The post link has been copied to your clipboard.</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2 p-3 bg-(--surface-alt) rounded-lg border border-(--border)">
                                <LinkIcon className="w-4 h-4 text-(--text-secondary) shrink-0" />
                                <input 
                                    type="text" 
                                    readOnly 
                                    value={`${window.location.origin}/post/${post.post_id}`}
                                    className="flex-1 bg-transparent text-sm text-(--text-primary) focus:outline-none"
                                />
                                <button 
                                    onClick={handleShare}
                                    className="text-xs font-medium text-(--primary) hover:text-(--primary-dark)"
                                >
                                    {hasCopied ? 'Copied' : 'Copy'}
                                </button>
                            </div>

                            <button
                                onClick={() => setShowShareModal(false)}
                                className="w-full py-2.5 bg-(--primary) text-black font-semibold rounded-xl hover:opacity-90 transition-opacity"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};