import { Location, Court, Sport, Notification, Booking, CommunityPost, Tournament, ReferredFriend, PlayerRanking, Promotion, Reward, Voucher, Coach, PublicUser, Round } from './types';
import { BadmintonIcon } from './components/icons/SportIcons';
import React from 'react';
import { BellIcon } from './components/icons/NavigationIcons';

export const MOCK_PUBLIC_USERS: PublicUser[] = [
    { id: 'user-alex-doe', name: 'Alex Doe', avatarUrl: 'https://picsum.photos/seed/user/200', ranking: 7, points: 2150, tier: 'Silver', joinDate: 'Jan 2024', bio: 'Casual player, love a good rally. Usually at Larkin on weekends.' },
    { id: 'user-jane-smith', name: 'Jane Smith', avatarUrl: 'https://picsum.photos/seed/user2/100', ranking: 6, points: 2300, tier: 'Silver', joinDate: 'Mar 2023', bio: 'Love doubles and looking for partners! Let\'s connect.' },
    { id: 'user-michael-lee', name: 'Michael Lee', avatarUrl: 'https://picsum.photos/seed/user3/100', ranking: 1, points: 3450, tier: 'Platinum', joinDate: 'Feb 2022', bio: 'Competitive player aiming for the top. Always up for a challenge.' },
    { id: 'user-coach-alex', name: 'Coach Alex', avatarUrl: 'https://picsum.photos/seed/user4/100', ranking: 15, points: 1200, tier: 'Bronze', joinDate: 'May 2021', bio: 'BWF Level 2 certified coach with over 10 years of experience. Helping players reach their potential.' },
    { id: 'user-jbc', name: 'Johor Badminton Club', avatarUrl: 'https://picsum.photos/seed/user5/100', ranking: 0, points: 0, tier: 'Bronze', joinDate: 'Jun 2020', bio: 'Official account for the Johor Badminton Club. Follow for updates on events and programs.' },
    { id: 'user-sarah-chen', name: 'Sarah Chen', avatarUrl: 'https://picsum.photos/seed/pr2/100', ranking: 2, points: 3200, tier: 'Platinum', joinDate: 'Apr 2023', bio: 'Doubles specialist and strategy enthusiast.' },
    { id: 'user-david-kim', name: 'David Kim', avatarUrl: 'https://picsum.photos/seed/pr3/100', ranking: 3, points: 2980, tier: 'Gold', joinDate: 'Aug 2023', bio: 'Improving my game one smash at a time.' },
    { id: 'user-emily-wang', name: 'Emily Wang', avatarUrl: 'https://picsum.photos/seed/pr4/100', ranking: 4, points: 2800, tier: 'Gold', joinDate: 'Sep 2023', bio: 'Fitness and footwork fanatic.' },
    { id: 'user-james-tan', name: 'James Tan', avatarUrl: 'https://picsum.photos/seed/pr5/100', ranking: 5, points: 2550, tier: 'Gold', joinDate: 'Oct 2023', bio: 'Love the social side of badminton.' },
    { id: 'user-ben-lim', name: 'Ben Lim', avatarUrl: 'https://picsum.photos/seed/pr8/100', ranking: 8, points: 1900, tier: 'Silver', joinDate: 'Nov 2023', bio: 'Just here for fun and fitness.' },
    { id: 'user-chloe-goh', name: 'Chloe Goh', avatarUrl: 'https://picsum.photos/seed/pr9/100', ranking: 9, points: 1750, tier: 'Bronze', joinDate: 'Dec 2023', bio: 'Learning the ropes, always open to tips!' },
    { id: 'user-daniel-raj', name: 'Daniel Raj', avatarUrl: 'https://picsum.photos/seed/pr10/100', ranking: 10, points: 1500, tier: 'Bronze', joinDate: 'Jan 2024', bio: 'Let\'s have a friendly match!' },
    { id: 'user-jane-doe', name: 'Jane Doe', avatarUrl: 'https://picsum.photos/seed/friend1/100', ranking: 25, points: 800, tier: 'Bronze', joinDate: 'Jul 2024', bio: 'New to the app, excited to play!' },
    { id: 'user-john-smith', name: 'John Smith', avatarUrl: 'https://picsum.photos/seed/friend2/100', ranking: 30, points: 650, tier: 'Bronze', joinDate: 'Jul 2024', bio: 'Looking for casual games.' },
    { id: 'user-sarah-lee', name: 'Sarah Lee', avatarUrl: 'https://picsum.photos/seed/friend3/100', ranking: 22, points: 900, tier: 'Bronze', joinDate: 'Jul 2024', bio: 'Here to improve my backhand.' },
];

export const LOCATIONS: Location[] = [
  { 
    id: 'larkin', 
    name: 'Larkin', 
    address: 'Jalan Susur Stadium, 80350 Johor Bahru, Johor',
    description: 'Our Larkin facility features 8 professional-grade badminton courts with excellent lighting and non-slip mats. Perfect for casual games and competitive training.',
    images: [
      'https://picsum.photos/seed/larkin1/800/600',
      'https://picsum.photos/seed/larkin2/800/600',
      'https://picsum.photos/seed/larkin3/800/600',
    ]
  },
  { 
    id: 'senai', 
    name: 'Senai Saleng', 
    address: '1, 32, 1, Jalan Kelah, 81400 Senai, Johor',
    description: 'The Senai Saleng branch offers a spacious environment with 10 well-maintained courts. Ideal for players of all levels.',
    images: [
      'https://picsum.photos/seed/senai1/800/600',
      'https://picsum.photos/seed/senai2/800/600',
      'https://picsum.photos/seed/senai3/800/600',
    ]
  },
];

const generateTimeSlots = (): { time: string; isAvailable: boolean }[] => {
  const slots = [];
  for (let i = 9; i <= 22; i++) {
    slots.push({ time: `${i}:00`, isAvailable: Math.random() > 0.4 });
  }
  return slots;
};

export const COURTS_DATA: Court[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  name: `Court ${i + 1}`,
  timeSlots: generateTimeSlots(),
}));

export const MOCK_BOOKINGS: Booking[] = [
    {
        id: '1',
        sport: Sport.Badminton,
        location: 'Larkin',
        details: 'Court 3',
        date: 'Tomorrow',
        time: '18:00',
        icon: React.createElement(BadmintonIcon, { className: 'w-6 h-6 text-yellow-400' }),
        status: 'Upcoming',
    },
    {
        id: '2',
        sport: Sport.Badminton,
        location: 'Senai Saleng',
        details: 'Court 8',
        date: 'In 3 Days',
        time: '17:00',
        icon: React.createElement(BadmintonIcon, { className: 'w-6 h-6 text-yellow-400' }),
        status: 'Upcoming',
    },
    {
        id: '3',
        sport: Sport.Badminton,
        location: 'Larkin',
        details: 'Court 5',
        date: 'Last week',
        time: '20:00',
        icon: React.createElement(BadmintonIcon, { className: 'w-6 h-6 text-gray-500' }),
        status: 'Completed',
    },
    {
        id: '4',
        sport: Sport.Badminton,
        location: 'Senai Saleng',
        details: 'Court 1',
        date: '2 days ago',
        time: '10:00',
        icon: React.createElement(BadmintonIcon, { className: 'w-6 h-6 text-gray-500' }),
        status: 'Completed',
    },
    {
        id: '5',
        sport: Sport.Badminton,
        location: 'Larkin',
        details: 'Court 2',
        date: 'Yesterday',
        time: '10:00',
        icon: React.createElement(BadmintonIcon, { className: 'w-6 h-6 text-gray-500' }),
        status: 'Cancelled',
    }
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    icon: React.createElement(BellIcon, { className: 'w-6 h-6 text-yellow-400' }),
    title: 'Booking Confirmed!',
    message: 'Your badminton court booking for tomorrow at 6 PM is confirmed.',
    time: '5m ago',
    read: false,
  },
  {
    id: '2',
    icon: React.createElement(BellIcon, { className: 'w-6 h-6 text-green-400' }),
    title: 'Tournament Reminder',
    message: 'The PS Badminton Open starts next week. Get ready!',
    time: '1h ago',
    read: false,
  },
  {
    id: '3',
    icon: React.createElement(BellIcon, { className: 'w-6 h-6 text-blue-400' }),
    title: 'New Promotion',
    message: 'Get 20% off on bulk court bookings this weekend!',
    time: '1d ago',
    read: true,
  },
  {
    id: '4',
    icon: React.createElement(BellIcon, { className: 'w-6 h-6 text-gray-400' }),
    title: 'Feedback Request',
    message: 'How was your session at Larkin? We\'d love to hear your feedback.',
    time: '3d ago',
    read: true,
  }
];

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post1',
    user: { id: 'user-jane-smith', name: 'Jane Smith', avatarUrl: 'https://picsum.photos/seed/user2/100' },
    timestamp: '2h ago',
    content: 'Just had an amazing session at the Larkin! Anyone up for a friendly match next week?',
    imageUrl: 'https://picsum.photos/seed/community1/600/400',
    likes: 42,
    comments: 8,
    category: 'General',
  },
  {
    id: 'post2',
    user: { id: 'user-michael-lee', name: 'Michael Lee', avatarUrl: 'https://picsum.photos/seed/user3/100' },
    timestamp: '5h ago',
    content: 'Looking for a badminton partner for doubles. I usually play at Senai Saleng on weekday evenings. Intermediate level. Hit me up!',
    likes: 15,
    comments: 4,
    category: 'General',
  },
  {
    id: 'post3',
    user: { id: 'user-coach-alex', name: 'Coach Alex', avatarUrl: 'https://picsum.photos/seed/user4/100' },
    timestamp: '1d ago',
    content: 'Quick tip for improving your smash: Focus on your wrist snap at the point of contact. A relaxed but quick wrist action generates more power than a stiff arm. Try it out!',
    likes: 128,
    comments: 22,
    category: 'Coaching',
  },
  {
    id: 'post4',
    user: { id: 'user-jbc', name: 'Johor Badminton Club', avatarUrl: 'https://picsum.photos/seed/user5/100' },
    timestamp: '2d ago',
    content: 'We are looking for a part-time junior coach to assist with our weekend training programs. BWF Level 1 certification preferred. Please message for details.',
    likes: 35,
    comments: 6,
    category: 'Opportunities',
  },
];

const MOCK_BRACKET: Round[] = [
    {
        name: 'Quarter Finals',
        matches: [
            { id: 'qf1', player1: MOCK_PUBLIC_USERS[2], player2: MOCK_PUBLIC_USERS[8], score: [21, 15] },
            { id: 'qf2', player1: MOCK_PUBLIC_USERS[3], player2: MOCK_PUBLIC_USERS[9], score: [21, 18] },
            { id: 'qf3', player1: MOCK_PUBLIC_USERS[4], player2: MOCK_PUBLIC_USERS[7], score: [19, 21] },
            { id: 'qf4', player1: MOCK_PUBLIC_USERS[5], player2: MOCK_PUBLIC_USERS[6], score: [21, 10] },
        ]
    },
    {
        name: 'Semi Finals',
        matches: [
            { id: 'sf1', player1: MOCK_PUBLIC_USERS[2], player2: MOCK_PUBLIC_USERS[3] },
            { id: 'sf2', player1: MOCK_PUBLIC_USERS[7], player2: MOCK_PUBLIC_USERS[5] },
        ]
    },
    {
        name: 'Finals',
        matches: [
            { id: 'f1', player1: MOCK_PUBLIC_USERS[2], player2: MOCK_PUBLIC_USERS[5] },
        ]
    }
];

export const MOCK_TOURNAMENTS: Tournament[] = [
    {
        id: 't1',
        name: 'PS Badminton Open 2024',
        sport: Sport.Badminton,
        date: 'Aug 15-18, 2024',
        prize: 'RM 5,000',
        participants: 28,
        maxParticipants: 32,
        status: 'Registration Open',
        bannerUrl: 'https://picsum.photos/seed/tourney1/800/400',
        entryFee: 50,
    },
    {
        id: 't2',
        name: 'Johor Community League',
        sport: Sport.Badminton,
        date: 'Aug 20, 2024',
        prize: 'Gear & Vouchers',
        participants: 16,
        maxParticipants: 16,
        status: 'Live',
        bannerUrl: 'https://picsum.photos/seed/tourney2/800/400',
        entryFee: 30,
        bracket: MOCK_BRACKET,
    },
    {
        id: 't3',
        name: 'July Badminton Ladder',
        sport: Sport.Badminton,
        date: 'Jul 1-31, 2024',
        prize: 'Bragging Rights',
        participants: 50,
        maxParticipants: 50,
        status: 'Completed',
        bannerUrl: 'https://picsum.photos/seed/tourney3/800/400',
        entryFee: 0,
        winner: MOCK_PUBLIC_USERS.find(u => u.id === 'user-sarah-chen'),
        runnerUp: MOCK_PUBLIC_USERS.find(u => u.id === 'user-david-kim'),
    }
];

// export const MOCK_REFERRED_FRIENDS: ReferredFriend[] = [
//     {
//         id: 'ref1',
//         userId: 'user-jane-doe',
//         name: 'Jane Doe',
//         avatarUrl: 'https://picsum.photos/seed/friend1/100',
//         status: 'Reward Earned',
//         date: '2024-07-25',
//         pointsEarned: 50,
//     },
//     {
//         id: 'ref2',
//         userId: 'user-john-smith',
//         name: 'John Smith',
//         avatarUrl: 'https://picsum.photos/seed/friend2/100',
//         status: 'Joined',
//         date: '2024-07-28',
//         pointsEarned: 0,
//     },
//     {
//         id: 'ref3',
//         userId: 'user-sarah-lee',
//         name: 'Sarah Lee',
//         avatarUrl: 'https://picsum.photos/seed/friend3/100',
//         status: 'Reward Earned',
//         date: '2024-07-20',
//         pointsEarned: 50,
//     },
// ];

export const MOCK_PLAYER_RANKINGS: PlayerRanking[] = [
    { rank: 1, player: { id: 'user-michael-lee', name: 'Michael Lee', avatarUrl: 'https://picsum.photos/seed/user3/100' }, points: 3450, tier: 'Platinum' },
    { rank: 2, player: { id: 'user-sarah-chen', name: 'Sarah Chen', avatarUrl: 'https://picsum.photos/seed/pr2/100' }, points: 3200, tier: 'Platinum' },
    { rank: 3, player: { id: 'user-david-kim', name: 'David Kim', avatarUrl: 'https://picsum.photos/seed/pr3/100' }, points: 2980, tier: 'Gold' },
    { rank: 4, player: { id: 'user-emily-wang', name: 'Emily Wang', avatarUrl: 'https://picsum.photos/seed/pr4/100' }, points: 2800, tier: 'Gold' },
    { rank: 5, player: { id: 'user-james-tan', name: 'James Tan', avatarUrl: 'https://picsum.photos/seed/pr5/100' }, points: 2550, tier: 'Gold' },
    { rank: 6, player: { id: 'user-jane-smith', name: 'Jane Smith', avatarUrl: 'https://picsum.photos/seed/user2/100' }, points: 2300, tier: 'Silver' },
    { rank: 7, player: { id: 'user-alex-doe', name: 'Alex Doe', avatarUrl: 'https://picsum.photos/seed/user/200' }, points: 2150, tier: 'Silver' },
    { rank: 8, player: { id: 'user-ben-lim', name: 'Ben Lim', avatarUrl: 'https://picsum.photos/seed/pr8/100' }, points: 1900, tier: 'Silver' },
    { rank: 9, player: { id: 'user-chloe-goh', name: 'Chloe Goh', avatarUrl: 'https://picsum.photos/seed/pr9/100' }, points: 1750, tier: 'Bronze' },
    { rank: 10, player: { id: 'user-daniel-raj', name: 'Daniel Raj', avatarUrl: 'https://picsum.photos/seed/pr10/100' }, points: 1500, tier: 'Bronze' },
];

export const MOCK_PROMOTIONS: Promotion[] = [
    { id: 'promo1', title: 'Weekend Warrior', description: '20% off morning court bookings!', imageUrl: 'https://picsum.photos/seed/promo1/600/400'},
    { id: 'promo2', title: 'Student Discount', description: 'Show your student ID for special rates.', imageUrl: 'https://picsum.photos/seed/promo2/600/400'},
    { id: 'promo3', title: 'New Rackets In Stock', description: 'Check out the latest gear in our pro shop.', imageUrl: 'https://picsum.photos/seed/promo3/600/400'},
];

// const mockRewardsList: Omit<Reward, 'id' | 'icon'>[] = [
//     { title: 'RM5 Booking Voucher', description: 'Get RM5 off your next court booking.', points: 500 },
//     { title: 'Free 100-Plus Drink', description: 'Redeem a free isotonic drink at the counter.', points: 250 },
//     { title: 'Shuttlecock Tube', description: 'One tube of high-quality shuttlecocks.', points: 1000 },
//     { title: '20% Off Pro Shop', description: 'A voucher for 20% off any item in our pro shop.', points: 2000 },
// ];

// export const MOCK_REWARDS: Reward[] = mockRewardsList.map((r, i) => ({
//     ...r,
//     id: `rew${i+1}`,
//     icon: ['🎟️', '🥤', '🏸', '🏷️'][i]
// }));

// export const MOCK_MY_VOUCHERS: Voucher[] = [
//     {
//         id: 'v1',
//         reward: MOCK_REWARDS[0],
//         code: 'PSB-5-ABCDE',
//         expiryDate: '2024-12-31'
//     }
// ];

const generateCoachAvailability = (): { [date: string]: string[] } => {
    const availability: { [date: string]: string[] } = {};
    const today = new Date();
    const possibleTimes = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateString = date.toISOString().split('T')[0];
        
        const availableSlots = possibleTimes.filter(() => Math.random() > 0.5);
        if (availableSlots.length > 0) {
            availability[dateString] = availableSlots;
        }
    }
    return availability;
};


export const MOCK_COACHES: Coach[] = [
    {
        id: 'coach1',
        name: 'Coach Alex',
        avatarUrl: 'https://picsum.photos/seed/user4/100',
        rating: 4.9,
        reviews: 82,
        specialties: ['Beginner Footwork', 'Smash Technique', 'Junior Training'],
        about: 'BWF Level 2 certified coach with over 10 years of experience. Specializes in developing young talent and helping beginners build a strong foundation. My goal is to make badminton fun and accessible for everyone.',
        hourlyRate: 120,
        availability: generateCoachAvailability(),
    },
    {
        id: 'coach2',
        name: 'Sarah Chen',
        avatarUrl: 'https://picsum.photos/seed/pr2/100',
        rating: 4.8,
        reviews: 65,
        specialties: ['Advanced Strategy', 'Doubles Play', 'Net Shots'],
        about: 'Former national-level player now dedicated to coaching competitive players. If you want to take your doubles game to the next level and master advanced court strategies, I can help.',
        hourlyRate: 150,
        availability: generateCoachAvailability(),
    },
    {
        id: 'coach3',
        name: 'James Tan',
        avatarUrl: 'https://picsum.photos/seed/pr5/100',
        rating: 4.7,
        reviews: 43,
        specialties: ['Fitness & Conditioning', 'Stamina Building', 'Injury Prevention'],
        about: 'Certified fitness trainer with a passion for badminton. My sessions focus on improving your on-court stamina, speed, and agility, while also teaching you techniques to prevent common injuries.',
        hourlyRate: 100,
        availability: generateCoachAvailability(),
    }
];