import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { CommunityPost, Coach } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { PostCard } from './PostCard'; 

interface CommunityScreenProps {
    onViewCoachProfile: (coach: Coach) => void;
    onViewUserProfile: (userId: string) => void;
}

// --- Local Icons (Hanya icon yang dipakai di Input Form) ---
const ImageIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
);
const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);
const XIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

const FireIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-2.246-2.265-2.5-3a.5.5 0 0 1 .5-.5c1.806.05 3.264.752 4.5 1.675a1 1 0 0 0 .5.825 1 1 0 0 0 .5-.5 2.4 2.4 0 0 1 .5-.5c1.33-.265 2.77.92 3 2.25.26 1.506-.75 2.5-2.5 3-.81.23-1.5.5-1.5 1.5v.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0 2.5-2.5V12"/><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>
);

type ActiveTab = 'All' | 'Following' | 'Trending';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
            isActive ? 'bg-(--primary) text-black' : 'text-(--text-secondary) bg-(--surface-alt)/80 hover:bg-(--surface-alt)'
        }`}
    >
        {label}
    </button>
);

export const CommunityScreen: React.FC<CommunityScreenProps> = ({ onViewCoachProfile, onViewUserProfile }) => {
    const { user } = useAuth();
    
    // State Data
    const [activeTab, setActiveTab] = useState<ActiveTab>('All');
    const [posts, setPosts] = useState<CommunityPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // State Input Form
    const [newPostContent, setNewPostContent] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isPosting, setIsPosting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- Fetch Posts ---
    const fetchPosts = async () => {
        if (!user) return;
        setLoading(true);
        
        const { data, error } = await supabase.rpc('get_posts_for_user', {
            p_user_id: user.id,
            p_filter_type: activeTab.toLowerCase() 
        });

        if (error) {
            console.error("Error fetching posts:", error);
            setError(error.message);
        } else {
            setPosts(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPosts();
    }, [activeTab, user]);

    // --- Handle Image Logic ---
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            // Validasi ukuran (Contoh: max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert("Image too large (max 5MB)");
                return;
            }
            
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const removeImage = () => {
        setSelectedImage(null);
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // --- Handle Submit Post ---
    const handlePostSubmit = async () => {
        if (!newPostContent.trim() && !selectedImage) return;
        if (!user) return;

        setIsPosting(true);
        try {
            let imageUrl = null;

            // 1. Upload Image (Jika ada)
            if (selectedImage) {
                const fileExt = selectedImage.name.split('.').pop();
                const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
                const filePath = `community-posts/${fileName}`; 

                const { error: uploadError } = await supabase.storage
                    .from('community-images')
                    .upload(filePath, selectedImage);

                if (uploadError) throw uploadError;

                // Get Public URL
                const { data: { publicUrl } } = supabase.storage
                    .from('community-images')
                    .getPublicUrl(filePath);
                
                imageUrl = publicUrl;
            }

            // 2. Insert Data Post ke DB
            const { error: insertError } = await supabase
                .from('posts')
                .insert({
                    user_id: user.id,
                    content: newPostContent,
                    image_url: imageUrl
                });

            if (insertError) throw insertError;

            // 3. Reset Form & Refresh Feed
            setNewPostContent('');
            removeImage();
            await fetchPosts(); // Refresh agar post baru muncul paling atas

        } catch (err: any) {
            console.error("Error creating post:", err);
            alert("Failed to post: " + err.message);
        } finally {
            setIsPosting(false);
        }
    };

    // --- Render Content Helper ---
    const renderContent = () => {
        if (loading && posts.length === 0) {
            return <div className="text-center py-10 text-(--text-secondary)">Loading posts...</div>;
        }

        if (error) {
            return <div className="text-center py-10 text-red-500">Error: {error}</div>;
        }

        return posts.length > 0 ? (
            <div className="space-y-4">
                {posts.map(post => (
                    <PostCard 
                        key={post.post_id} 
                        post={post} 
                        onViewUserProfile={onViewUserProfile} 
                    />
                ))}
            </div>
        ) : (
            <div className="text-center py-10 bg-(--surface) rounded-xl border border-(--border)">
                <p className="text-(--text-secondary)">No posts yet. Be the first to share!</p>
            </div>
        );
    };

    return (
        <div className="text-(--text-primary) min-h-screen pb-24">
             <header className="p-6 sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
                <h1 className="text-3xl font-bold">Community</h1>
            </header>
            
            <main className="px-6 space-y-6">
                {/* --- Create Post Input Area --- */}
                <div className="bg-(--surface) p-4 rounded-xl border border-(--border) space-y-3">
                    <div className="flex items-start space-x-3">
                        <img 
                            src="https://picsum.photos/seed/user/100" 
                            alt="My Avatar" 
                            className="w-10 h-10 rounded-full shrink-0 object-cover" 
                        />
                        <div className="flex-1">
                            <textarea
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                placeholder="Share your thoughts..."
                                className="bg-transparent w-full text-(--text-primary) placeholder-(--text-secondary) focus:outline-none resize-none min-h-10"
                                rows={2}
                            />
                            
                            {/* Image Preview Area */}
                            {imagePreview && (
                                <div className="relative mt-2 inline-block">
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview" 
                                        className="h-32 rounded-lg border border-(--border) object-cover" 
                                    />
                                    <button 
                                        onClick={removeImage}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition-colors"
                                    >
                                        <XIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-(--border)">
                        {/* Image Picker Button */}
                        <div>
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                onChange={handleImageSelect}
                                accept="image/*"
                                className="hidden"
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="p-2 text-(--primary) hover:bg-(--surface-alt) rounded-full transition-colors"
                                title="Add Image"
                            >
                                <ImageIcon className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Post Button */}
                        <button 
                            onClick={handlePostSubmit}
                            disabled={isPosting || (!newPostContent.trim() && !selectedImage)}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-full font-semibold transition-all ${
                                isPosting || (!newPostContent.trim() && !selectedImage)
                                    ? 'bg-(--surface-alt) text-(--text-secondary) cursor-not-allowed' 
                                    : 'bg-(--primary) text-black hover:opacity-90'
                            }`}
                        >
                            {isPosting ? (
                                <span className="text-xs">Posting...</span>
                            ) : (
                                <>
                                    <span>Post</span>
                                    <SendIcon className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide -mx-6 px-6">
                    <TabButton label="All" isActive={activeTab === 'All'} onClick={() => setActiveTab('All')} />
                    <TabButton label="Following" isActive={activeTab === 'Following'} onClick={() => setActiveTab('Following')} />
                    <TabButton label="Trending" isActive={activeTab === 'Trending'} onClick={() => setActiveTab('Trending')} />
                </div>

                {/* Feed Content */}
                {renderContent()}
            </main>
        </div>
    );
};