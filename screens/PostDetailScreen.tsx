import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CommunityPost } from '../types';
import { PostCard } from './PostCard';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface PostDetailScreenProps {
    postId: string;
    onBack: () => void;
    onViewUserProfile: (userId: string) => void;
}

export const PostDetailScreen: React.FC<PostDetailScreenProps> = ({ postId, onBack, onViewUserProfile }) => {
    const { user } = useAuth();
    const [post, setPost] = useState<CommunityPost | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchPost();
    }, [postId, user]);

    const fetchPost = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Fetch single post details
            // We can reuse the get_posts_for_user logic but filter for specific ID in client or make a new RPC
            // For simplicity and to reuse existing robust logic including likes/counts, let's query the view/table directly or use a specific query
            
            // Since get_posts_for_user returns a set, we can't easily filter it by ID via RPC params unless we modify it.
            // Let's do a direct query similar to what get_posts_for_user does but for a single ID.
            
            const { data, error } = await supabase
                .from('posts')
                .select(`
                    id,
                    content,
                    image_url,
                    created_at,
                    user_id,
                    profiles (
                        full_name,
                        avatar_url,
                        username
                    )
                `)
                .eq('id', postId)
                .single();

            if (error) throw error;

            // We also need counts and like status
            const { count: likesCount } = await supabase
                .from('post_likes')
                .select('*', { count: 'exact', head: true })
                .eq('post_id', postId);

            const { count: replyCount } = await supabase
                .from('post_comments')
                .select('*', { count: 'exact', head: true })
                .eq('post_id', postId);

            const { data: likeData } = await supabase
                .from('post_likes')
                .select('id')
                .eq('post_id', postId)
                .eq('user_id', user.id)
                .single();

            const profile = Array.isArray(data.profiles) ? data.profiles[0] : data.profiles;

            const formattedPost: CommunityPost = {
                post_id: data.id,
                user_id: data.user_id,
                username: profile?.username || 'User',
                full_name: profile?.full_name,
                avatar_url: profile?.avatar_url,
                content: data.content,
                image_url: data.image_url,
                created_at: data.created_at,
                likes_count: likesCount || 0,
                reply_count: replyCount || 0,
                is_liked_by_user: !!likeData
            };

            setPost(formattedPost);

        } catch (err: any) {
            console.error("Error fetching post:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">Error: {error}</div>;
    if (!post) return <div className="min-h-screen flex items-center justify-center">Post not found</div>;

    return (
        <div className="min-h-screen bg-(--background) pb-20">
            <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6 text-gray-800" />
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">Post</h1>
                </div>
            </div>

            <div className="p-6">
                <PostCard 
                    post={post} 
                    onViewUserProfile={onViewUserProfile} 
                />
            </div>
        </div>
    );
};
