import React from 'react';

export enum Page {
  Home = 'HOME',
  Bookings = 'BOOKINGS',
  Profile = 'PROFILE',
  Community = 'COMMUNITY',
  Tournaments = 'TOURNAMENTS',
  Notifications = 'NOTIFICATIONS',
  BookingFlow = 'BOOKING_FLOW',
  Confirmation = 'CONFIRMATION',
  Settings = 'SETTINGS',
  MyWallet = 'MY_WALLET',
  HelpCenter = 'HELP_CENTER',
  BookingTicket = 'BOOKING_TICKET',
  EditProfile = 'EDIT_PROFILE',
  ChangePassword = 'CHANGE_PASSWORD',
  AboutUs = 'ABOUT_US',
  TermsOfService = 'TERMS_OF_SERVICE',
  PrivacyPolicy = 'PRIVACY_POLICY',
  TournamentRegistration = 'TOURNAMENT_REGISTRATION',
  TournamentConfirmation = 'TOURNAMENT_CONFIRMATION',
  Referral = 'REFERRAL',
  Rewards = 'REWARDS',
  CoachProfile = 'COACH_PROFILE',
  CoachBookingFlow = 'COACH_BOOKING_FLOW',
  CoachBookingConfirmation = 'COACH_BOOKING_CONFIRMATION',
  UserProfile = 'USER_PROFILE',
  TournamentBracket = 'TOURNAMENT_BRACKET',
  TournamentResults = 'TOURNAMENT_RESULTS',
  TournamentRegistrationFailed = 'TOURNAMENT_REGISTRATION_FAILED',
  TournamentRegistrationDetail = 'TOURNAMENT_REGISTRATION_DETAIL',
  ChallengePlayer = 'CHALLENGE_PLAYER',
  ChallengeConfirmation = 'CHALLENGE_CONFIRMATION',
  AdminDashboard = 'ADMIN_DASHBOARD',
  AdminTournaments = 'ADMIN_TOURNAMENTS',
  AdminTournamentDetail = 'ADMIN_TOURNAMENT_DETAIL',
  AdminCommunity = 'ADMIN_COMMUNITY',
  PostDetail = 'POST_DETAIL',
}

export enum Sport {
  Badminton = 'BADMINTON',
  Boxing = 'BOXING',
}

export interface User {
  name: string;
  email: string;
  avatarUrl: string;
  referralCode: string;
  rewardPoints: number;
  ranking: number;
  role?: string;
}

export interface PublicUser {
    id: string;
    name: string;
    avatarUrl: string;
    ranking: number;
    points: number;
    tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
    joinDate: string;
    bio: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  description: string;
  images: string[];
}

export interface TimeSlot {
  time: string;
  isAvailable: boolean;
}

export interface Court {
  id: number;
  name: string;
  timeSlots: TimeSlot[];
}

export interface Booking {
  id: string;
  sport: Sport;
  location: string;
  details: string;
  date: string;
  time: string;
  icon: React.ReactElement<{ className?: string }>;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface Notification {
  id: string;
  icon: React.ReactNode;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface CommunityPost {
  post_id: string;
  user_id: string;
  username: string;
  full_name: string | null; // Bisa null dari DB
  avatar_url: string | null; // Bisa null dari DB
  content: string;
  image_url: string | null;
  created_at: string;
  likes_count: number;
  reply_count: number; // Sesuai dengan function SQL
  is_liked_by_user: boolean;
}

export interface CommunityComment {
  comment_id: string;
  post_id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  content: string;
  created_at: string;
}

export type TournamentStatus = 'Registration Open' | 'Live' | 'Completed';

// DB-aligned enum aliases for integration with Supabase (non-breaking to UI types)
export type BookingStatusDb = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';
export type TournamentStatusDb = 'REGISTRATION_OPEN' | 'LIVE' | 'COMPLETED';

export interface Match {
    id: string;
    player1: PublicUser;
    player2: PublicUser;
    score?: [number, number]; // [player1_score, player2_score]
}

export interface Round {
    name: string;
    matches: Match[];
}

export interface Tournament {
  id: string;
  name: string;
  sport: Sport;
  date: string;
  prize: string;
  participants: number;
  maxParticipants: number;
  status: TournamentStatus;
  bannerUrl: string;
  entryFee: number;
  bracket?: Round[];
  winner?: PublicUser;
  runnerUp?: PublicUser;
}

export type ReferralStatus = 'Joined' | 'Reward Earned';

export interface ReferredFriend {
  id: string;
  userId: string;
  name:string;
  avatarUrl: string;
  status: ReferralStatus;
  date: string;
  pointsEarned: number;
}

export interface PlayerRanking {
    rank: number;
    player: {
        id: string;
        name: string;
        avatarUrl: string;
    };
    points: number;
    tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}

export interface Promotion {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
}

export interface Reward {
    id: string;
    title: string;
    description: string;
    points: number;
    icon: React.ReactNode;
}

export interface Voucher {
    id: string;
    reward: Reward;
    code: string;
    expiryDate: string;
}

export interface Coach {
    id: string;
    name: string;
    avatarUrl: string;
    rating: number;
    reviews: number;
    specialties: string[];
    about: string;
    hourlyRate: number;
    availability: {
        [date: string]: string[];
    };
}