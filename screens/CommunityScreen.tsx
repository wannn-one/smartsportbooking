import React, { useState } from 'react';
import { MOCK_COMMUNITY_POSTS, MOCK_COACHES } from '../constants';
import { CommunityPost, Coach } from '../types';

interface CommunityScreenProps {
    onViewCoachProfile: (coach: Coach) => void;
    onViewUserProfile: (userId: string) => void;
}

const ThumbsUpIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a2 2 0 0 1 3 1.88Z" /></svg>
);
const MessageCircleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>
);
const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" x2="12" y1="2" y2="15" /></svg>
);
const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
);


const PostCard: React.FC<{ post: CommunityPost; onViewUserProfile: (userId: string) => void; }> = ({ post, onViewUserProfile }) => {
    return (
        <div className="bg-(--surface) rounded-xl p-4 border border-(--border)">
            <button onClick={() => onViewUserProfile(post.user.id)} className="flex items-center space-x-3 mb-3 text-left w-full">
                <img src={post.user.avatarUrl} alt={post.user.name} className="w-11 h-11 rounded-full" />
                <div>
                    <p className="font-bold text-(--text-primary) hover:underline">{post.user.name}</p>
                    <p className="text-xs text-(--text-secondary)">{post.timestamp}</p>
                </div>
            </button>
            <p className="text-(--text-secondary) mb-3 whitespace-pre-wrap text-sm font-light">{post.content}</p>
            {post.imageUrl && (
                <img src={post.imageUrl} alt="Post content" className="rounded-lg w-full object-cover max-h-72 mb-3" />
            )}
            <div className="border-t border-(--border) pt-2 flex justify-around">
                <button className="flex items-center space-x-2 text-(--text-secondary) hover:text-(--primary) transition-colors py-1.5 px-3 rounded-lg">
                    <ThumbsUpIcon className="w-5 h-5" />
                    <span className="text-sm font-semibold">{post.likes}</span>
                </button>
                 <button className="flex items-center space-x-2 text-(--text-secondary) hover:text-(--primary) transition-colors py-1.5 px-3 rounded-lg">
                    <MessageCircleIcon className="w-5 h-5" />
                    <span className="text-sm font-semibold">{post.comments}</span>
                </button>
                 <button className="flex items-center space-x-2 text-(--text-secondary) hover:text-(--primary) transition-colors py-1.5 px-3 rounded-lg">
                    <ShareIcon className="w-5 h-5" />
                    <span className="text-sm font-semibold">Share</span>
                </button>
            </div>
        </div>
    );
};

const CoachCard: React.FC<{ coach: Coach, onClick: () => void }> = ({ coach, onClick }) => (
    <div onClick={onClick} className="bg-(--surface) rounded-xl p-4 border border-(--border) flex items-start space-x-4 cursor-pointer hover:border-(--primary) transition-colors">
        <img src={coach.avatarUrl} alt={coach.name} className="w-16 h-16 rounded-full" />
        <div className="flex-1">
            <div className="flex justify-between items-start">
                <h3 className="font-bold text-(--text-primary) text-lg">{coach.name}</h3>
                <div className="flex items-center gap-1 bg-(--surface-alt)/50 px-2 py-1 rounded-full">
                    <StarIcon className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-bold text-(--text-primary)">{coach.rating}</span>
                </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
                {coach.specialties.slice(0, 3).map(spec => (
                    <span key={spec} className="text-xs bg-(--button-secondary-bg) text-(--text-secondary) px-2 py-1 rounded-full">{spec}</span>
                ))}
            </div>
        </div>
    </div>
);


type ActiveTab = 'All' | 'Coaching' | 'Opportunities' | 'Find a Coach';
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
    const [activeTab, setActiveTab] = useState<ActiveTab>('All');
    
    const filteredPosts = activeTab === 'All' 
        ? MOCK_COMMUNITY_POSTS 
        : MOCK_COMMUNITY_POSTS.filter(p => p.category === activeTab);

    const renderContent = () => {
        if (activeTab === 'Find a Coach') {
            return (
                <div className="space-y-4">
                    {MOCK_COACHES.map(coach => <CoachCard key={coach.id} coach={coach} onClick={() => onViewCoachProfile(coach)} />)}
                </div>
            );
        }

        return filteredPosts.length > 0 ? (
            <div className="space-y-4">
                {filteredPosts.map(post => <PostCard key={post.id} post={post} onViewUserProfile={onViewUserProfile} />)}
            </div>
        ) : (
                    <div className="text-center py-10 bg-(--surface) rounded-xl border border-(--border)">
                        <p className="text-(--text-secondary)">No posts in this category yet.</p>
            </div>
        );
    };

    return (
        <div className="text-(--text-primary) min-h-screen pb-24">
             <header className="p-6 sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
                <h1 className="text-3xl font-bold">Community</h1>
            </header>
            
            <main className="px-6 space-y-6">
                {/* Create Post Input */}
                <div className="bg-(--surface) p-3 rounded-xl flex items-center space-x-3 border border-(--border)">
                    <img src="https://picsum.photos/seed/user/100" alt="My Avatar" className="w-10 h-10 rounded-full" />
                    <input 
                        type="text" 
                        placeholder="Share your thoughts..."
                        className="bg-(--surface-alt)/50 rounded-full w-full py-2.5 px-4 text-(--text-primary) placeholder-(--text-secondary) focus:outline-none focus:ring-2 focus:ring-(--primary)"
                    />
                </div>

                {/* Filter Tabs */}
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide -mx-6 px-6">
                    <TabButton label="All" isActive={activeTab === 'All'} onClick={() => setActiveTab('All')} />
                    <TabButton label="Find a Coach" isActive={activeTab === 'Find a Coach'} onClick={() => setActiveTab('Find a Coach')} />
                    <TabButton label="Coaching Tips" isActive={activeTab === 'Coaching'} onClick={() => setActiveTab('Coaching')} />
                    <TabButton label="Opportunities" isActive={activeTab === 'Opportunities'} onClick={() => setActiveTab('Opportunities')} />
                </div>

                {renderContent()}
            </main>
        </div>
    );
};